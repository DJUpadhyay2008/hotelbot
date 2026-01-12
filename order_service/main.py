from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import orders_collection
from bson import ObjectId

from routers.tenants import router as tenants_router
from routers.tables import router as tables_router
from routers.menus import router as menus_router
from routers.orders import router as orders_router
from routers.table_status import router as table_status_router
from routers.session import router as session_router
from routers.billingservice import router as bill_router
from routers import inventory 

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tenants_router)
app.include_router(tables_router)
app.include_router(menus_router)
app.include_router(orders_router)
app.include_router(table_status_router)
app.include_router(session_router)
app.include_router(bill_router)
app.include_router(inventory.router)


# 🏠 Root test endpoint
@app.get("/")
def root():
    return {"message": "✅ Order Service is running!"}


# ⬇️ SESSION CREATION ENDPOINT ⬇️



