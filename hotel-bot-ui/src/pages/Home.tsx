import { useState } from "react";
import { useNavigate } from "react-router-dom";
import uiLabels from "../config/uiLabels";
import { useSearchParams } from "react-router-dom";

function HomePage() {
    const [name, setName] = useState("");
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const table_id = searchParams.get("table_id");
    const tenant_id = searchParams.get("tenant_id");
    console.log("tenant_id:", tenant_id);

    const handleSubmit = async () => {
        if (name.trim()) {
            try {
                const res = await fetch("http://localhost:8001/session", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        customer_name: name,
                        tenant_id: tenant_id,
                    }),
                });

                const data = await res.json();
                await fetch("http://localhost:8001/table-session", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        tenant_id: tenant_id,
                        session_id: data.id,
                        status: "occupied",
                        table_id: table_id,
                    }),
                });

                navigate(
                    `/chat?name=${encodeURIComponent(
                        name
                    )}&session_id=${data.id}&tenant_id=${tenant_id}&table_id=${table_id}`
                );
            } catch (err) {
                console.error("Failed to create session", err);
            }
        }
    };

    return (
        <div
            style={{
                maxWidth: "400px",
                margin: "4rem auto",
                padding: "2rem",
                backgroundColor: "#ffffff",
                borderRadius: "18px",
                boxShadow:
                    "0 4px 12px rgba(0, 123, 255, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)",
                fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                textAlign: "center",
                color: "#333",
            }}
        >
            <h2
                style={{
                    color: "#007bff",
                    fontWeight: 700,
                    fontSize: "1.8rem",
                    marginBottom: "1.5rem",
                    userSelect: "none",
                }}
            >
                {uiLabels.welcomeTitle}
            </h2>
            <input
                type="text"
                placeholder={uiLabels.namePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") handleSubmit();
                }}
                style={{
                    width: "100%",
                    padding: "12px 14px",
                    fontSize: "16px",
                    borderRadius: "8px",
                    border: "1.5px solid #007bff",
                    outline: "none",
                    boxSizing: "border-box",
                    marginBottom: "1.2rem",
                    transition: "border-color 0.3s ease",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "#0056b3")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "#007bff")}
                aria-label="Enter your name"
            />
            <button
                onClick={handleSubmit}
                style={{
                    width: "100%",
                    padding: "12px 0",
                    backgroundColor: "#007bff",
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: 600,
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(0, 123, 255, 0.4)",
                    transition: "background-color 0.3s ease",
                    userSelect: "none",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0056b3")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#007bff")}
                aria-label="Start chat"
            >
                {uiLabels.startChatButton}
            </button>
        </div>
    );
}

export default HomePage;
