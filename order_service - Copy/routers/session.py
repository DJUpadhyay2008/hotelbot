# Setup MongoDB client (use same or new DB as needed)

from pydantic import BaseModel
from pymongo import MongoClient
from datetime import datetime
from database import orders_collection
from bson import ObjectId
from models import Order
from datetime import datetime
from fastapi import APIRouter, HTTPException
from database import session_collection



router = APIRouter()


client = MongoClient("mongodb://localhost:27017/")
db = client["user_service_db"]


class SessionModel(BaseModel):
    customer_name: str
    tenant_id: str



@router.post("/session")
def create_session(session: SessionModel):
    session_data = {
        "customer_name": session.customer_name,
        "tenant_id": session.tenant_id,
        "start_time": datetime.now()
    }
    result = session_collection.insert_one(session_data)
    return {"message": "Session created", "id": str(result.inserted_id)}