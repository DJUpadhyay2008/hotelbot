import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
    const location = useLocation();

    // Helper to check active link
    const isActive = (path: string) => location.pathname === path;

    return (
        <nav
            className="d-flex flex-column vh-100 p-4"
            style={{
                width: 260,
                background: "linear-gradient(180deg, #2c3e50 0%, #1c2833 100%)",
                boxShadow: "4px 0 20px rgb(0 0 0 / 0.25)",
                color: "#e0e7ff",
                fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            }}
        >
            <h3
                className="mb-5 fw-bold"
                style={{
                    fontSize: "1.8rem",
                    letterSpacing: "0.06em",
                    color: "#82aaff",
                    userSelect: "none",
                    textShadow: "0 0 8px #6590ff88",
                }}
            >
                👩‍🍳 Chef Panel
            </h3>
            <ul className="nav nav-pills flex-column gap-3">
                {[
                    { to: "/", label: "🧾 Orders" },
                    { to: "/dashboard", label: "📊 Dashboard" },
                    { to: "/billing", label: "📊 Bill" },
                    { to: "/table-status", label: "🍽️ Table Status" },
                    { to: "/inventory", label: "📦 Inventory" },

                ].map(({ to, label }) => (
                    <li key={to} className="nav-item">
                        <Link
                            to={to}
                            className={`nav-link d-flex align-items-center fs-5 rounded-3 px-3 py-2 ${isActive(to)
                                ? "bg-indigo-600 text-white shadow"
                                : "text-light text-opacity-85"
                                }`}
                            style={{
                                fontWeight: 600,
                                transition: "background-color 0.3s, color 0.3s",
                                userSelect: "none",
                                boxShadow: isActive(to)
                                    ? "0 0 15px 3px #6574ff99"
                                    : "none",
                            }}
                            aria-current={isActive(to) ? "page" : undefined}
                        >
                            <span style={{ marginRight: 12, userSelect: "none" }}>{label}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            {/* Optional footer or other content */}
            <div style={{ flexGrow: 1 }} />
            <small
                className="text-muted mt-auto text-center"
                style={{ userSelect: "none", fontSize: "0.8rem" }}
            >
                &copy; 2025 Chef Application
            </small>
        </nav>
    );
};

export default Sidebar;
