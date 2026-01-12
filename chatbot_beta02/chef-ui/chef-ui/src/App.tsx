import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import OrderPage from "./pages/OrderPage";
import Billing from "./pages/BillingList";
import Dashboard from "./pages/dashboard";
import TableStatusList from "./pages/TableStatusList";
import Inventory from "./pages/Inventory";

function App() {
  return (
    <Router>
      <div
        style={{
          display: "flex",
          height: "100vh",
          width: "100vw",
          overflow: "hidden",
          background:
            "linear-gradient(135deg, #e0f2fe 0%, #fce7f3 100%)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          color: "#1e293b",
        }}
      >
        <aside
          style={{
            boxShadow: "2px 0 12px rgb(0 0 0 / 0.1)",
            backgroundColor: "#fff",
            zIndex: 10,
          }}
        >
          <Sidebar />
        </aside>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            backgroundColor: "#f9fafb",
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
            boxShadow: "inset -10px 0 40px rgb(0 0 0 / 0.05)",
          }}
        >
          <header
            style={{
              flexShrink: 0,
              boxShadow: "0 1px 12px rgb(0 0 0 / 0.07)",
              backgroundColor: "#fff",
              zIndex: 20,
            }}
          >
            <Header />
          </header>

          <main
            style={{
              flex: 1,
              padding: "1.5rem",
              overflowY: "auto",
              scrollBehavior: "smooth",
              scrollbarWidth: "thin",
              scrollbarColor: "#a78bfa transparent",
              borderRadius: "0 20px 20px 0",
            }}
          >
            <Routes>
              <Route path="/" element={<OrderPage />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/table-status" element={<TableStatusList />} />
              <Route path="/inventory" element={<Inventory />} />
            </Routes>
          </main>
        </div>

        {/* Scrollbar Styling for Webkit browsers */}
        <style>
          {`
            ::-webkit-scrollbar {
              width: 8px;
              height: 8px;
            }
            ::-webkit-scrollbar-track {
              background: transparent;
            }
            ::-webkit-scrollbar-thumb {
              background-color: #a78bfa;
              border-radius: 4px;
              border: 2px solid transparent;
              background-clip: content-box;
            }
            ::-webkit-scrollbar-thumb:hover {
              background-color: #7c3aed;
            }
          `}
        </style>
      </div>
    </Router>
  );
}

export default App;
