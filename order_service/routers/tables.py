from fastapi import APIRouter, HTTPException
from database import tables_collection
from models import StatusUpdate, Table, TableStatusUpdateRequest
from datetime import datetime

router = APIRouter()

@router.post("/tenants/{tenant_id}/tables")
def add_table(tenant_id: str, table: Table):
    table_data = table.dict()
    table_data["tenant_id"] = tenant_id
    result = tables_collection.insert_one(table_data)
    if result.inserted_id:
        return {"id": str(result.inserted_id), "message": "Table added successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to add table")

@router.get("/tenants/{tenant_id}/tables")
def get_tables(tenant_id: str):
    tables = list(tables_collection.find({"tenant_id": tenant_id}))
    for t in tables:
        t["id"] = str(t["_id"])
        del t["_id"]
    return tables

@router.get("/tenants/{tenant_id}/tables/status/{status}")
def get_tables_by_status(tenant_id: str, status: str):
    tables = list(tables_collection.find({"tenant_id": tenant_id, "status": status}))
    for t in tables:
        t["id"] = str(t["_id"])
        del t["_id"]
    return tables






@router.put("/tenants/table-status")
def update_table_status( data: TableStatusUpdateRequest):
    # Find table using tenant_id and table_id
    table_id = data.table_id
    tenant_id = data.tenant_id
    status = data.status

    table = tables_collection.find_one({"tenant_id": tenant_id, "table_id": table_id})

    if not table:
        raise HTTPException(status_code=404, detail="Table not found for this tenant")

    update_fields = {"status": status}

    if data.status == "Vacant":
        update_fields.update({
            "session_id": None,
            "usernames": None,
            "occupied_from": datetime.utcnow()
        })

    elif data.status in ["Occupied", "Maintenance"]:
        update_fields.update({
            "session_id": f"{table_id}_{int(datetime.utcnow().timestamp())}",
            "usernames": data.usernames,
            "occupied_from": datetime.utcnow()
        })

    elif data.status == "Reserved":
        if not data.usernames:
            raise HTTPException(status_code=400, detail="customer_name is required for reserved tables")
        update_fields["usernames"] = data.username

    query = {"tenant_id": tenant_id, "table_id": table_id}
    tables_collection.update_one(query, {"$set": update_fields})

    return {
        "message": "Table status updated",
        "updated_fields": update_fields
    }

