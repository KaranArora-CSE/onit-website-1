import { useState, useEffect } from "react";
import { api } from "../api";

export function ProviderDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [otpMap, setOtpMap] = useState({});
  const [notice, setNotice] = useState("");

  async function load() {
    const data = await api.getBookings({ provider_id: user.id });
    setJobs(data);
  }

  useEffect(() => {
    load();
  }, [user.id]);

  async function updateJob(ticketId, status, otp) {
    try {
      await api.updateBooking(ticketId, { status, otp });
      setNotice(`Job ${ticketId} updated to ${status}`);
      load();
    } catch (err) {
      setNotice(err.message);
    }
  }

  const earnings = jobs.filter((j) => j.status === "Completed").reduce((s, j) => s + (j.amount || 0), 0);

  return (
    <div className="dash-shell">
      <div className="container">
        <div className="dash-header">
          <div>
            <span className="badge badge-teal">Service Provider Portal</span>
            <h2 style={{ marginTop: 6 }}>{user.name}</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.88rem" }}>
              Skills: {user.skills} • Service PIN: {user.pincode} • KYC: {user.kyc_status}
            </p>
          </div>
          <span className="badge badge-green">Rating: {user.rating} ★</span>
        </div>

        {notice && <div className="panel" style={{ background: "var(--teal-soft)", borderColor: "var(--teal)" }}>{notice}</div>}

        <div className="kpi-grid">
          <div className="kpi-card"><div>Assigned Jobs</div><div className="kpi-val">{jobs.length}</div></div>
          <div className="kpi-card"><div>Completed Jobs</div><div className="kpi-val">{jobs.filter((j) => j.status === "Completed").length}</div></div>
          <div className="kpi-card"><div>Total Earnings</div><div className="kpi-val">₹{earnings}</div></div>
          <div className="kpi-card"><div>KYC Status</div><div className="kpi-val">{user.kyc_status}</div></div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: 14 }}>Assigned Jobs &amp; OTP-Based Completion</h3>
          <table>
            <thead>
              <tr><th>Ticket ID</th><th>Customer &amp; Address</th><th>Service</th><th>Status</th><th>Action / OTP</th></tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.ticket_id}>
                  <td><strong>{j.ticket_id}</strong></td>
                  <td>{j.customer_name} ({j.mobile})<br /><small style={{ color: "var(--text-muted)" }}>{j.address}</small></td>
                  <td>{j.service_category}<br /><small>{j.service_required}</small></td>
                  <td><span className="badge badge-teal">{j.status}</span></td>
                  <td>
                    {j.status === "Assigned" && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-primary btn-sm" onClick={() => updateJob(j.ticket_id, "In Progress")}>
                          Start Job
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => updateJob(j.ticket_id, "Pending")}>
                          Reject
                        </button>
                      </div>
                    )}
                    {j.status === "In Progress" && (
                      <div style={{ display: "flex", gap: 6 }}>
                        <input
                          placeholder={`OTP (${j.completion_otp} / 1234)`}
                          value={otpMap[j.ticket_id] || ""}
                          onChange={(e) => setOtpMap({ ...otpMap, [j.ticket_id]: e.target.value })}
                          style={{ width: 130, padding: "5px 8px", borderRadius: 6, border: "1px solid var(--border)" }}
                        />
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => updateJob(j.ticket_id, "Completed", otpMap[j.ticket_id] || "")}
                        >
                          Complete
                        </button>
                      </div>
                    )}
                    {j.status === "Completed" && <span className="badge badge-green">Earned ₹{j.amount}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
