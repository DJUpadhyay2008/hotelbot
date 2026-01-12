// Enhanced BillsPage with status update and expandable summary - Aesthetic Edition
import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
    Table,
    Container,
    Row,
    Col,
    Form,
    Button,
    Badge,
    Modal,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

type Bill = {
    _id: string;
    table_number: string;
    customer_name: string;
    status: string;
    grand_total: number;
    created_at: string;
    tax: number;
    discount: number;
    items?: {
        item: string; name: string; qty: number; price: number
    }[];
};

const statusOptions = ["Paid", "Pending", "Partial", "Udhar"];
const statusColor = (s: string) => {
    switch ((s || "").toLowerCase()) {
        case "paid": return "success";
        case "pending": return "warning";
        case "partial": return "info";
        case "udhar": return "danger";
        default: return "secondary";
    }
};

const BillsPage = () => {
    const tenantId = "687e13ca1ca98c6b6e2498d3";
    const today = new Date();

    const [bills, setBills] = useState<Bill[]>([]);
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [startDate, setStartDate] = useState<Date>(today);
    const [endDate, setEndDate] = useState<Date>(today);
    const [expandedBillId, setExpandedBillId] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [modalBill, setModalBill] = useState<Bill | null>(null);

    const fetchBills = async () => {
        const formatDate = (date: Date) => date.toISOString().split("T")[0];
        try {
            const queryParams = new URLSearchParams({
                tenant_id: tenantId,
                page: page.toString(),
                status,
                start_date: formatDate(startDate),
                end_date: formatDate(endDate),
            });
            const res = await fetch(`http://localhost:8001/bills?${queryParams}`);
            const data = await res.json();
            setBills(Array.isArray(data.bills) ? data.bills : []);
            setTotalPages(data.total_pages || 1);
        } catch (error) {
            console.error("Failed to fetch bills:", error);
            setBills([]);
        }
    };

    const updateStatus = async (billId: string, newStatus: string) => {
        try {
            await fetch(`http://localhost:8001/bills/${billId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            fetchBills();
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const handleRowClick = (bill: Bill) => {
        if (window.innerWidth < 768) {
            setModalBill(bill);
            setShowModal(true);
        } else {
            setExpandedBillId((prev) => (prev === bill._id ? null : bill._id));
        }
    };

    useEffect(() => {
        fetchBills();
        // eslint-disable-next-line
    }, [status, page, startDate, endDate]);

    return (
        <div
            style={{
                minHeight: "100vh",
                background:
                    "linear-gradient(135deg, #f5e8ff 0%, #e0eafc 100%)",
                padding: "40px 0",
            }}
        >
            <Container style={{ maxWidth: 1200 }} className="shadow-lg rounded-4 py-4 px-2 bg-white">
                {/* Page Header */}
                <div className="mb-4 d-flex align-items-center gap-3">
                    <span
                        style={{
                            fontSize: 40,
                            background: "linear-gradient(90deg,#ed64a6,#6366f1)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            fontWeight: 900,
                        }}
                    >🧾</span>
                    <h2
                        className="fw-bold mb-0"
                        style={{
                            fontSize: 34,
                            color: "#2a275e",
                            letterSpacing: 1,
                        }}
                    >Bills Dashboard</h2>
                </div>

                {/* Filters */}
                <Row className="g-3 mb-4 align-items-end bg-gradient bg-opacity-75 px-2 py-3 rounded-3" style={{ background: "linear-gradient(90deg,#fff0f6 72%,#ede9fe 100%)" }}>
                    <Col md={3}>
                        <Form.Label className="fw-semibold text-secondary">Status</Form.Label>
                        <Form.Select
                            value={status}
                            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                            className={"shadow-sm rounded-pill border-1 border-primary"}
                        >
                            <option value="">All</option>
                            {statusOptions.map((s) => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </Form.Select>
                    </Col>
                    <Col md={3}>
                        <Form.Label className="fw-semibold text-secondary">From Date</Form.Label>
                        <DatePicker selected={startDate} onChange={date => date && setStartDate(date)} className="form-control shadow-sm rounded-pill" dateFormat="yyyy-MM-dd" maxDate={new Date()} />
                    </Col>
                    <Col md={3}>
                        <Form.Label className="fw-semibold text-secondary">To Date</Form.Label>
                        <DatePicker selected={endDate} onChange={date => date && setEndDate(date)} className="form-control shadow-sm rounded-pill" dateFormat="yyyy-MM-dd" maxDate={new Date()} />
                    </Col>
                    <Col md={3} className="">
                        <Button className="w-100 rounded-pill fw-semibold" variant="outline-secondary"
                            onClick={() => { setStatus(""); setStartDate(today); setEndDate(today); setPage(1); }}
                        >
                            <i className="bi bi-arrow-repeat me-1"></i>
                            Reset All Filters
                        </Button>
                    </Col>
                </Row>

                {/* Table */}
                <div className="rounded-4 shadow-sm bg-white overflow-auto">
                    <Table striped hover responsive className="mb-0 rounded-2 overflow-hidden">
                        <thead className="table-primary text-center">
                            <tr>
                                <th>Bill ID</th>
                                <th>Table</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-center align-middle">
                            {bills.map((bill) => (
                                <React.Fragment key={bill._id}>
                                    <tr
                                        onClick={() => handleRowClick(bill)}
                                        style={{ cursor: "pointer", transition: "background 0.2s" }}
                                        className={expandedBillId === bill._id ? "table-info fw-semibold" : ""}
                                    >
                                        <td className="fw-medium">{bill._id}</td>
                                        <td>{bill.table_number}</td>
                                        <td>{bill.customer_name}</td>
                                        <td>{new Date(bill.created_at).toLocaleString()}</td>
                                        <td>₹{bill.grand_total.toFixed(2)}</td>
                                        <td style={{ minWidth: 110 }}>
                                            <Form.Select
                                                value={bill.status}
                                                className={`rounded-pill border-2 border-${statusColor(bill.status)} text-${statusColor(bill.status)} fw-semibold bg-${statusColor(bill.status)} bg-opacity-10`}
                                                style={{ minWidth: 100, cursor: "pointer", fontWeight: 500 }}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => updateStatus(bill._id, e.target.value)}
                                            >
                                                {statusOptions.map((s) => (
                                                    <option key={s} value={s}>{s}</option>
                                                ))}
                                            </Form.Select>
                                        </td>
                                    </tr>
                                    {expandedBillId === bill._id && (
                                        <tr>
                                            <td colSpan={6} className="p-0 border-0" style={{ background: "#f6f4fa" }}>
                                                <div className="py-3 px-4 rounded-4 shadow-sm m-2" style={{ background: "#fff1fa" }}>
                                                    <strong className="mb-2 d-block text-primary">
                                                        <i className="bi bi-receipt me-1"></i>Bill Summary
                                                    </strong>
                                                    {bill.items?.length ? (
                                                        <ul className="mb-2 ps-3">
                                                            {bill.items.map((item, i) => (
                                                                <li key={i} className="">
                                                                    <span>{item.item || item.name}</span> — <span>{item.qty} × ₹{item.price}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : <em className="text-secondary">No item details available.</em>}
                                                    <hr className="my-2" />
                                                    <div className="row mb-0 ms-1">
                                                        <div className="col-6 col-lg-3 py-1 small">Tax:</div>
                                                        <div className="col-6 col-lg-3 py-1">₹{bill.tax?.toFixed(2) || "0.00"}</div>
                                                        <div className="col-6 col-lg-3 py-1 small">Discount:</div>
                                                        <div className="col-6 col-lg-3 py-1">₹{bill.discount?.toFixed(2) || "0.00"}</div>
                                                        <div className="col-12 py-2 fw-bold border-top mt-2">Grand Total: <span style={{ color: "#34d399" }}>₹{bill.grand_total.toFixed(2)}</span></div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}
                            {bills.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-danger text-center py-4">
                                        <i className="bi bi-emoji-frown me-2"></i>
                                        No bills found for selected filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </div>

                {/* Pagination */}
                <div className="d-flex justify-content-center mt-4 gap-3">
                    <Button
                        variant="outline-primary"
                        disabled={page === 1}
                        className="rounded-pill px-4"
                        onClick={() => setPage(page - 1)}
                    >
                        <i className="bi bi-chevron-left"></i> Previous
                    </Button>
                    <span className="align-self-center fw-semibold fs-5">
                        Page <span className="text-primary">{page}</span> of <span className="text-primary">{totalPages}</span>
                    </span>
                    <Button
                        variant="outline-primary"
                        disabled={page === totalPages}
                        className="rounded-pill px-4"
                        onClick={() => setPage(page + 1)}
                    >
                        Next <i className="bi bi-chevron-right"></i>
                    </Button>
                </div>

                {/* Modal for mobile */}
                <Modal
                    show={showModal}
                    onHide={() => setShowModal(false)}
                    contentClassName="rounded-4"
                    centered
                >
                    <Modal.Header closeButton className="bg-primary text-white rounded-top-4">
                        <Modal.Title>
                            <i className="bi bi-receipt me-2"></i>Bill Summary
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body style={{ background: "#fff0f6" }}>
                        {modalBill ? (
                            <div>
                                <div className="mb-2"><strong>Customer:</strong> <span className="text-primary">{modalBill.customer_name}</span></div>
                                <div className="mb-2"><strong>Table:</strong> <span className="badge bg-light text-dark">{modalBill.table_number}</span></div>
                                <div className="mb-2"><strong>Total:</strong> <span className="text-success fw-bold">₹{modalBill.grand_total.toFixed(2)}</span></div>
                                <div className="mb-2"><strong>Date:</strong> <span className="text-secondary">{new Date(modalBill.created_at).toLocaleString()}</span></div>
                                <hr />
                                <div><strong>Items:</strong></div>
                                {modalBill.items?.length ? (
                                    <ul>
                                        {modalBill.items.map((item, i) => (
                                            <li key={i}>
                                                {item.name} — {item.qty} × ₹{item.price}
                                            </li>
                                        ))}
                                    </ul>
                                ) : <em className="text-secondary">No item details</em>}
                                <div className="mt-2">
                                    <div>Tax: ₹{modalBill.tax?.toFixed(2) || "0.00"}</div>
                                    <div>Discount: ₹{modalBill.discount?.toFixed(2) || "0.00"}</div>
                                </div>
                            </div>
                        ) : <p>No bill selected</p>}
                    </Modal.Body>
                </Modal>
            </Container>
        </div>
    );
};

export default BillsPage;
