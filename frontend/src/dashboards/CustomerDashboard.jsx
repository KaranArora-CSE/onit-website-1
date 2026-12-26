import { useState, useEffect } from "react";
import { RotateCcw, Star, MessageSquareWarning, MapPin, Bell } from "lucide-react";
import { api } from "../api";

export function CustomerDashboard({ user, services, onBookCategory }) {
  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [revForm, setRevForm] = useState({ rating: 5, message: "", service_category: services[0]?.name || "AC Services" });
  const [compForm, setCompForm] = useState({ ticket_id: "ONIT-2026-1001", subject: "", description: "" });
  const [notice, setNotice] = useState("");

  async function load() {
    const [b, r] = await Promise.all([api.getBookings({ source_role: "customer" }), api.getReviews(false)]);
    setBookings(b);
    setReviews(r.filter((x) => x.customer_name === user.name));
  }

  useEffect(() => {
    load();
  }, [user.name]);

  async function handleCancel(ticketId) {
    await api.updateBooking(ticketId, { status: "Cancelled" });
    setNotice(`Booking ${ticketId} cancelled.`);
    load();
  }

  async function submitReview(e) {
    e.preventDefault();
    await api.createReview({ customer_name: user.name, ...revForm });
    setRevForm({ ...revForm, message: "" });
    setNotice("Review submitted! It will appear on the homepage once approved by Super Admin.");
    load();
  }

  async function submitComplaint(e) {
    e.preventDefault();
    await api.createComplaint({ ...compForm, raised_by: user.name, role: "customer" });
    setCompForm({ ...compForm, subject: "", description: "" });
    setNotice("Complaint registered with ONIT Support.");
  }

  const activeOrders = bookings.filter((b) => ["Pending", "Assigned", "In Progress"].includes(b.status));
  const completedOrders = bookings.filter((b) => b.status === "Completed");
  const cancelledOrders = bookings.filter((b) => b.status === "Cancelled");

  return (
    <div className="dash-shell">
      <div className="container">
        <div className="dash-header">
          <div>
            <span className="badge badge-teal">Customer Dashboard</span>
            <h2 style={{ marginTop: 6 }}>{user.name}</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem" }}>
              {user.phone} • {user.email} • PIN {user.pincode}
            </p>
          </div>
          <button className="btn btn-primary" onClick={() => onBookCategory("AC Services")}>
            + Book New Service
          </button>
        </div>

        {notice && (
          <div className="panel" style={{ background: "var(--teal-soft)", borderColor: "var(--teal)", padding: "12px 18px" }}>
            {notice}
          </div>
        )}

        <div className="kpi-grid">
          <div className="kpi-card"><div>Total Bookings</div><div className="kpi-val">{bookings.length}</div></div>
          <div className="kpi-card"><div>Active Orders</div><div className="kpi-val">{activeOrders.length}</div></div>
          <div className="kpi-card"><div>Completed</div><div className="kpi-val">{completedOrders.length}</div></div>
          <div className="kpi-card"><div>Cancelled</div><div className="kpi-val">{cancelledOrders.length}</div></div>
        </div>

        <div className="dash-tabs">
          {[
            ["bookings", "My Bookings & Tracking"],
            ["reviews", "My Reviews"],
            ["support", "Support & Complaints"],
            ["profile", "Profile & Addresses"],
          ].map(([id, label]) => (
            <button key={id} className={`dash-tab ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === "bookings" && (
          <div className="panel">
            <h3 style={{ marginBottom: 14 }}>Booking History &amp; Live Status</h3>
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Service</th>
                  <th>Technician</th>
                  <th>Slot</th>
                  <th>Status</th>
                  <th>OTP</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.ticket_id}>
                    <td><strong>{b.ticket_id}</strong></td>
                    <td>{b.service_category}<br /><small style={{ color: "var(--text-muted)" }}>{b.service_required}</small></td>
                    <td>{b.provider_name || "Assigning..."}</td>
                    <td>{b.preferred_datetime}</td>
                    <td><span className={`badge ${b.status === "Completed" ? "badge-green" : b.status === "Cancelled" ? "badge-red" : "badge-teal"}`}>{b.status}</span></td>
                    <td><code>{b.completion_otp}</code></td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => onBookCategory(b.service_category)} title="Re-book same service">
                        <RotateCcw size={14} /> Re-book
                      </button>
                      {["Pending", "Assigned"].includes(b.status) && (
                        <button className="btn btn-outline btn-sm" onClick={() => handleCancel(b.ticket_id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "reviews" && (
          <div className="panel">
            <h3 style={{ marginBottom: 12 }}><Star size={18} style={{ display: "inline", marginRight: 6 }} />Submit a Review</h3>
            <form onSubmit={submitReview} className="form-grid" style={{ marginBottom: 24 }}>
              <div className="form-group">
                <label>Service Category</label>
                <select value={revForm.service_category} onChange={(e) => setRevForm({ ...revForm, service_category: e.target.value })}>
                  {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Rating (1–5 Stars)</label>
                <select value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <div className="form-group full">
                <label>Feedback Message</label>
                <textarea required rows={2} value={revForm.message} onChange={(e) => setRevForm({ ...revForm, message: e.target.value })} />
              </div>
              <div className="form-group full">
                <button className="btn btn-primary" type="submit">Submit Review</button>
              </div>
            </form>
            <h4>Your Submitted Reviews</h4>
            {reviews.map((r) => (
              <div key={r.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <strong>{r.service_category}</strong> ({r.rating}★) — <span className="badge badge-amber">{r.status}</span>
                <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>{r.message}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "support" && (
          <div className="panel">
            <h3 style={{ marginBottom: 12 }}><MessageSquareWarning size={18} style={{ display: "inline", marginRight: 6 }} />Register a Complaint</h3>
            <form onSubmit={submitComplaint} className="form-grid">
              <div className="form-group">
                <label>Ticket ID</label>
                <input required value={compForm.ticket_id} onChange={(e) => setCompForm({ ...compForm, ticket_id: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input required value={compForm.subject} onChange={(e) => setCompForm({ ...compForm, subject: e.target.value })} placeholder="Issue summary" />
              </div>
              <div className="form-group full">
                <label>Description</label>
                <textarea required rows={3} value={compForm.description} onChange={(e) => setCompForm({ ...compForm, description: e.target.value })} />
              </div>
              <div className="form-group full">
                <button className="btn btn-primary" type="submit">Submit Complaint</button>
              </div>
            </form>
          </div>
        )}

        {tab === "profile" && (
          <div className="panel" style={{ display: "grid", gap: 12 }}>
            <h3><MapPin size={18} style={{ display: "inline", marginRight: 6 }} />Saved Profile &amp; Notifications</h3>
            <div><strong>Name:</strong> {user.name}</div>
            <div><strong>Mobile:</strong> {user.phone}</div>
            <div><strong>Email:</strong> {user.email}</div>
            <div><strong>Primary Address:</strong> {user.address} (PIN: {user.pincode})</div>
            <div style={{ background: "var(--bg-page)", padding: 12, borderRadius: 10 }}>
              <Bell size={16} style={{ display: "inline", marginRight: 6 }} />
              <strong>Notifications:</strong> SMS, Email &amp; WhatsApp alerts enabled for booking updates.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
