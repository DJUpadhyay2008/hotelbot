import requests

url = "http://localhost:8001/orders"  # 🟢 Port 8001 ya jo bhi aapne diya ho

order_data = {
    "customer_name": "Dutta Bhai",
    "items": ["MARGHERITA", "TEA"],
    "total_price": 178
}

response = requests.post(url, json=order_data)

print(response.status_code)
print(response.json())
