import { useState, useEffect } from "react";
import { api } from "../api";

export function OemDashboard({ user, services }) {
  const [bookings, setBookings] = useState([]);
  const [ticket, setTicket] = useState({
    customer_name: "End Customer",
    mobile: "9810011223",
    pincode: "201014",
    address: "Indirapuram, Ghaziabad",
    service_category: "RO Services",
    appliance_details: "PureFlow Neo 12L",
    warranty_type: "Warranty",
  });
  const [notice, setNotice] = useState("");

  async function load() {
    const data = await api.getBookings({ source_role: "oem" });
    setBookings(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreateCall(e) {
    e.preventDefault();
    const res = await api.createBooking({
      ...ticket,
      service_required: `${ticket.warranty_type} Installation / Service`,
      brand_name: user.company_name || "PureFlow",
      source_role: "oem",
    });
    setNotice(`OEM Ticket ${res.booking.ticket_id} generated and assigned!`);
    load();
  }

  return (
    <div className="dash-shell">
      <div className="container">
        <div className="dash-header">
          <div>
            <span className="badge badge-teal">OEMs &amp; Manufacturers Portal</span>
            <h2 style={{ marginTop: 6 }}>{user.company_name || user.name}</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem" }}>
              Brand Partner: {user.name} • {user.email}
            </p>
          </div>
        </div>

        {notice && <div className="panel" style={{ background: "var(--teal-soft)", borderColor: "var(--teal)" }}>{notice}</div>}

        <div className="kpi-grid">
          <div className="kpi-card"><div>OEM Tickets</div><div className="kpi-val">{bookings.length}</div></div>
          <div className="kpi-card"><div>Warranty Calls</div><div className="kpi-val">{bookings.filter((b) => b.warranty_type === "Warranty").length}</div></div>
          <div className="kpi-card"><div>Avg TAT</div><div className="kpi-val">4.2 hrs</div></div>
          <div className="kpi-card"><div>PIN Coverage</div><div className="kpi-val">3 Cities</div></div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 14 }}>Generate Installation / Warranty Service Call</h3>
          <form onSubmit={handleCreateCall} className="form-grid">
            <div className="form-group">
              <label>End Customer Name</label>
              <input required value={ticket.customer_name} onChange={(e) => setTicket({ ...ticket, customer_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Customer Mobile</label>
              <input required value={ticket.mobile} onChange={(e) => setTicket({ ...ticket, mobile: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Product Category</label>
              <select value={ticket.service_category} onChange={(e) => setTicket({ ...ticket, service_category: e.target.value })}>
                {services.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Call Type</label>
              <select value={ticket.warranty_type} onChange={(e) => setTicket({ ...ticket, warranty_type: e.target.value })}>
                <option value="Warranty">Warranty</option>
                <option value="Non-Warranty">Non-Warranty</option>
              </select>
            </div>
            <div className="form-group">
              <label>Product Model</label>
              <input value={ticket.appliance_details} onChange={(e) => setTicket({ ...ticket, appliance_details: e.target.value })} />
            </div>
            <div className="form-group">
              <label>PIN Code</label>
              <input required value={ticket.pincode} onChange={(e) => setTicket({ ...ticket, pincode: e.target.value })} />
            </div>
            <div className="form-group full">
              <label>Installation Address</label>
              <input required value={ticket.address} onChange={(e) => setTicket({ ...ticket, address: e.target.value })} />
            </div>
            <div className="form-group full">
              <button className="btn btn-primary" type="submit">Generate OEM Ticket</button>
            </div>
          </form>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 14 }}>MIS Ticket Allocation &amp; TAT Tracking</h3>
          <table>
            <thead>
              <tr><th>Ticket ID</th><th>Customer</th><th>Product</th><th>Call Type</th><th>Technician</th><th>Status</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.ticket_id}>
                  <td><strong>{b.ticket_id}</strong></td>
                  <td>{b.customer_name} ({b.pincode})</td>
                  <td>{b.appliance_details || b.service_category}</td>
                  <td><span className="badge badge-blue">{b.warranty_type}</span></td>
                  <td>{b.provider_name || "Pending"}</td>
                  <td><span className="badge badge-teal">{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
