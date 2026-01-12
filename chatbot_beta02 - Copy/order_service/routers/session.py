# Setup MongoDB client (use same or new DB as needed)
from pydantic import BaseModel
from pymongo import MongoClient
from datetime import datetime
from database import session_collection
from fastapi import APIRouter, status
from typing import Optional


router = APIRouter()

#This is a sample client, you can use your own
client = MongoClient("mongodb://localhost:27017/")
db = client["user_service_db"]


class SessionModel(BaseModel):
    customer_name: Optional[str] = "default_customer"
    tenant_id: Optional[str] = "default_tenant"



@router.post("/session", status_code=status.HTTP_201_CREATED)
def create_session(session: SessionModel):
    session_data = {
        "customer_name": session.customer_name,
        "tenant_id": session.tenant_id,
        "start_time": datetime.now()
    }
    result = session_collection.insert_one(session_data)
    created_session = session_collection.find_one({"_id": result.inserted_id})
    
    # Convert ObjectId to string for JSON serialization
    created_session["_id"] = str(created_session["_id"])
    
    return {"reply": "Session created", "session": created_session}

@router.post("/start", status_code=status.HTTP_201_CREATED)
def start_session(session: SessionModel):
    print(f"Received /start request with session data: {session.dict()}")
    session_data = {
        "customer_name": session.customer_name,
        "tenant_id": session.tenant_id,
        "start_time": datetime.now()
    }
    result = session_collection.insert_one(session_data)
    created_session = session_collection.find_one({"_id": result.inserted_id})

    # Convert ObjectId to string for JSON serialization
    created_session["_id"] = str(created_session["_id"])

    return {"reply": "Session created", "session": created_session}