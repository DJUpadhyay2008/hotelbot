// src/mocks/orders.ts

export const mockbills = [
    {
        id: "ORD123",
        date: "2025-07-20",
        customerName: "Ravi Sharma",
        table: "table-8",
        details: "2 paneed tikka, 1 butter naan",
        status: "credited",
        price: 600,
    },
    {
        id: "ORD124",
        date: "2025-07-19",
        customerName: "Neha Verma",
        table: "table-8",
        details: "1 veg biryani, 1 raita",
        status: "UNPAID",
        price: 450,
    },
    {
        id: "ORD125",
        date: "2025-07-18",
        customerName: "Amit Patel",
        table: "table-8",
        details: "1 chicken curry, 2 butter naan",
        status: "PAID",
        price: 450,
    },
];

export const getBills = async () => {
    const res = await fetch("http://localhost:8001/your-bills-endpoint");
    if (!res.ok) throw new Error("Failed to fetch bills");
    return await res.json();
};
