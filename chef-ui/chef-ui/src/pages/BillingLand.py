<div className="p-6 bg-gray-100 min-h-screen">
    <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
        📜 <span>Bill List</span>
    </h2>

    <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex flex-col">
            <label className="mb-1">Status</label>
            <Form.Select
                value={status}
                onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                }}
                className="min-w-[150px]"
            >
                {statusOptions.map((s) => (
                    <option key={s} value={s}>
                        {s || "All"}
                    </option>
                ))}
            </Form.Select>
        </div>

        <div className="flex flex-col">
            <label className="mb-1">From Date</label>
            <DatePicker
                selected={startDate}
                onChange={(date) => date && setStartDate(date)}
                className="form-control"
                dateFormat="yyyy-MM-dd"
                maxDate={new Date()}
            />
        </div>

        <div className="flex flex-col">
            <label className="mb-1">To Date</label>
            <DatePicker
                selected={endDate}
                onChange={(date) => date && setEndDate(date)}
                className="form-control"
                dateFormat="yyyy-MM-dd"
                maxDate={new Date()}
            />
        </div>

        <div className="flex flex-col justify-end">
            <Button
                variant="secondary"
                onClick={() => {
                    setStatus("");
                    setStartDate(today);
                    setEndDate(today);
                    setPage(1);
                }}
            >
                Reset Filters
            </Button>
        </div>
    </div>

    <div className="bg-white rounded-xl shadow overflow-auto">
        <Table striped bordered hover responsive className="m-0">
            <thead className="table-dark">
                <tr>
                    <th>Bill ID</th>
                    <th>Table</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                {bills.length > 0 ? (
                    bills.map((bill) => (
                        <tr key={bill._id}>
                            <td>{bill._id}</td>
                            <td>{bill.table_number}</td>
                            <td>{bill.customer_name}</td>
                            <td>
                                <Badge
                                    bg={
                                        bill.status === "Paid"
                                            ? "success"
                                            : bill.status === "Partial"
                                            ? "warning"
                                            : bill.status === "Udhar"
                                            ? "danger"
                                            : "secondary"
                                    }
                                >
                                    {bill.status || "Pending"}
                                </Badge>
                            </td>
                            <td>₹{bill.grand_total}</td>
                            <td>
                                {new Date(bill.created_at).toLocaleString("en-IN", {
                                    year: "numeric",
                                    month: "2-digit",
                                    day: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: true,
                                })}
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={6} className="text-center text-muted py-4">
                            😭 No bills found for selected filters.
                        </td>
                    </tr>
                )}
            </tbody>
        </Table>
    </div>
</div>
