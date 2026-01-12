const Header = () => {
    return (
        <nav
            className="navbar navbar-expand-lg px-4"
            style={{
                background: "linear-gradient(90deg, #eef2ff, #f0f9ff)",
                boxShadow: "0 2px 8px rgb(0 0 0 / 0.1)",
                fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            }}
        >
            <div className="container-fluid d-flex align-items-center">
                <h5
                    className="mb-0 fw-bold"
                    style={{
                        fontSize: "1.5rem",
                        background: "linear-gradient(90deg, #6366f1, #ec4899)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        userSelect: "none",
                    }}
                >
                    🍽️ highway Adda
                </h5>
                <div
                    className="ms-auto fw-semibold text-secondary"
                    style={{ fontSize: "1.1rem", userSelect: "none" }}
                >
                    👨‍🍳 Chef
                </div>
            </div>
        </nav>
    );
};

export default Header;
