import { useState, useEffect } from "react";
import { api } from "../api";

export function ClientDashboard({ user, services }) {
  const [bookings, setBookings] = useState([]);
  const [bulk, setBulk] = useState({
    service_category: services[0]?.name || "CCTV",
    pincode: user.pincode || "201301",
    address: user.address || "",
    problem_description: "Bulk corporate maintenance request",
  });
  const [notice, setNotice] = useState("");

  async function load() {
    const data = await api.getBookings({ source_role: "client" });
    setBookings(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleBulkCreate(e) {
    e.preventDefault();
    const res = await api.createBooking({
      customer_name: user.company_name || user.name,
      mobile: user.phone,
      pincode: bulk.pincode,
      address: bulk.address,
      service_category: bulk.service_category,
      service_required: "Corporate / Bulk Service",
      problem_description: bulk.problem_description,
      source_role: "client",
    });
    setNotice(`Bulk service ticket ${res.booking.ticket_id} created!`);
    load();
  }

  const totalSpend = bookings.reduce((acc, b) => acc + (b.amount || 0), 0);

  return (
    <div className="dash-shell">
      <div className="container">
        <div className="dash-header">
          <div>
            <span className="badge badge-teal">Corporate / B2B Client Portal</span>
            <h2 style={{ marginTop: 6 }}>{user.company_name || user.name}</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem" }}>
              Account Manager: {user.name} • {user.email} • {user.address}
            </p>
          </div>
        </div>

        {notice && <div className="panel" style={{ background: "var(--teal-soft)", borderColor: "var(--teal)" }}>{notice}</div>}

        <div className="kpi-grid">
          <div className="kpi-card"><div>Corporate Tickets</div><div className="kpi-val">{bookings.length}</div></div>
          <div className="kpi-card"><div>Active Sites</div><div className="kpi-val">3</div></div>
          <div className="kpi-card"><div>Total Billing</div><div className="kpi-val">₹{totalSpend}</div></div>
          <div className="kpi-card"><div>SLA Compliance</div><div className="kpi-val">98%</div></div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 14 }}>Create Corporate / Bulk Service Request</h3>
          <form onSubmit={handleBulkCreate} className="form-grid">
            <div className="form-group">
              <label>Service Category</label>
              <select value={bulk.service_category} onChange={(e) => setBulk({ ...bulk, service_category: e.target.value })}>
                {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Site PIN Code</label>
              <input required value={bulk.pincode} onChange={(e) => setBulk({ ...bulk, pincode: e.target.value })} />
            </div>
            <div className="form-group full">
              <label>Site Address</label>
              <input required value={bulk.address} onChange={(e) => setBulk({ ...bulk, address: e.target.value })} />
            </div>
            <div className="form-group full">
              <label>Scope / Bulk Requirement</label>
              <input value={bulk.problem_description} onChange={(e) => setBulk({ ...bulk, problem_description: e.target.value })} />
            </div>
            <div className="form-group full">
              <button className="btn btn-primary" type="submit">Raise B2B Service Ticket</button>
            </div>
          </form>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 14 }}>Order, Ticket &amp; Invoice History</h3>
          <table>
            <thead>
              <tr><th>Ticket ID</th><th>Service</th><th>Site PIN</th><th>Technician</th><th>Status</th><th>Invoice</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.ticket_id}>
                  <td><strong>{b.ticket_id}</strong></td>
                  <td>{b.service_category}</td>
                  <td>{b.pincode}</td>
                  <td>{b.provider_name || "Pending"}</td>
                  <td><span className="badge badge-teal">{b.status}</span></td>
                  <td>₹{b.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
