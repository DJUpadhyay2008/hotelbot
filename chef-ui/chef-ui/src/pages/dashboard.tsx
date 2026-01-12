import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Legend,
} from "recharts";

// --- Dashboard code ---
const Dashboard = () => {
    const cardData = [
        { label: "Menus", value: 56, change: "+4%", icon: "☕" },
        { label: "Orders", value: 785, change: "+2.7%", icon: "📄" },
        { label: "Customers", value: 56, change: "-3%", icon: "👥" },
        { label: "Income", value: "$623,731", change: "-3.7%", icon: "💲" },
    ];

    const revenueData = [
        { month: "Jan", income: 500000, expense: 150000 },
        { month: "Feb", income: 650000, expense: 100000 },
        { month: "Mar", income: 400000, expense: 200000 },
        { month: "Apr", income: 500000, expense: 180000 },
        { month: "May", income: 520000, expense: 160000 },
        { month: "Jun", income: 600000, expense: 170000 },
        { month: "Jul", income: 750000, expense: 200000 },
        { month: "Aug", income: 900000, expense: 300000 },
        { month: "Sep", income: 500000, expense: 250000 },
        { month: "Oct", income: 600000, expense: 230000 },
    ];

    const customerData = Array.from({ length: 20 }, (_, i) => ({
        day: i + 1,
        gain: Math.floor(Math.random() * 100),
        loss: -Math.floor(Math.random() * 50),
    }));

    return (
        <div
            style={{
                minHeight: "100vh",
                background:
                    "linear-gradient(135deg, #f5e8ff 0%, #e0eafc 100%)",
                padding: "38px 0",
            }}
        >
            <div
                className="container mx-auto"
                style={{ maxWidth: 1420, margin: "0 auto" }}
            >
                {/* Dashboard Heading */}
                <div className="mb-6 pl-2 flex items-center gap-3">
                    <span
                        style={{
                            fontSize: 44,
                            background: "linear-gradient(90deg,#ed64a6,#6366f1)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            fontWeight: 900,
                        }}
                    >
                        📊
                    </span>
                    <h2
                        className="fw-bold"
                        style={{
                            fontSize: 38,
                            color: "#1e293b",
                            letterSpacing: 1,
                        }}
                    >
                        Welcome, Chef!
                    </h2>
                </div>

                {/* Cards - UPDATED: horizontal flex layout */}
                <div
                    className="mb-8"
                    style={{
                        display: "flex",
                        gap: "24px",
                        justifyContent: "flex-start",
                        flexWrap: "wrap",
                    }}
                >
                    {cardData.map((card, idx) => (
                        <div
                            key={idx}
                            className="shadow-xl rounded-2xl relative overflow-hidden"
                            style={{
                                background:
                                    "linear-gradient(120deg, #fdc8fe 50%, #fef6e4 100%)",
                                minHeight: 115,
                                flex: "1 1 220px",
                                padding: "20px",
                                boxSizing: "border-box",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between"
                            }}
                        >
                            <div className="flex justify-between items-center mb-2">
                                <div
                                    style={{
                                        fontSize: 32,
                                        fontWeight: 700,
                                        color: "#6366f1",
                                        letterSpacing: 0.5,
                                    }}
                                >
                                    {card.value}
                                </div>
                                <span
                                    className="shadow-md rounded-full bg-white border"
                                    style={{
                                        padding: "12px",
                                        fontSize: 28,
                                        color: "#ec4899",
                                    }}
                                >
                                    {card.icon}
                                </span>
                            </div>
                            <div
                                className="flex justify-between text-sm font-medium"
                                style={{ color: "#7e30a1" }}
                            >
                                <span className="text-gray-600 font-semibold">
                                    {card.label}
                                </span>
                                <span
                                    className={
                                        card.change.startsWith("-")
                                            ? "text-red-500 font-semibold"
                                            : "text-green-600 font-semibold"
                                    }
                                >
                                    {card.change}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Graph Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
                    {/* Revenue Graph */}
                    <div className="bg-white p-5 pt-4 rounded-3xl shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-2xl text-violet-700 flex items-center gap-2">
                                <span>💹</span> Revenue Overview
                            </h4>
                            <button className="bg-violet-100 px-4 py-1 rounded-full text-sm font-semibold text-violet-600 shadow">
                                Monthly
                            </button>
                        </div>
                        <ResponsiveContainer width="100%" height={260}>
                            <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.7} />
                                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0.05} />
                                    </linearGradient>
                                    <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.7} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Legend iconType="circle" />
                                <Area type="monotone" dataKey="income" stroke="#ed64a6" strokeWidth={2.5} fillOpacity={1} fill="url(#income)" />
                                <Area type="monotone" dataKey="expense" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#expense)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Customer Map */}
                    <div className="bg-white p-5 pt-4 rounded-3xl shadow-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="font-bold text-2xl text-pink-700 flex items-center gap-2">
                                <span>🧑‍🍳</span> Customer Map
                            </h4>
                            {/* Horizontal button group */}
                            <div className="flex flex-row gap-2">
                                <button className="text-sm bg-pink-100 px-3 py-1 rounded-full text-pink-700 shadow font-semibold">
                                    Monthly
                                </button>
                                <button className="text-sm bg-violet-100 px-3 py-1 rounded-full text-violet-700 shadow font-semibold">
                                    Weekly
                                </button>
                                <button className="text-sm bg-black text-white px-3 py-1 rounded-full shadow font-semibold">
                                    Today
                                </button>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={customerData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="day" />
                                <YAxis />
                                <Tooltip />
                                <Legend iconType="circle" />
                                <Bar dataKey="gain" fill="#f43f5e" radius={[8, 8, 0, 0]} />
                                <Bar dataKey="loss" fill="#0f172a" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
