# DTO/OrderDTO.py
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator

class OrderItemIn(BaseModel):
    item: str = Field(min_length=1)
    qty: int = Field(ge=1)

class OrderCreate(BaseModel):
    table_id: str = Field(min_length=1)
    items: List[OrderItemIn] = Field(min_items=1)
    source: Optional[str] = Field(default="ui", description="ui | chatbot")
    client_request_id: str = Field(min_length=6, description="Idempotency key from client")

    @field_validator("source")
    @classmethod
    def _source_ok(cls, v: Optional[str]):
        if v is None:
            return "ui"
        v = v.lower()
        if v not in {"ui", "chatbot"}:
            raise ValueError("source must be 'ui' or 'chatbot'")
        return v

class OrderItemOut(BaseModel):
    item: str
    qty: int
    unit_price: float
    line_total: float

class OrderPreview(BaseModel):
    table_id: str
    items: List[OrderItemOut]
    subtotal: float
    tax: float
    discount: float
    total: float

class OrderOut(OrderPreview):
    order_id: str
    tenant_id: str
    status: str
    source: str
    created_at: str