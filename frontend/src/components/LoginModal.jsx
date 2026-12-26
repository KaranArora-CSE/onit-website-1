import { useState } from "react";
import { X, User, Building2, Factory, Wrench, ShieldAlert } from "lucide-react";
import { api } from "../api";

const ROLES = [
  {
    id: "customer",
    title: "Customer Login",
    desc: "Individuals looking to book home & other services",
    demoEmail: "customer@onit.in",
    icon: User,
  },
  {
    id: "client",
    title: "Client Login (B2B)",
    desc: "Corporate clients, distributors, dealers & business customers",
    demoEmail: "client@onit.in",
    icon: Building2,
  },
  {
    id: "oem",
    title: "OEMs & Manufacturers",
    desc: "Brands requiring installation, repair & warranty support",
    demoEmail: "oem@onit.in",
    icon: Factory,
  },
  {
    id: "provider",
    title: "Service Providers Login",
    desc: "Technicians, freelancers & service partners",
    demoEmail: "provider@onit.in",
    icon: Wrench,
  },
  {
    id: "admin",
    title: "Super Admin Dashboard",
    desc: "Centralized control over bookings, partners, reviews & CMS",
    demoEmail: "admin@onit.in",
    icon: ShieldAlert,
  },
];

export function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [selectedRole, setSelectedRole] = useState("customer");
  const [identifier, setIdentifier] = useState("customer@onit.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  function handleSelectRole(role) {
    setSelectedRole(role.id);
    setIdentifier(role.demoEmail);
    setError("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await api.login(selectedRole, identifier);
      onLoginSuccess(user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 800 }}>ONIT Portal Login</h3>
            <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Choose one of the 4 user portals or Super Admin (pre-filled with demo credentials)
            </p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 10, marginBottom: 18 }}>
          {ROLES.map((r) => {
            const Icon = r.icon;
            const active = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelectRole(r)}
                style={{
                  textAlign: "left",
                  padding: 12,
                  borderRadius: 12,
                  border: active ? "2px solid var(--teal)" : "1px solid var(--border)",
                  background: active ? "var(--teal-soft)" : "#ffffff",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: "0.9rem", marginBottom: 4 }}>
                  <Icon size={16} color="#0d9488" />
                  <span>{r.title}</span>
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{r.desc}</div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email or Mobile Number</label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter email or mobile"
            />
          </div>
          {error && <p style={{ color: "#b91c1c", fontSize: "0.86rem", marginTop: 8 }}>{error}</p>}
          <button className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} disabled={loading}>
            {loading ? "Signing in..." : `Enter ${ROLES.find((r) => r.id === selectedRole)?.title}`}
          </button>
        </form>
      </div>
    </div>
  );
}
