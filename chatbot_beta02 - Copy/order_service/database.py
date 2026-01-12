# order_service/database.py

from pymongo import MongoClient
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Get MongoDB URL from .env
MONGO_URL = os.getenv("MONGO_URL")

if not MONGO_URL:
    raise ValueError("⚠️ MONGO_URL not found in .env file!")

# Connect to MongoDB
client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017/"))
db = client["order_service_db"]
orders_collection = db["orders"]
tenants_collection = db["tenants"]
tables_collection = db["tables"]
menus_collection = db["menus"]
session_collection = db["session"]
bills_collection = db["bill"]
carts_collection = db["carts"]
