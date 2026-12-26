import { MapPin, Phone, Mail, CheckCircle } from "lucide-react";
import { OnitLogo } from "./Logo";

export function AboutFooter({ onOpenLogin }) {
  return (
    <>
      <section id="about" className="section section-alt">
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 32, alignItems: "center" }}>
            <div>
              <span className="badge badge-teal">About ONIT</span>
              <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "10px 0 12px" }}>
                One Centralized Ecosystem for Homes, Businesses &amp; Brands
              </h2>
              <p style={{ color: "var(--text-muted)", marginBottom: 18 }}>
                ONIT Services connects everyday households with background-verified technicians while powering
                after-sales installation, warranty management, and bulk service operations for Corporate Clients,
                OEMs, and Manufacturers.
              </p>
              <div style={{ display: "grid", gap: 10, fontSize: "0.92rem" }}>
                {[
                  "PIN code-based live technician discovery & auto-dispatch",
                  "OTP-verified service booking & job completion",
                  "Dedicated dashboards for Customers, B2B Clients, OEMs, Providers & Super Admin",
                ].map((item) => (
                  <div key={item} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle size={18} color="#0d9488" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "var(--bg-dark)", color: "#ffffff", borderRadius: 20, padding: 28 }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: 10 }}>
                Four Separate Portals + Central Admin
              </h3>
              <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: 18 }}>
                Test any role-based dashboard immediately with our one-click demo login.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {["Customer", "Corporate Client", "OEM / Brand", "Service Provider"].map((label) => (
                  <button
                    key={label}
                    className="btn btn-outline btn-sm"
                    style={{ background: "rgba(255,255,255,0.08)", color: "#fff", borderColor: "rgba(255,255,255,0.18)" }}
                    onClick={onOpenLogin}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <OnitLogo darkText={false} size={40} />
              <p style={{ marginTop: 12, fontSize: "0.9rem", color: "#94a3b8", maxWidth: 340 }}>
                Brand Tagline: <strong style={{ color: "#2dd4bf" }}>Ab har kaam bahut asaan.</strong>
                <br />
                Multi-service booking &amp; B2B/OEM service operations platform.
              </p>
            </div>

            <div>
              <h4 style={{ color: "#ffffff", marginBottom: 12 }}>Contact Us</h4>
              <div style={{ display: "grid", gap: 10, fontSize: "0.88rem" }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <MapPin size={16} color="#2dd4bf" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>GC52, Aditya Gold Crest, Indirapuram, Ghaziabad - 201014 (UP)</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Phone size={16} color="#2dd4bf" />
                  <span>9148236080, 7204027477</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Mail size={16} color="#2dd4bf" />
                  <span>services.onit@gmail.com</span>
                </div>
              </div>
            </div>

            <div>
              <h4 style={{ color: "#ffffff", marginBottom: 12 }}>Quick Links</h4>
              <div style={{ display: "grid", gap: 8, fontSize: "0.88rem" }}>
                <a href="#services">All Services</a>
                <a href="#reviews">Customer Reviews</a>
                <a href="#vlogs">ONIT Vlogs</a>
                <button
                  onClick={onOpenLogin}
                  style={{ background: "none", border: "none", color: "#2dd4bf", textAlign: "left", padding: 0, fontWeight: 600 }}
                >
                  Portal Login / Super Admin
                </button>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} OniT Services. All rights reserved.</span>
            <span>Prototype Stack: React + Node.js + Python FastAPI + SQLite</span>
          </div>
        </div>
      </footer>
    </>
  );
}
