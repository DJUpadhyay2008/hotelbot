// src/api/orders.ts

export interface Order {
    id: string;
    customer_name: string;
    items: string[];
    total_price: number;
    table_number?: number;
    table_id?: string;      // ✅ Add this
    tenant_id?: string;
    session_id?: string;
    status?: "Pending" | "Completed" | "Canceled";
    date: string;
    time: string;
}

// ✅ Fetch all orders
export const getOrders = async (tenantId: string): Promise<Order[]> => {
    const res = await fetch(`http://localhost:8001/orders-new?tenant_id=${tenantId}`);

    if (!res.ok) throw new Error("Failed to fetch orders");
    return await res.json();
};

type Filters = {
    tenantId: string;
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string; // format: YYYY-MM-DD
    endDate?: string;   // format: YYYY-MM-DD
};

export const getOrdersPaginated = async (filters: Filters): Promise<any> => {
    const {
        tenantId,
        page = 1,
        limit = 10,
        status,
        startDate,
        endDate
    } = filters;

    const params = new URLSearchParams({ tenant_id: tenantId, page: page.toString(), limit: limit.toString() });

    if (status) params.append("status", status);
    if (startDate && endDate) {
        params.append("start_date", startDate);
        params.append("end_date", endDate);
    }

    const res = await fetch(`http://localhost:8001/orders?${params.toString()}`);

    if (!res.ok) throw new Error("Failed to fetch orders");
    return await res.json(); // returns { orders, total, page, message }
};


// ✅ Update order status (flexible)
export const updateOrderStatus = async (
    orderId: string,
    status: "Pending" | "Completed" | "Canceled"
) => {
    const res = await fetch(`http://localhost:8001/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: status.toLowerCase() }), // ✅ Convert to lowercase
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error("Failed to update order status: " + err);
    }

    return await res.json();
};






// ❌ Delete an order
export const deleteOrder = async (orderId: string) => {
    const res = await fetch(`http://localhost:8001/orders/${orderId}`, {
        method: "DELETE",
    });

    if (!res.ok) throw new Error("Failed to delete order");
    return await res.json();
};
