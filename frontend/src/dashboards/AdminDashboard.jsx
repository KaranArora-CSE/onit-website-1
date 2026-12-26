import { useState, useEffect } from "react";
import { api } from "../api";

export function AdminDashboard({ onRefreshPublic }) {
  const [tab, setTab] = useState("bookings");
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [services, setServices] = useState([]);
  const [vlogs, setVlogs] = useState([]);
  const [providers, setProviders] = useState([]);
  const [newVlog, setNewVlog] = useState({ title: "", description: "", category: "Service Tips", youtube_url: "" });
  const [newSvc, setNewSvc] = useState({ name: "", description: "", base_price: 399, sub_services: "Standard Checkup,Repair" });

  async function loadAll() {
    const [st, bk, rv, sv, vl, pr] = await Promise.all([
      api.getAdminStats(),
      api.getBookings(),
      api.getReviews(false),
      api.getServices(),
      api.getVlogs(),
      api.getUsers("provider"),
    ]);
    setStats(st);
    setBookings(bk);
    setReviews(rv);
    setServices(sv);
    setVlogs(vl);
    setProviders(pr);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function assignProvider(ticketId, providerId) {
    const tech = providers.find((p) => p.id === Number(providerId));
    if (!tech) return;
    await api.updateBooking(ticketId, { provider_id: tech.id, provider_name: tech.name, status: "Assigned" });
    loadAll();
  }

  async function handleReview(id, status) {
    await api.updateReviewStatus(id, status);
    await loadAll();
    onRefreshPublic();
  }

  async function addVlog(e) {
    e.preventDefault();
    await api.createVlog(newVlog);
    setNewVlog({ title: "", description: "", category: "Service Tips", youtube_url: "" });
    await loadAll();
    onRefreshPublic();
  }

  async function addService(e) {
    e.preventDefault();
    await api.createService(newSvc);
    setNewSvc({ name: "", description: "", base_price: 399, sub_services: "Standard Checkup,Repair" });
    await loadAll();
    onRefreshPublic();
  }

  return (
    <div className="dash-shell">
      <div className="container">
        <div className="dash-header">
          <div>
            <span className="badge badge-teal">Central Control</span>
            <h2 style={{ marginTop: 6 }}>ONIT Super Admin Dashboard</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem" }}>
              Manage bookings, technicians, services, customer reviews, and ONIT Vlogs
            </p>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card"><div>Total Bookings</div><div className="kpi-val">{stats.total_bookings ?? 0}</div></div>
          <div className="kpi-card"><div>Active Jobs</div><div className="kpi-val">{stats.active_jobs ?? 0}</div></div>
          <div className="kpi-card"><div>Total Revenue</div><div className="kpi-val">₹{stats.revenue ?? 0}</div></div>
          <div className="kpi-card"><div>Pending Reviews</div><div className="kpi-val">{stats.pending_reviews ?? 0}</div></div>
          <div className="kpi-card"><div>Technicians</div><div className="kpi-val">{stats.providers ?? 0}</div></div>
        </div>

        <div className="dash-tabs">
          {[
            ["bookings", "All Bookings & Dispatch"],
            ["reviews", "Review Approval"],
            ["services", "Services CMS"],
            ["vlogs", "Vlogs CMS"],
            ["providers", "Technicians"],
          ].map(([id, label]) => (
            <button key={id} className={`dash-tab ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === "bookings" && (
          <div className="panel">
            <h3 style={{ marginBottom: 14 }}>All Platform Bookings</h3>
            <table>
              <thead>
                <tr><th>Ticket ID</th><th>Customer</th><th>Category</th><th>PIN</th><th>Status</th><th>Assign Technician</th></tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.ticket_id}>
                    <td><strong>{b.ticket_id}</strong></td>
                    <td>{b.customer_name}<br /><small>{b.source_role.toUpperCase()}</small></td>
                    <td>{b.service_category}</td>
                    <td>{b.pincode}</td>
                    <td><span className="badge badge-teal">{b.status}</span></td>
                    <td>
                      <select
                        value={b.provider_id || ""}
                        onChange={(e) => assignProvider(b.ticket_id, e.target.value)}
                        style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid var(--border)" }}
                      >
                        <option value="">Select Technician</option>
                        {providers.map((p) => (
                          <option key={p.id} value={p.id}>{p.name} ({p.pincode})</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "reviews" && (
          <div className="panel">
            <h3 style={{ marginBottom: 14 }}>Customer Reviews Moderation</h3>
            <table>
              <thead>
                <tr><th>Customer</th><th>Category</th><th>Rating</th><th>Message</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td>{r.customer_name}</td>
                    <td>{r.service_category}</td>
                    <td>{r.rating} ★</td>
                    <td>{r.message}</td>
                    <td><span className={`badge ${r.status === "Approved" ? "badge-green" : r.status === "Rejected" ? "badge-red" : "badge-amber"}`}>{r.status}</span></td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-primary btn-sm" onClick={() => handleReview(r.id, "Approved")}>Approve</button>
                      <button className="btn btn-outline btn-sm" onClick={() => handleReview(r.id, "Rejected")}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "services" && (
          <div className="panel">
            <h3 style={{ marginBottom: 12 }}>Add New Service Category</h3>
            <form onSubmit={addService} className="form-grid" style={{ marginBottom: 20 }}>
              <div className="form-group">
                <label>Service Name</label>
                <input required value={newSvc.name} onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Base Price (₹)</label>
                <input type="number" required value={newSvc.base_price} onChange={(e) => setNewSvc({ ...newSvc, base_price: Number(e.target.value) })} />
              </div>
              <div className="form-group full">
                <label>Description</label>
                <input required value={newSvc.description} onChange={(e) => setNewSvc({ ...newSvc, description: e.target.value })} />
              </div>
              <div className="form-group full">
                <button className="btn btn-primary" type="submit">Add Service</button>
              </div>
            </form>
            {services.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <span><strong>{s.name}</strong> — ₹{s.base_price}</span>
                <button className="btn btn-outline btn-sm" onClick={async () => { await api.deleteService(s.id); await loadAll(); onRefreshPublic(); }}>Delete</button>
              </div>
            ))}
          </div>
        )}

        {tab === "vlogs" && (
          <div className="panel">
            <h3 style={{ marginBottom: 12 }}>Publish ONIT Vlog</h3>
            <form onSubmit={addVlog} className="form-grid" style={{ marginBottom: 20 }}>
              <div className="form-group">
                <label>Video Title</label>
                <input required value={newVlog.title} onChange={(e) => setNewVlog({ ...newVlog, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input required value={newVlog.category} onChange={(e) => setNewVlog({ ...newVlog, category: e.target.value })} />
              </div>
              <div className="form-group full">
                <label>YouTube URL</label>
                <input required value={newVlog.youtube_url} onChange={(e) => setNewVlog({ ...newVlog, youtube_url: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." />
              </div>
              <div className="form-group full">
                <label>Description</label>
                <input required value={newVlog.description} onChange={(e) => setNewVlog({ ...newVlog, description: e.target.value })} />
              </div>
              <div className="form-group full">
                <button className="btn btn-primary" type="submit">Publish Video</button>
              </div>
            </form>
            {vlogs.map((v) => (
              <div key={v.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                <span><strong>{v.title}</strong> ({v.category})</span>
                <button className="btn btn-outline btn-sm" onClick={async () => { await api.deleteVlog(v.id); await loadAll(); onRefreshPublic(); }}>Delete</button>
              </div>
            ))}
          </div>
        )}

        {tab === "providers" && (
          <div className="panel">
            <h3 style={{ marginBottom: 14 }}>Registered Service Providers</h3>
            <table>
              <thead><tr><th>Name</th><th>PIN Code</th><th>Skills</th><th>Rating</th><th>Status</th></tr></thead>
              <tbody>
                {providers.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.pincode}</td>
                    <td>{p.skills}</td>
                    <td>{p.rating} ★</td>
                    <td><span className="badge badge-green">{p.availability}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
