from fastapi import APIRouter, HTTPException, Query
from database import orders_collection
from database import bills_collection
from typing import List

from models import Bill_details
from datetime import datetime
from typing import List, Optional
from pymongo.collection import Collection
from bson import ObjectId
from datetime import datetime, timedelta



from database import bills_collection  # assuming this is your MongoDB bills collection

router = APIRouter()

@router.get("/generate-bill/{session_id}")
def generate_bill(session_id: str, tenant_id: str = Query(...)):
    try:

        print ("Generating bill for session_id:", session_id, "and tenant_id:", tenant_id)
        # 1. Get all orders of this session + tenant
        orders = list(orders_collection.find({
            "session_id": session_id,
            "tenant_id": tenant_id
        }))
        
        if not orders:
            raise HTTPException(status_code=404, detail="No orders found for this session.")
        
        # 2. Check for pending orders
        pending_orders = [order for order in orders if order.get("status") not in ["completed", "canceled"]]
        if pending_orders:
            raise HTTPException(status_code=400, detail="Can't generate bill. Pending orders exist.")

        # 3. Bill generation from nested 'items' list
        bill_items = []
        grand_total = 0.0

        for order in orders:
            if order.get("status") == "completed":
               items = order.get("items", [])
               for i in items:
               
                 item = {
                    "item": i["item"],
                    "qty": i["qty"],
                    "price": i["price"],
                    "total":  i["price"] * i["qty"],
                }
                 grand_total += item["total"]
                 bill_items.append(item)

        return {
            "session_id": session_id,
            "tenant_id": tenant_id,
            "items": bill_items,
            "grand_total": grand_total
        }

    except HTTPException as e:
     HTTPException(status_code=e.status_code, detail=e.detail)
@router.post("/save-bill")
def save_bill(bill: Bill_details):
    try:
        result = bills_collection.insert_one(bill.dict())
        return {
            "message": "Bill saved successfully.",
            "bill_id": str(result.inserted_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving bill: {str(e)}")

# bill_routes.py






def serialize_bill(bill):
    bill["_id"] = str(bill["_id"])
    bill["created_at"] = bill.get("created_at", datetime.now()).strftime("%Y-%m-%d %H:%M:%S")
    bill["status"] = bill.get("status", "Pending")
    return bill

@router.get("/bills")
def get_bills(
    tenant_id: str,
    page: int = 1,
    status: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
 
):
    try:
        query = {"tenant_id": tenant_id}

        if status:
            query["status"] = status

        if start_date and end_date:
            start = datetime.strptime(start_date, "%Y-%m-%d")
            end = datetime.strptime(end_date, "%Y-%m-%d") + timedelta(days=1) - timedelta(seconds=1)
            query["created_at"] = {"$gte": start, "$lte": end}

        limit = 1000
        skip = (page - 1) * limit

        bills = list(bills_collection.find(query).skip(skip).limit(limit))
        serialized_bills = [serialize_bill(bill) for bill in bills]
        total = bills_collection.count_documents(query)

        return {
            "message": "Filtered bills",
            "bills": bills,
            "total": total,
            "page": page
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))




@router.patch("/bills/{bill_id}")
async def update_bill_status(bill_id: str, data: dict):
    result = bills_collection.update_one(
        {"_id": ObjectId(bill_id)},
        {"$set": {"status": data.get("status")}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bill not found")
    return {"message": "Status updated successfully"}
