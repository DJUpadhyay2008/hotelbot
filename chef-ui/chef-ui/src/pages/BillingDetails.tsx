


const mockOrder = {
    customerName: "Rahul Sharma",
    table: "T3",
    date: "2025-07-20",
    items: [
        { name: "Paneer Tikka", quantity: 2, price: 180 },
        { name: "Butter Naan", quantity: 4, price: 30 },
        { name: "Mango Lassi", quantity: 2, price: 60 },
        { name: "Chocolate Brownie", quantity: 1, price: 100 },
    ],
};

const Billing = () => {
    const total = mockOrder.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <div className="container my-5 shadow p-4 bg-white rounded">
            <h3 className="mb-4">Bill Summary</h3>

            <div className="mb-3">
                <strong>Customer:</strong> {mockOrder.customerName} <br />
                <strong>Table:</strong> {mockOrder.table} <br />
                <strong>Date:</strong> {mockOrder.date}
            </div>

            <div className="table-responsive">
                <table className="table table-bordered align-middle">
                    <thead className="table-light">
                        <tr>
                            <th>#</th>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Rate (₹)</th>
                            <th>Total (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mockOrder.items.map((item, index) => (
                            <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{item.name}</td>
                                <td>{item.quantity}</td>
                                <td>{item.price}</td>
                                <td>{item.price * item.quantity}</td>
                            </tr>
                        ))}
                        <tr>
                            <td colSpan={4} className="text-end">
                                <strong>Grand Total</strong>
                            </td>
                            <td>
                                <strong>₹{total}</strong>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="text-end">
                <button className="btn btn-primary">🧾 Print Bill</button>
            </div>
        </div>
    );
};

export default Billing;
