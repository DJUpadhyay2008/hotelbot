// src/pages/ChatPage.tsx
import { useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ChatInput from "../ChatInput";
import MessageBubble from "../MessageBubble";

type Message = {
    sender: "user" | "bot";
    text: string;
};

function ChatPage() {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userName = queryParams.get("name") || "User";

    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const [messages, setMessages] = useState<Message[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    console.log("ChatPage initialized with sessionId:", sessionId);

    useEffect(() => {
        setMessages([
            { sender: "bot", text: "__show_menu_image__" },
            {
                sender: "bot",
                text: `👋 Namaste ${userName}! Presenting our menu. Please tell us how can we help you.`,
            },
        ]);
    }, [userName]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async (userText: string) => {
        setMessages((prev) => [...prev, { sender: "user", text: userText }]);
        setIsTyping(true);
        try {
            const res = await axios.post("http://localhost:8000/start", {
                session_id: sessionId,
                prompt: userText,
                customer_name: userName,
            });

            const botReply = res.data.response.reply;
            setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);

            if (res.data.response.confirmed_order) {
                const orderJSON = JSON.stringify(
                    res.data.response.confirmed_order,
                    null,
                    2
                );
                setMessages((prev) => [
                    ...prev,
                    { sender: "bot", text: `✅ Confirmed Order:\n${orderJSON}` },
                ]);
            }
        } catch (err) {
            console.error(err);
            setMessages((prev) => [
                ...prev,
                { sender: "bot", text: "❌ Error talking to server" },
            ]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleShowMenu = () => {
        setMessages((prev) => [
            ...prev,
            { sender: "bot", text: "__show_menu_image__" },
        ]);
    };

    return (
        <div
            style={{
                width: "100%",
                maxWidth: "500px",
                height: "90vh",
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "18px",
                boxShadow:
                    "0 4px 12px rgba(0, 123, 255, 0.2), 0 2px 8px rgba(0, 0, 0, 0.1)",
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
                margin: "2rem auto",
                fontFamily:
                    "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                color: "#333",
            }}
        >
            <header
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <h2
                    style={{
                        margin: 0,
                        fontWeight: "700",
                        fontSize: "1.6rem",
                        color: "#007bff",
                        userSelect: "none",
                    }}
                >
                    🍽️ Highway Adda Waiter
                </h2>
                <button
                    onClick={handleShowMenu}
                    style={{
                        padding: "8px 16px",
                        fontSize: "15px",
                        backgroundColor: "#007bff",
                        color: "#fff",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                        boxShadow: "0 2px 6px rgba(0,123,255,0.4)",
                        transition: "background-color 0.3s ease",
                    }}
                    onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "#0056b3")
                    }
                    onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "#007bff")
                    }
                    aria-label="Show Menu"
                    title="Show Menu"
                >
                    📋 Show Menu
                </button>
            </header>

            <main
                style={{
                    flexGrow: 1,
                    border: "1px solid #e1e1e1",
                    padding: "12px",
                    borderRadius: "12px",
                    overflowY: "auto",
                    backgroundColor: "#fafafa",
                    boxShadow: "inset 0 1px 4px rgba(0,0,0,0.05)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                    fontSize: "15px",
                    lineHeight: "1.4",
                }}
                role="log"
                aria-live="polite"
            >
                {messages.map((msg, idx) =>
                    msg.text === "__show_menu_image__" ? (
                        <div
                            key={idx}
                            style={{
                                textAlign: "center",
                                margin: "14px 0",
                                borderRadius: "12px",
                                overflow: "hidden",
                                boxShadow: "0 2px 8px rgba(0,123,255,0.15)",
                            }}
                        >
                            <img
                                src="/menu.jpeg"
                                alt="Menu"
                                style={{ width: "100%", display: "block" }}
                            />
                        </div>
                    ) : (
                        <MessageBubble key={idx} sender={msg.sender} text={msg.text} />
                    )
                )}
                {isTyping && (
                    <div
                        style={{
                            fontStyle: "italic",
                            color: "#6c757d",
                            paddingLeft: "10px",
                            marginTop: "8px",
                            fontSize: "14px",
                        }}
                        aria-live="assertive"
                    >
                        Thinking....
                    </div>
                )}
                <div ref={chatEndRef} />
            </main>

            <ChatInput onSend={handleSend} />
        </div>
    );
}

export default ChatPage;
