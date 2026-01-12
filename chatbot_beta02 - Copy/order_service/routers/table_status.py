from DTO.TablestatusDTO import TableSessionUpdateRequest
from fastapi import APIRouter, HTTPException
from database import tables_collection
from models import TableStatus, TableStatusUpdateRequest
from bson import ObjectId
from database import session_collection

router = APIRouter()

# ➕ Add or update table status
@router.post("/table-status")
def upsert_table_status(status: TableStatus):
    result = tables_collection.update_one(
        {"_id": ObjectId(status.table_id)},
        {"$set": status.dict()},
        upsert=True
    )
    if result.upserted_id or result.modified_count > 0:
        return {"message": "Table status updated successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to update table status")


# 📥 Get table status by table_id
@router.get("/table-status/{table_id}")
def get_table_status(table_id: str):
    table = tables_collection.find_one({"_id": ObjectId(table_id)})
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    return {
        "table_id": str(table["_id"]),
        "table_name": table.get("table_number"),
        "tenant_id": table.get("tenant_id"),
        "status": table.get("status"),
        "occupied_from": table.get("occupied_from"),
        "session_id": table.get("session_id"),
        "usernames": table.get("usernames")
    }


# 📥 Get all table statuses for a tenant
@router.get("/tenants/{tenant_id}/table-status")
def get_all_table_statuses(tenant_id: str):
    tables = tables_collection.find({"tenant_id": tenant_id})
    return [
        {
            "table_id": str(t["_id"]),
            "table_name": t.get("table_number"),
            "tenant_id": t.get("tenant_id"),
            "status": t.get("status"),
            "occupied_from": t.get("occupied_from"),
            "session_id": t.get("session_id"),
            "usernames": t.get("usernames")
        }
        for t in tables
    ]


# 🔁 Update table with session data
@router.put("/table-session")
def update_table_with_session_data(data: TableSessionUpdateRequest):
    print("fetching session details", data.session_id)
    
    session = session_collection.find_one({"_id": ObjectId(data.session_id)})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    update_fields = {
        "session_id": data.session_id,
        "status": "Occupied" ,
        "usernames": session.get("customer_name"),
        "occupied_from": session.get("start_time"),
    }

    result = tables_collection.update_one(
        {
            "_id": ObjectId(data.table_id),
            "tenant_id": data.tenant_id
        },
        {
            "$set": update_fields
        }
    )
    print("Update result:", result)
    if result.modified_count > 0:
        return {"message": "Table session updated successfully"}
    else:
        raise HTTPException(status_code=404, detail="Table not found or update failed")

# 🔁 Update table status
@router.put("/table-status/{table_id}")
def update_table_status(table_id: str, status_update: TableStatusUpdateRequest):
    update_fields = status_update.dict(exclude_unset=True)

    result = tables_collection.update_one(
        {
            "_id": ObjectId(table_id),
            "tenant_id": status_update.tenant_id
        },
        {
            "$set": update_fields
        }
    )

    if result.modified_count > 0:
        return {"message": "Table status updated successfully"}
    else:
        raise HTTPException(status_code=404, detail="Table not found or update failed")