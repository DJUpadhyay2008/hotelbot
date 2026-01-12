# order_service_client.py
import httpx

ORDER_SERVICE_URL = "http://localhost:8000"

async def create_order(order_data):
    async with httpx.AsyncClient() as client:
        response = await client.post(f"{ORDER_SERVICE_URL}/orders", json=order_data)
        return response.json()

async def get_orders():
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{ORDER_SERVICE_URL}/orders")
        return response.json()
