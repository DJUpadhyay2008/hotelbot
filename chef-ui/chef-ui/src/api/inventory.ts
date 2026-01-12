export interface InventoryItem {
    _id: string;
    name: string;
    quantity: number;
    unit: string;
    price_per_unit: number;
    status: string;
    tenant_id: string;
    meta?: Record<string, any> | null;
}

// ✅ Fetch all inventory items for a tenant
export const getInventoryItems = async (tenantId: string): Promise<InventoryItem[]> => {
    const res = await fetch(`http://localhost:8001/inventory?tenant_id=${tenantId}`);

    if (!res.ok) {
        throw new Error("Failed to fetch inventory items");
    }

    return await res.json();
};
