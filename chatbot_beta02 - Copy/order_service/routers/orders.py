# Clean import block
from fastapi import APIRouter, HTTPException, Body, Query, status
from typing import Optional
from datetime import datetime
from bson import ObjectId
from pymongo import DESCENDING

from database import orders_collection, tables_collection, carts_collection
from models import Order, Cart, CartItem, AddToCartRequest

router = APIRouter()

# 🛒 CART ENDPOINTS 🛒

@router.post("/add-to-cart")
def add_to_cart(request: AddToCartRequest):
    print(f"Received /add-to-cart request with data: {request.dict()}")
    cart = carts_collection.find_one({"session_id": request.session_id})
    if cart:
        # Check if item already exists in cart
        item_exists = False
        for item in cart["items"]:
            if item["item"] == request.cart_item.item:
                item["qty"] += request.cart_item.qty
                item_exists = True
                break
        if not item_exists:
            cart["items"].append(request.cart_item.dict())
        
        carts_collection.update_one({"session_id": request.session_id}, {"$set": {"items": cart["items"]}})
    else:
        new_cart = Cart(session_id=request.session_id, items=[request.cart_item])
        carts_collection.insert_one(new_cart.dict())
    return {"message": "Item added to cart successfully"}

@router.get("/get-cart/{session_id}")
def get_cart(session_id: str):
    cart = carts_collection.find_one({"session_id": session_id})
    if cart:
        # Convert ObjectId to string for JSON serialization
        cart["_id"] = str(cart["_id"])
        return cart
    return {"message": "Cart not found", "items": []}

@router.delete("/remove-from-cart/{session_id}")
def remove_from_cart(session_id: str, item_name: str = Query(...)):
    cart = carts_collection.find_one({"session_id": session_id})
    if cart:
        updated_items = [item for item in cart["items"] if item["item"] != item_name]
        carts_collection.update_one({"session_id": session_id}, {"$set": {"items": updated_items}})
        return {"message": "Item removed from cart successfully"}
    raise HTTPException(status_code=404, detail="Cart not found")


# 🚦 PATCH: Update only order status by order_id
@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: str, status: str = Body(..., embed=True)):
    new_status = "completed" if status == "delivered" else status
    result = orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": new_status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": f"Order status updated to {new_status}"}


# 🔁 Helper to serialize MongoDB document
def serialize_order(order):
    return {
        "id": str(order["_id"]),
        "customer_name": order["customer_name"],
        "items": order["items"],
        "total_price": order["total_price"],
        "table_number": order.get("table_number"),
        "session_id": order.get("session_id"),
        "tenant_id": order.get("tenant_id"),   
        "status": "completed" if order.get("status") == "delivered" else order.get("status", "pending"),
        "date": order.get("date"),
        "time": order.get("time")
    }

# ➕ POST: Create new order
@router.post("/orders")
def create_order(order: Order):
    print("order is ", order)
    now = datetime.now()
    order_data = order.dict()
    order_data["date"] = now.date().isoformat()
    order_data["time"] = now.time().isoformat(timespec="seconds")
    
    # Change "delivered" to "completed" if passed
    if order_data.get("status") == "delivered":
        order_data["status"] = "completed"
    sessionId = order_data["session_id"]  # Ensure session_id is optional
    table_details = tables_collection.find_one({"session_id": sessionId})
    print("table details is ",table_details)
    order_data["table_number"] = table_details["table_id"]
    order_data["tenant_id"] = table_details["tenant_id"]  # Ensure tenant_id is set
    order_data["customer_name"] = table_details["usernames"]
    result = orders_collection.insert_one(order_data)
    if result.inserted_id:
        carts_collection.delete_one({"session_id": sessionId})
        return {"id": str(result.inserted_id), "message": "Order placed successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to place order")

# 📥 GET: Fetch all orders
@router.get("/orders")
def get_orders(tenant_id: str = Query(...)):
    orders = list(orders_collection.find({"tenant_id": tenant_id}))
    return [serialize_order(order) for order in orders]



@router.get("/orders-new")
def get_orders(
    tenant_id: str = Query(...),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1),
    status: Optional[str] = None,
    start_date: Optional[str] = None,  # format: YYYY-MM-DD
    end_date: Optional[str] = None     # format: YYYY-MM-DD
):
    query = {"tenant_id": tenant_id}

    # Add status filter if provided
    if status:
        query["status"] = status

    # Add date range filter if provided
    if start_date and end_date:
        try:
            start = datetime.strptime(start_date, "%Y-%m-%d")
            end = datetime.strptime(end_date, "%Y-%m-%d")
            # Include records from 00:00:00 of start to 23:59:59 of end
            query["created_at"] = {
                "$gte": start.strftime("%Y-%m-%d 00:00:00"),
                "$lte": end.strftime("%Y-%m-%d 23:59:59")
            }
        except ValueError:
            return {"error": "Invalid date format. Use YYYY-MM-DD"}

    skip = (page - 1) * limit

    total_orders = orders_collection.count_documents(query)

    # Fetch paginated + sorted data
    orders = list(
        orders_collection.find(query)
        .sort("created_at", DESCENDING)  # Sort by created_at in descending order
      
    )

    return {
        "message": "Filtered orders",
        "orders": [serialize_order(order) for order in orders],
        "total": total_orders,
        "page": page
    }


# ✏️ PUT: Update order by ID
@router.put("/orders/{order_id}")
def update_order(order_id: str, order: Order):
    order_data = order.dict()

    # Change "delivered" to "completed" if passed
    if order_data.get("status") == "delivered":
        order_data["status"] = "completed"

    result = orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": order_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order updated successfully"}

# ❌ DELETE: Delete order by ID
@router.delete("/orders/{order_id}")
def delete_order(order_id: str):
    result = orders_collection.delete_one({"_id": ObjectId(order_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order deleted successfully"}


@router.patch("/orders/{order_id}/status")
def update_order_status(order_id: str, status: str):
    new_status = "completed" if status == "delivered" else status
    result = orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": new_status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": f"Order status updated to {new_status}"}