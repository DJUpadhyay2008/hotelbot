from fastapi import APIRouter, HTTPException
from database import menus_collection
from models import MenuItem

router = APIRouter()

@router.post("/tenants/{tenant_id}/menu")
def add_menu_item(tenant_id: str, item: MenuItem):
    item_data = item.dict()
    item_data["tenant_id"] = tenant_id
    result = menus_collection.insert_one(item_data)
    if result.inserted_id:
        return {"id": str(result.inserted_id), "message": "Menu item added successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to add menu item")

@router.get("/tenants/{tenant_id}/menu")
def get_menu(tenant_id: str):
    menu = list(menus_collection.find({"tenant_id": tenant_id}))
    for m in menu:
        m["id"] = str(m["_id"])
        del m["_id"]
    return menu
