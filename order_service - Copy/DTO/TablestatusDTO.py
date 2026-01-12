
from pydantic import BaseModel, Field

class TableSessionUpdateRequest(BaseModel):
    tenant_id: str
    table_id: str
    session_id: str
    status: str  # "occupied" or "vacant"
