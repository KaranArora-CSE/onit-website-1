import { Star } from "lucide-react";

export function ReviewsSection({ reviews }) {
  return (
    <section id="reviews" className="section section-alt">
      <div className="container">
        <div className="section-head">
          <span className="badge badge-teal">Verified Feedback</span>
          <h2>Customer Ratings &amp; Reviews</h2>
          <p>
            Only genuine, admin-approved reviews from completed ONIT bookings are published here.
          </p>
        </div>

        <div className="cards-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="review-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span className="badge badge-teal">{rev.service_category}</span>
                <div style={{ display: "flex", gap: 2 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      fill={i < rev.rating ? "#f59e0b" : "none"}
                      color={i < rev.rating ? "#f59e0b" : "#cbd5e1"}
                    />
                  ))}
                </div>
              </div>

              <p style={{ fontSize: "0.94rem", color: "var(--text-main)", marginBottom: 14 }}>
                &ldquo;{rev.message}&rdquo;
              </p>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <strong>{rev.customer_name}</strong>
                <span>{rev.review_date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
