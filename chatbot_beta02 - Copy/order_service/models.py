from pydantic import BaseModel, Field
from typing import Dict, List, Optional
from datetime import datetime
from datetime import datetime
from enum import Enum

# Table status model
class TableStatus(BaseModel):
    table_id: str
    table_name: str
    tenant_id: str
    status: Optional[str] = "unknown"  # e.g., vacant/assigned/occupied
    occupied_from: Optional[str] = None  # ISO datetime string or None
    session_id: Optional[str] = None
    usernames: Optional[List[str]] = None



class Session(BaseModel):
    session_id: str
    customer_name: str
    tenant_id: str
    start_time: Optional[str] = datetime.now().isoformat()




class Tenant(BaseModel):
    name: str
    address: Optional[str] = None
    owner_name: Optional[str] = None
    type: Optional[str] = None  # e.g., cafe, restaurant, etc.
    status: Optional[str] = "active"  # active/inactive/defaulted
    contact_no: Optional[str] = None
    emailid: Optional[str] = None
    plan: Optional[str] = "free"  # standard/premium/free

class Table(BaseModel):
    tenant_id: str
    table_number: int
    status: Optional[str] = Field(default="vacant", description="vacant or assigned")
    session_id: Optional[str] = None

class MenuItem(BaseModel):
    tenant_id: str
    name: str
    price: float
    description: Optional[str] = None

class Item(BaseModel):
    item: str
    price: float
    qty: int 

class Order(BaseModel):
    customer_name: str
    items: List[Item]
    total_price: float
    table_number: Optional[int] = None
    session_id: Optional[str] = None
    tenant_id: Optional[str] = None 
    status: Optional[str] = "pending"  # e.g., pending, completed, cancelled
    created_at: Optional[str] = Field(default_factory=lambda: datetime.now().isoformat())
    date: Optional[str] = None  # ISO date string
    time: Optional[str] = None  # ISO time string

class StatusUpdate(BaseModel):
    tenant_id: str
    status: str

class TableStatusUpdateRequest(BaseModel):
    tenant_id: str
    status: str  # vacant | occupied | reserved | maintenance
    usernames: str | None = None  # for reserved
    table_id: str



class BillItem(BaseModel):
    item: str
    qty: int
    price: int

class Bill(BaseModel):
    session_id: str
    items: List[BillItem]
    subtotal: float
    tax_percent: float
    tax_amount: float
    discount_percent: float
    discount_amount: float
    total: float
    created_at: Optional[str] = None

class Bill_details(BaseModel):
    session_id: str
    tenant_id: str
    table_number: str
    customer_name: str
    items: List[BillItem]
    subtotal: float               # sum of all items
    tax: float                    # e.g. 5% tax
    discount: float               # e.g. ₹50 off
    grand_total: float           # (subtotal + tax - discount)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    status: Optional[str] = "Pending"  # e.g., Pending, Completed, Cancelled



class UnitEnum(str, Enum):
    grams = "grams"
    kilograms = "kilograms"
    ml = "ml"
    litre = "litre"
    pieces = "pieces"
    packet = "packet"
    bottle = "bottle"

class InventoryItem(BaseModel):
    name: str
    quantity: float
    unit: UnitEnum
    price_per_unit: Optional[float] = 0.0
    status: Optional[str] = "available"  # optional: low_stock, out_of_stock
    meta: Optional[Dict[str, str]] = None  # Example: {"volume_per_piece": "500ml"}

class CartItem(BaseModel):
    item: str
    price: float
    qty: int

class Cart(BaseModel):
    session_id: str
    items: List[CartItem]

class AddToCartRequest(BaseModel):
    cart_item: CartItem
    session_id: str