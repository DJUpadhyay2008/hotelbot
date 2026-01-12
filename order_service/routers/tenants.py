from fastapi import APIRouter, HTTPException
from database import tenants_collection
from models import Tenant

router = APIRouter()

@router.post("/tenants")
def onboard_tenant(tenant: Tenant):
    result = tenants_collection.insert_one(tenant.dict())
    if result.inserted_id:
        return {"id": str(result.inserted_id), "message": "Tenant onboarded successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to onboard tenant")

@router.get("/tenants")
def get_tenants():
    tenants = list(tenants_collection.find())
    for t in tenants:
        t["id"] = str(t["_id"])
        del t["_id"]
    return tenants
