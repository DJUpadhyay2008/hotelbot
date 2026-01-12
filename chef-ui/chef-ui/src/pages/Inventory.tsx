import { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Button, Form } from "react-bootstrap";
import { getInventoryItems, type InventoryItem } from "../api/inventory";

const tenantId = "687e13ca1ca98c6b6e2498d3";

const Inventory = () => {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [showModal, setShowModal] = useState(false);

    const [newItem, setNewItem] = useState({
        name: "",
        quantity: 0,
        unit: "",
        price_per_unit: 0,
        status: "available",
    });

    const fetchInventory = async () => {
        try {
            const data = await getInventoryItems(tenantId);
            setInventory(data);
        } catch (err) {
            console.error("Error fetching inventory", err);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const handleAddItem = async () => {
        try {
            const itemToSend = {
                ...newItem,
                tenant_id: tenantId,
            };

            await axios.post("http://localhost:8001/inventory", itemToSend);
            setShowModal(false);
            setNewItem({
                name: "",
                quantity: 0,
                unit: "",
                price_per_unit: 0,
                status: "available",
            });
            fetchInventory();
        } catch (err) {
            console.error("Error adding item", err);
        }
    };

    const handleStatusChange = async (item: InventoryItem, newStatus: string) => {
        try {
            const updatedItem = {
                ...item,
                status: newStatus,
                tenant_id: tenantId,
            };

            await axios.put(
                `http://localhost:8001/inventory/${item._id}?tenant_id=${tenantId}`,
                updatedItem
            );

            setInventory((prev) =>
                prev.map((inv) =>
                    inv._id === item._id ? { ...inv, status: newStatus } : inv
                )
            );
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    return (
        <div className="container custom-inventory-container py-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="inventory-title">📦 Inventory</h2>
                <Button className="custom-add-btn" onClick={() => setShowModal(true)}>
                    ➕ Add Item
                </Button>
            </div>

            <table className="table table-hover custom-inventory-table table-bordered">
                <thead className="table-dark">
                    <tr>
                        <th>Name</th>
                        <th>Quantity</th>
                        <th>Unit</th>
                        <th>Price/unit</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {inventory.map((item) => (
                        <tr key={item._id}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>{item.unit}</td>
                            <td>₹{item.price_per_unit.toFixed(2)}</td>
                            <td>
                                <Form.Select
                                    value={item.status}
                                    onChange={(e) =>
                                        handleStatusChange(item, e.target.value)
                                    }
                                    className="form-select form-select-sm custom-status-select"
                                >
                                    <option value="available">Available</option>
                                    <option value="unavailable">Unavailable</option>
                                    <option value="low">Low</option>
                                </Form.Select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Add Inventory Item</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Name</Form.Label>
                            <Form.Control
                                value={newItem.name}
                                onChange={(e) =>
                                    setNewItem({ ...newItem, name: e.target.value })
                                }
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Quantity</Form.Label>
                            <Form.Control
                                type="number"
                                value={newItem.quantity}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        quantity: parseInt(e.target.value),
                                    })
                                }
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Unit</Form.Label>
                            <Form.Control
                                value={newItem.unit}
                                onChange={(e) =>
                                    setNewItem({ ...newItem, unit: e.target.value })
                                }
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Price per Unit</Form.Label>
                            <Form.Control
                                type="number"
                                value={newItem.price_per_unit}
                                onChange={(e) =>
                                    setNewItem({
                                        ...newItem,
                                        price_per_unit: parseFloat(e.target.value),
                                    })
                                }
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Status</Form.Label>
                            <Form.Select
                                value={newItem.status}
                                onChange={(e) =>
                                    setNewItem({ ...newItem, status: e.target.value })
                                }
                            >
                                <option value="available">Available</option>
                                <option value="unavailable">Unavailable</option>
                                <option value="low">Low</option>
                            </Form.Select>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="success" onClick={handleAddItem}>
                        Add
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default Inventory;
