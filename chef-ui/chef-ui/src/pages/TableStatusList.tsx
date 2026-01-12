import { useEffect, useState } from "react";
import { format } from "date-fns";

type TableStatus = {
    table_id: string;
    status: string;
    last_updated: string;
    occupied_from?: string;
    usernames?: string;
    session_id?: string;
};

type OrderItem = {
    item: string;
    qty: number;
    price: number;
    status: string;
};

const statusOptions = ["Vacant", "Occupied", "Maintenance"];
const statusColorMap: Record<string, string> = {
    Vacant: "success",
    Occupied: "danger",
    Maintenance: "secondary"
};

const TableStatusList = () => {
    const [tableStatuses, setTableStatuses] = useState<TableStatus[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const tenantId = "687e13ca1ca98c6b6e2498d3";

    const [showModal, setShowModal] = useState(false);
    const [selectedTable, setSelectedTable] = useState<TableStatus | null>(null);
    const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
    const [tax, setTax] = useState(5);
    const [discount, setDiscount] = useState(0);
    const [hasPending, setHasPending] = useState(false);

    const subtotal = orderItems.reduce((sum, item) => sum + item.qty * item.price, 0);
    const [grandTotal, setGrandTotal] = useState<number>(0);

    const taxAmount = (grandTotal * tax) / 100;
    const total = grandTotal + taxAmount - discount;

    useEffect(() => {
        const fetchTableStatuses = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`http://localhost:8001/tenants/${tenantId}/table-status`);
                if (!res.ok) throw new Error("Failed to fetch table statuses");
                const data = await res.json();
                setTableStatuses(Array.isArray(data) ? data : data.data || []);
            } catch (err: any) {
                setError(err.message || "Unknown error");
            } finally {
                setLoading(false);
            }
        };
        fetchTableStatuses();
    }, []);

    const fetchOrdersForSession = async (sessionId: string) => {
        try {
            const res = await fetch(`http://localhost:8001/generate-bill/${sessionId}?tenant_id=${tenantId}`);
            if (!res.ok) {
                const errData = await res.json();
                if (errData?.detail?.includes("pending")) {
                    setHasPending(true);
                } else {
                    alert(errData?.detail || "Failed to generate bill");
                }
                setOrderItems([]);
                return;
            }
            const data = await res.json();
            setOrderItems(data.items || []);
            setGrandTotal(data.grand_total || 0);
            setHasPending(false);
        } catch (err) {
            console.error("Error generating bill:", err);
            setHasPending(true);
        }
    };

    const handleStatusChange = async (index: number, newStatus: string) => {
        const updated = [...tableStatuses];
        const globalIndex = (currentPage - 1) * itemsPerPage + index;
        const table = updated[globalIndex];
        const payload = {
            tenant_id: tenantId,
            status: newStatus,
            table_id: table.table_id,
        };
        try {
            const res = await fetch(`http://localhost:8001/tenants/table-status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error("Failed to update table status");
            await res.json();
            updated[globalIndex].status = newStatus;
            setTableStatuses(updated);
        } catch (err: any) {
            alert(err.message || "Update failed");
        }
    };

    const openModal = async (table: TableStatus) => {
        if (!table.session_id) {
            alert("No session ID found for this table.");
            return;
        }
        await fetchOrdersForSession(table.session_id);
        setSelectedTable(table);
        setShowModal(true);
    };

    const totalPages = Math.ceil(tableStatuses.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const currentTables = tableStatuses.slice(startIdx, startIdx + itemsPerPage);

    const onSave = async () => {
        if (!selectedTable || !selectedTable.session_id || !selectedTable.table_id) {
            alert("Missing session or table info.");
            return;
        }
        const now = new Date();
        const createdAt = now.toISOString().slice(0, 19).replace("T", " ");
        const payload = {
            session_id: selectedTable.session_id,
            tenant_id: tenantId,
            table_number: selectedTable.table_id,
            customer_name: selectedTable.usernames || "Guest",
            items: orderItems.map((item) => ({
                item: item.item,
                qty: item.qty,
                price: item.price,
            })),
            subtotal: Number(subtotal.toFixed(2)),
            tax: tax,
            discount: discount,
            grand_total: Number(total.toFixed(2)),
            created_at: createdAt,
        };
        try {
            const res = await fetch("http://localhost:8001/save-bill", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to save bill");
            }
            alert("✅ Bill saved successfully!");
            setShowModal(false);
            await fetch("http://localhost:8001/tenants/table-status", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tenant_id: tenantId,
                    status: "Vacant",
                    usernames: "system",
                    table_id: selectedTable.table_id
                })
            });
            window.location.reload();
        } catch (err: any) {
            alert("❌ " + err.message);
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #e0f7fa 0%, #f3e8ff 100%)",
            padding: "40px 20px"
        }}>
            <div className="container">
                <div className="card shadow-lg border-0 mb-5 mx-auto" style={{ maxWidth: 1200, borderRadius: "15px", overflow: "hidden" }}>
                    <div className="card-body p-4">
                        <h3 className="mb-4 text-primary fw-bold">
                            <i className="bi bi-grid-1x2-fill me-2" /> Table Status Dashboard
                        </h3>
                        {loading && (
                            <div className="text-center my-4">
                                <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                </div>
                            </div>
                        )}
                        {error && (
                            <div className="alert alert-danger text-center border border-danger" role="alert">
                                <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                            </div>
                        )}
                        <div className="table-responsive rounded-3 bg-white p-3 border border-2 border-primary-subtle shadow-sm">
                            <table className="table table-hover align-middle border-0">
                                <thead className="table-primary">
                                    <tr>
                                        <th><i className="bi bi-hash me-1"></i> Table ID</th>
                                        <th><i className="bi bi-clock-fill me-1"></i> Occupied From</th>
                                        <th><i className="bi bi-person-fill me-1"></i> Customer</th>
                                        <th><i className="bi bi-info-circle-fill me-1"></i> Status</th>
                                        <th><i className="bi bi-gear-fill me-1"></i> Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentTables.map((table, index) => (
                                        <tr key={table.table_id} className="align-middle">
                                            <td className="fw-semibold">{table.table_id}</td>
                                            <td>
                                                {table.occupied_from ? (
                                                    <span className="badge bg-info text-dark px-3 py-2">
                                                        {format(new Date(table.occupied_from), "dd/MM/yyyy hh:mm a")}
                                                    </span>
                                                ) : <span className="text-muted">-</span>}
                                            </td>
                                            <td className="fw-semibold">
                                                <i className="bi bi-person-circle text-primary me-2" />
                                                {table.usernames || <span className="text-muted">-</span>}
                                            </td>
                                            <td>
                                                <select
                                                    value={table.status}
                                                    onChange={(e) => handleStatusChange(index, e.target.value)}
                                                    className={`form-select form-select-sm text-${statusColorMap[table.status] || "light"} fw-semibold bg-light border border-${statusColorMap[table.status] || "light"} shadow-sm`}
                                                    style={{
                                                        width: 140,
                                                        fontSize: "0.95rem",
                                                        borderRadius: "25px",
                                                        padding: "8px 12px"
                                                    }}
                                                >
                                                    {statusOptions.map((status) => (
                                                        <option key={status} value={status} className={`text-${statusColorMap[status]}`}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                {table.status === "Occupied" && (
                                                    <button
                                                        className="btn btn-sm btn-primary shadow-sm px-4 py-2 rounded-pill"
                                                        style={{
                                                            background: "linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%)",
                                                            border: "none",
                                                            fontWeight: 600,
                                                            fontSize: '0.95rem'
                                                        }}
                                                        onClick={() => openModal(table)}
                                                    >
                                                        <i className="bi bi-receipt-cutoff text-light me-2"></i>
                                                        Generate Bill
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {/* Pagination */}
                            <div className="d-flex justify-content-between align-items-center mt-4 px-3">
                                <button
                                    className="btn btn-sm btn-outline-primary rounded-pill px-4 py-2"
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    style={{ fontWeight: 600 }}
                                >
                                    <i className="bi bi-chevron-left me-1"></i> Previous
                                </button>
                                <span className="fw-semibold text-muted">
                                    Page <span className="text-primary">{currentPage}</span> of <span className="text-primary">{totalPages}</span>
                                </span>
                                <button
                                    className="btn btn-sm btn-outline-primary rounded-pill px-4 py-2"
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    style={{ fontWeight: 600 }}
                                >
                                    Next <i className="bi bi-chevron-right ms-1"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Modal */}
                {showModal && selectedTable && (
                    <div className="modal fade show d-block" tabIndex={-1} role="dialog" style={{ background: "rgba(0,0,0,0.3)" }}>
                        <div className="modal-dialog modal-lg" role="document">
                            <div className="modal-content border-primary shadow-lg rounded-3">
                                <div className="modal-header bg-primary text-white rounded-top-3">
                                    <h5 className="modal-title fw-bold">
                                        <i className="bi bi-receipt-cutoff me-2" />
                                        Bill for Table {selectedTable.table_id}
                                    </h5>
                                    <button type="button" className="btn-close bg-white" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body" style={{ background: "#f8fafc" }}>
                                    {hasPending ? (
                                        <div className="alert alert-warning fw-bold border-2 border-warning shadow-sm">
                                            <i className="bi bi-exclamation-triangle-fill text-warning me-2"></i>
                                            Can't generate bill. Please close pending orders first.
                                        </div>
                                    ) : (
                                        <>
                                            {/* Items Table */}
                                            <div className="table-responsive shadow-sm mb-4 rounded-3 border border-2 border-primary-subtle">
                                                <table className="table table-bordered border-light mb-0">
                                                    <thead className="table-primary">
                                                        <tr>
                                                            <th><i className="bi bi-list-ul me-1"></i> Item</th>
                                                            <th><i className="bi bi-calculator me-1"></i> Qty</th>
                                                            <th><i className="bi bi-currency-rupee me-1"></i> Price</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {orderItems.map((item, i) => (
                                                            <tr key={i}>
                                                                <td className="fw-semibold">{item.item}</td>
                                                                <td>{item.qty}</td>
                                                                <td>₹{item.price.toFixed(2)}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                            {/* Summary */}
                                            <div className="mt-4">
                                                <div className="d-flex justify-content-between mb-2">
                                                    <span className="fw-medium text-muted">Subtotal:</span>
                                                    <span className="fw-semibold text-dark">₹{grandTotal.toFixed(2)}</span>
                                                </div>
                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                    <label className="text-muted">Tax (%)</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-sm w-25 shadow-sm border border-primary-subtle"
                                                        value={tax}
                                                        min={0}
                                                        onChange={e => setTax(Number(e.target.value))}
                                                    />
                                                </div>
                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                    <label className="text-muted">Discount (₹)</label>
                                                    <input
                                                        type="number"
                                                        className="form-control form-control-sm w-25 shadow-sm border border-primary-subtle"
                                                        value={discount}
                                                        min={0}
                                                        onChange={e => setDiscount(Number(e.target.value))}
                                                    />
                                                </div>
                                                <div className="d-flex justify-content-between border-top pt-3 fw-bold fs-5">
                                                    <span className="text-primary"><i className="bi bi-currency-rupee me-1" /> Total:</span>
                                                    <span className="text-success">₹{total.toFixed(2)}</span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="modal-footer rounded-bottom-3 px-4 bg-light">
                                    <button className="btn btn-lg btn-outline-secondary rounded-pill px-4" onClick={() => setShowModal(false)}>
                                        <i className="bi bi-x-circle me-2"></i> Close
                                    </button>
                                    <button className="btn btn-lg btn-success rounded-pill px-4" disabled={hasPending} onClick={onSave}>
                                        <i className="bi bi-save2 me-2"></i> Save Bill
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TableStatusList;