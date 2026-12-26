import { useState, useEffect } from "react";
import { X, CheckCircle2, ShieldCheck, Upload } from "lucide-react";
import { api } from "../api";

export function BookingModal({ isOpen, onClose, services, initialCategory, user, onBooked }) {
  const [form, setForm] = useState({
    customer_name: user?.name || "",
    mobile: user?.phone || "",
    pincode: user?.pincode || "201014",
    address: user?.address || "",
    service_category: initialCategory || services[0]?.name || "Electrician",
    service_required: "",
    appliance_details: "",
    brand_name: "",
    problem_description: "",
    preferred_datetime: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [imageName, setImageName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState("");

  const activeService = services.find((s) => s.name === form.service_category) || services[0];
  const subServices = activeService ? activeService.sub_services.split(",") : [];

  useEffect(() => {
    if (initialCategory) {
      const matched = services.find((s) => s.name === initialCategory);
      setForm((prev) => ({
        ...prev,
        service_category: initialCategory,
        service_required: matched ? matched.sub_services.split(",")[0] : "",
      }));
    }
  }, [initialCategory, services]);

  if (!isOpen) return null;

  function handleSendOtp() {
    if (!form.mobile || form.mobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number first.");
      return;
    }
    setError("");
    setOtpSent(true);
  }

  function handleVerifyOtp() {
    if (otpInput.trim() === "1234" || otpInput.trim().length === 4) {
      setOtpVerified(true);
      setError("");
    } else {
      setError("Enter 4-digit demo OTP: 1234");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!otpVerified) {
      setError("Please verify your mobile number with OTP (demo code: 1234) before booking.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...form,
        service_required: form.service_required || subServices[0] || form.service_category,
        source_role: user?.role || "customer",
      };
      const res = await api.createBooking(payload);
      setConfirmation(res.booking);
      if (onBooked) onBooked(res.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 800 }}>
              {confirmation ? "Booking Confirmed!" : "Book ONIT Service"}
            </h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              {confirmation ? "Your ticket has been registered in the database." : "Dynamic service booking with instant technician assignment"}
            </p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        {confirmation ? (
          <div style={{ textAlign: "center", padding: "12px 0" }}>
            <CheckCircle2 size={54} color="#0d9488" style={{ margin: "0 auto 12px" }} />
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>Unique Booking / Ticket ID</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--teal)", margin: "4px 0 14px" }}>
              {confirmation.ticket_id}
            </div>
            <div style={{ background: "var(--bg-page)", borderRadius: 12, padding: 16, textAlign: "left", fontSize: "0.9rem", display: "grid", gap: 6 }}>
              <div><strong>Service:</strong> {confirmation.service_category} — {confirmation.service_required}</div>
              <div><strong>Assigned Technician:</strong> {confirmation.provider_name || "Pending Assignment"}</div>
              <div><strong>Status:</strong> <span className="badge badge-teal">{confirmation.status}</span></div>
              <div><strong>Estimated Visit Fee:</strong> ₹{confirmation.amount}</div>
              <div><strong>Completion OTP (Share after job):</strong> <code>{confirmation.completion_otp}</code></div>
            </div>
            <button className="btn btn-primary" style={{ marginTop: 18, width: "100%" }} onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>

              <div className="form-group">
                <label>Mobile Number (OTP Verification) *</label>
                <div style={{ display: "flex", gap: 6 }}>
                  <input
                    required
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="10-digit mobile"
                    style={{ flex: 1 }}
                  />
                  {!otpVerified && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={handleSendOtp}>
                      {otpSent ? "Resend" : "Send OTP"}
                    </button>
                  )}
                </div>
                {otpSent && !otpVerified && (
                  <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                    <input
                      placeholder="Demo OTP: 1234"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleVerifyOtp}>
                      Verify
                    </button>
                  </div>
                )}
                {otpVerified && (
                  <span style={{ fontSize: "0.78rem", color: "#15803d", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                    <ShieldCheck size={14} /> Mobile Verified
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>PIN Code *</label>
                <input
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="e.g. 201014"
                />
              </div>

              <div className="form-group">
                <label>Preferred Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={form.preferred_datetime}
                  onChange={(e) => setForm({ ...form, preferred_datetime: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <label>Complete Address *</label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="House/Flat No., Street, Landmark"
                />
              </div>

              <div className="form-group">
                <label>Service Category *</label>
                <select
                  value={form.service_category}
                  onChange={(e) => {
                    const cat = e.target.value;
                    const svc = services.find((s) => s.name === cat);
                    setForm({
                      ...form,
                      service_category: cat,
                      service_required: svc ? svc.sub_services.split(",")[0] : "",
                    });
                  }}
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Service Required *</label>
                <select
                  value={form.service_required || subServices[0] || ""}
                  onChange={(e) => setForm({ ...form, service_required: e.target.value })}
                >
                  {subServices.map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              {activeService?.requires_appliance === 1 && (
                <>
                  <div className="form-group">
                    <label>Product / Appliance Details</label>
                    <input
                      value={form.appliance_details}
                      onChange={(e) => setForm({ ...form, appliance_details: e.target.value })}
                      placeholder="e.g. Split AC 1.5 Ton / RO 12L"
                    />
                  </div>
                  <div className="form-group">
                    <label>Brand Name</label>
                    <input
                      value={form.brand_name}
                      onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
                      placeholder="e.g. LG, Kent, Voltas"
                    />
                  </div>
                </>
              )}

              <div className="form-group full">
                <label>Problem Description</label>
                <textarea
                  rows={2}
                  value={form.problem_description}
                  onChange={(e) => setForm({ ...form, problem_description: e.target.value })}
                  placeholder="Briefly describe the issue..."
                />
              </div>

              <div className="form-group full">
                <label>Image Upload (Optional)</label>
                <label
                  style={{
                    border: "1px dashed var(--border)",
                    borderRadius: 10,
                    padding: "10px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                  }}
                >
                  <Upload size={16} />
                  <span>{imageName || "Upload photo of appliance/issue (optional)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => setImageName(e.target.files?.[0]?.name || "")}
                  />
                </label>
              </div>
            </div>

            {error && <p style={{ color: "#b91c1c", fontSize: "0.86rem", marginTop: 10 }}>{error}</p>}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: 16 }}
              disabled={submitting}
            >
              {submitting ? "Generating Ticket..." : "Book Service"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
