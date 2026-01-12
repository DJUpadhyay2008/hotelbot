// src/api/orders.ts

// Define Order type (optional but good practice)
export type Order = {
    _id: string;
    items: string[];
    status: "pending" | "completed" | "canceled";
    // Add more fields if needed, like totalPrice, tableId, etc.
};

// ✅ GET all orders
export const getOrders = async (): Promise<Order[]> => {
    const res = await fetch("http://localhost:8001/orders");
    if (!res.ok) throw new Error("Failed to fetch orders");
    return await res.json();
};

// ✅ UPDATE order status
export const updateOrderStatus = async (
    orderId: string,
    status: "pending" | "completed" | "canceled"
): Promise<Order> => {
    const res = await fetch(`http://localhost:8001/orders/${orderId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Failed to update order status");
    }

    return await res.json();
};
