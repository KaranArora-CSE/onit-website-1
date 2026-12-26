const API_BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.message || "Request failed");
  }
  return data;
}

export const api = {
  getServices: () => request("/services"),
  createService: (body) => request("/services", { method: "POST", body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: "DELETE" }),

  searchPincode: (pincode) => request(`/pincode-search?pincode=${encodeURIComponent(pincode)}`),

  getBookings: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
    ).toString();
    return request(`/bookings${qs ? `?${qs}` : ""}`);
  },
  createBooking: (body) => request("/bookings", { method: "POST", body: JSON.stringify(body) }),
  updateBooking: (ticketId, body) =>
    request(`/bookings/${encodeURIComponent(ticketId)}`, { method: "PATCH", body: JSON.stringify(body) }),

  getReviews: (approvedOnly = false) => request(`/reviews?approved_only=${approvedOnly}`),
  createReview: (body) => request("/reviews", { method: "POST", body: JSON.stringify(body) }),
  updateReviewStatus: (id, status) =>
    request(`/reviews/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),

  getVlogs: () => request("/vlogs"),
  createVlog: (body) => request("/vlogs", { method: "POST", body: JSON.stringify(body) }),
  deleteVlog: (id) => request(`/vlogs/${id}`, { method: "DELETE" }),

  getComplaints: () => request("/complaints"),
  createComplaint: (body) => request("/complaints", { method: "POST", body: JSON.stringify(body) }),

  login: (role, identifier) =>
    request("/login", { method: "POST", body: JSON.stringify({ role, identifier }) }),
  getUsers: (role) => request(`/users${role ? `?role=${role}` : ""}`),
  getAdminStats: () => request("/admin/stats"),

  chat: (message) => request("/chatbot", { method: "POST", body: JSON.stringify({ message }) }),
};
