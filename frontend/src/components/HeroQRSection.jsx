import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Search, MapPin, Star, ShieldCheck, ArrowRight } from "lucide-react";
import { api } from "../api";

export function HeroQRSection({ onQuickBook, onBookCategory }) {
  const [pincode, setPincode] = useState("201014");
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bookingUrl =
    typeof window !== "undefined" ? `${window.location.origin}/#services` : "https://onitservices.in/#services";

  async function handleSearch(e, customPin) {
    if (e) e.preventDefault();
    const targetPin = (customPin ?? pincode).trim();
    if (!targetPin) return;
    setPincode(targetPin);
    setLoading(true);
    setError("");
    try {
      const data = await api.searchPincode(targetPin);
      setSearchResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero-grid">
          <div>
            <div className="hero-badge">
              <ShieldCheck size={16} />
              <span>Everything OniT • Verified Home & B2B Services</span>
            </div>

            <h1>
              <span>Ab har kaam bahut asaan.</span>
            </h1>

            <p className="hero-sub">
              Book trusted electricians, plumbers, AC, RO &amp; appliance experts in seconds — or manage
              corporate, OEM &amp; partner operations from one centralized platform.
            </p>

            {/* PIN Code Based Service Search */}
            <form className="pin-search-box" onSubmit={(e) => handleSearch(e)}>
              <div style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 8, color: "#e2e8f0" }}>
                <MapPin size={14} style={{ display: "inline", marginRight: 6 }} />
                Check Technicians &amp; Services in Your PIN Code
              </div>
              <div className="pin-search-row">
                <input
                  className="pin-input"
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN Code (e.g. 201014)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  <Search size={17} />
                  <span>{loading ? "Checking..." : "Search PIN"}</span>
                </button>
              </div>
              <div className="pin-quick-chips">
                <span>Try demo PINs:</span>
                {["201014", "201301", "110001"].map((pin) => (
                  <button
                    key={pin}
                    type="button"
                    className="chip-btn"
                    onClick={() => handleSearch(null, pin)}
                  >
                    {pin}
                  </button>
                ))}
              </div>
            </form>
            {error && <p style={{ color: "#fca5a5", marginTop: 10 }}>{error}</p>}
          </div>

          {/* QR Code Section at the top */}
          <div className="qr-card">
            <span className="badge badge-teal">Instant Ticket Booking</span>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginTop: 10 }}>
              Scan the QR to Book the Service
            </h3>

            <div className="qr-frame" onClick={onQuickBook} style={{ cursor: "pointer" }} title="Click to open booking form">
              <QRCodeSVG value={bookingUrl} size={148} fgColor="#0f172a" bgColor="#f0fdfa" level="M" />
            </div>

            <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 14 }}>
              Scan the QR code, select the service and book your ticket.
            </p>

            <button className="btn btn-primary" style={{ width: "100%" }} onClick={onQuickBook}>
              <span>Book a Service Now</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* PIN Code Search Results */}
        {searchResult && (
          <div className="pin-results">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <h3 style={{ fontSize: "1.12rem", fontWeight: 700 }}>
                  Service Availability for PIN Code <span style={{ color: "var(--teal)" }}>{searchResult.pincode}</span>
                </h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  {searchResult.technician_count} ONIT-listed technician(s) available • Contact details are shared after booking for privacy.
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {searchResult.available_categories.map((cat) => (
                  <button
                    key={cat}
                    className="badge badge-teal"
                    style={{ border: "none", cursor: "pointer" }}
                    onClick={() => onBookCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {searchResult.technicians.length === 0 ? (
              <p style={{ marginTop: 14, color: "var(--text-muted)" }}>
                No technicians currently listed for {searchResult.pincode}. Try <strong>201014</strong>, <strong>201301</strong>, or <strong>110001</strong>.
              </p>
            ) : (
              <div className="tech-grid">
                {searchResult.technicians.map((tech) => (
                  <div key={tech.id} className="tech-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <strong>{tech.name}</strong>
                      <span className={`badge ${tech.availability === "Available" ? "badge-green" : "badge-amber"}`}>
                        {tech.availability}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: 8 }}>
                      Skills: {tech.skills}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.84rem" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
                        <Star size={14} fill="#f59e0b" color="#f59e0b" /> {tech.rating}
                      </span>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onBookCategory(tech.skills.split(",")[0].trim())}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
