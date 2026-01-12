import { useEffect, useState } from "react";
import { getOrders, updateOrderStatus } from "../api/orders";
import React from "react";

type Order = {
    id: string;
    date?: string;
    time?: string;
    customerName?: string;
    table?: string | number;
    tableId?: string;
    tenantId?: string;
    details?: string;
    status?: "pending" | "completed" | "canceled";
    items?: any[];
    totalPrice?: number;
    sessionId?: string;
    occupiedFrom?: string;
};

const OrderItems = ({ items }: { items: any[] }) => {
    const [expanded, setExpanded] = useState(false);
    const visibleItems = expanded ? items : items.slice(0, 2);

    return (
        <div>
            <ul className="mb-0 ps-3">
                {visibleItems.map((item: any, index: number) => (
                    <li key={index}>
                        {item.item} × {item.qty} = ₹{item.price}
                    </li>
                ))}
            </ul>
            {items.length > 2 && (
                <button
                    className="btn btn-link btn-sm px-0 text-primary"
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? "Show Less ▲" : "Show More ▼"}
                </button>
            )}
        </div>
    );
};

const Orders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const itemsPerPage = 10;
    const tenantId = "687e13ca1ca98c6b6e2498d3";

    useEffect(() => {
        const fetchData = async () => {
            const data = await getOrders(tenantId);
            const mapped = (data.orders).map((order: any) => ({
                id: order.id || order._id || "",
                date: order.date,
                time: order.time,
                customerName: order.customer_name,
                table: order.table_number,
                items: order.items,
                totalPrice: order.total_price,
                sessionId: order.session_id,
                details: order.details,
                status: order.status,
                tableId: order.table_id,
                tenantId: order.tenant_id,
                occupiedFrom: order.occupied_from,
            }));
            setOrders(mapped);
        };
        fetchData();
    }, []);

    const statusColor = (status?: string): string => {
        if (!status) return "secondary";
        switch (status.toLowerCase()) {
            case "pending": return "warning";
            case "completed": return "success";
            case "canceled": return "danger";
            default: return "secondary";
        }
    };

    const filteredOrders = orders.filter((order) =>
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.table?.toString().includes(searchTerm) ||
        order.items?.toString().includes(searchTerm)
    );

    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const paginatedOrders = filteredOrders.slice(startIdx, startIdx + itemsPerPage);

    return (
        <div>
            <h4 className="mb-4 fw-bold text-primary">📦 Orders Dashboard</h4>

            <input
                className="form-control w-50 mb-3 border-primary"
                placeholder="🔍 Search by customer or table"
                value={searchTerm}
                onChange={(e) => {
                    setCurrentPage(1);
                    setSearchTerm(e.target.value);
                }}
            />

            <div className="table-responsive shadow rounded bg-light p-3 border border-2 border-primary-subtle">
                <table className="table table-hover align-middle">
                    <thead className="table-primary">
                        <tr>
                            <th>🆔 Order ID</th>
                            <th>📅 Date</th>
                            <th>⏰ Time</th>
                            <th>👤 Customer</th>
                            <th>🍽️ Table</th>
                            <th>🧾 Details</th>
                            <th>🚦 Status</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedOrders.map((order) => (
                            <React.Fragment key={order.id}>
                                <tr className={expandedOrderId === order.id ? "table-info" : ""}>
                                    <td>{order.id}</td>
                                    <td>{order.date || "-"}</td>
                                    <td>{order.time || "-"}</td>
                                    <td>{order.customerName || "-"}</td>
                                    <td>{order.table || "-"}</td>
                                    <td style={{ whiteSpace: "normal", wordBreak: "break-word", maxWidth: "300px" }}>
                                        {order.items && Array.isArray(order.items) && typeof order.items[0] === "object" ? (
                                            <OrderItems items={order.items} />
                                        ) : order.details ? (
                                            order.details
                                        ) : (
                                            "-"
                                        )}
                                    </td>
                                    <td>
                                        <select
                                            className={`form-select form-select-sm border border-${statusColor(order.status)} text-${statusColor(order.status)} bg-light`}
                                            value={order.status?.toLowerCase() || "pending"}
                                            onChange={async (e) => {
                                                const newStatus = e.target.value as "pending" | "completed" | "canceled";
                                                try {
                                                    await updateOrderStatus(order.id, newStatus);
                                                    setOrders((prev) =>
                                                        prev.map((o) =>
                                                            o.id === order.id ? { ...o, status: newStatus } : o
                                                        )
                                                    );
                                                } catch (error) {
                                                    console.error("Status update failed", error);
                                                    alert("Failed to update order status");
                                                }
                                            }}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="completed">Completed</option>
                                            <option value="canceled">Canceled</option>
                                        </select>
                                    </td>
                                    <td style={{ cursor: "pointer" }} onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}>
                                        {expandedOrderId === order.id ? "🔼" : "🔽"}
                                    </td>
                                </tr>

                                {expandedOrderId === order.id && (
                                    <tr>
                                        <td colSpan={8} className="bg-white">
                                            <div className="p-3 border-start border-4 border-info">
                                                <strong>📋 Order Summary</strong>
                                                <div className="text-muted small mt-1 mb-2">
                                                    <span><strong>Date:</strong> {order.date || "-"}</span>
                                                    <span className="ms-3"><strong>Time:</strong> {order.time || "-"}</span>
                                                </div>
                                                <ul className="ps-3 mb-2">
                                                    {order.items && order.items.length > 0 ? (
                                                        order.items.map((item: any, idx: number) => (
                                                            <li key={idx}>{item.item} × {item.qty} = ₹{item.price}</li>
                                                        ))
                                                    ) : (
                                                        <li>No items</li>
                                                    )}
                                                </ul>
                                                {order.totalPrice !== undefined && (
                                                    <div className="mt-2"><strong>Total Price:</strong> ₹{order.totalPrice}</div>
                                                )}
                                                {order.sessionId && (
                                                    <div className="text-muted small"><strong>Session ID:</strong> {order.sessionId}</div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>

                {/* Pagination Controls */}
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                    >
                        ⬅️ Previous
                    </button>
                    <span className="fw-semibold">Page {currentPage} of {totalPages}</span>
                    <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                    >
                        Next ➡️
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Orders;
