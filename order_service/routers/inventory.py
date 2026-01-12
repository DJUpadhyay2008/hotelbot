from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from database import db  # pymongo db object
from bson import ObjectId

router = APIRouter()

# ✅ Inventory item model with tenant_id
class InventoryItem(BaseModel):
    name: str
    quantity: float
    unit: str
    price_per_unit: Optional[float] = 0.0
    status: Optional[str] = "available"
    meta: Optional[dict] = None
    tenant_id: str

inventory_collection = db["inventory"]

# ✅ Helper to serialize MongoDB item
def serialize_item(item):
    item["_id"] = str(item["_id"])  # Keep _id instead of converting to id
    return item


# ✅ Get all items for a tenant
@router.get("/inventory")
def get_inventory(tenant_id: str = Query(...)):
    items = list(inventory_collection.find({"tenant_id": tenant_id}))
    return [serialize_item(item) for item in items]

# ✅ Add item for a tenant
@router.post("/inventory")
def add_item(item: InventoryItem):
    inventory_collection.insert_one(item.dict())
    return {"message": "Item added"}

# ✅ Update item by name for a tenant
@router.put("/inventory/{item_id}")
def update_item_by_id(item_id: str, tenant_id: str = Query(...), item: InventoryItem = None):
    result = inventory_collection.update_one(
        {"_id": ObjectId(item_id), "tenant_id": tenant_id},
        {"$set": item.dict()}
    )
    if result.modified_count:
        return {"message": "Item updated"}
    raise HTTPException(status_code=404, detail="Item not found")

# ✅ Delete item by name for a tenant
@router.delete("/inventory/{name}")
def delete_item(name: str, tenant_id: str = Query(...)):
    result = inventory_collection.delete_one({"name": name, "tenant_id": tenant_id})
    if result.deleted_count:
        return {"message": "Item deleted"}
    raise HTTPException(status_code=404, detail="Item not found")
