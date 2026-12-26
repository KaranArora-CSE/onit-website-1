import { useState } from "react";
import { Play, Share2, X } from "lucide-react";

export function VlogsSection({ vlogs }) {
  const [category, setCategory] = useState("All");
  const [activeVlog, setActiveVlog] = useState(null);

  const categories = ["All", ...Array.from(new Set(vlogs.map((v) => v.category)))];
  const filtered = category === "All" ? vlogs : vlogs.filter((v) => v.category === category);

  function handleShare(vlog) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(vlog.youtube_url);
      alert(`Copied video link for "${vlog.title}"`);
    }
  }

  return (
    <section id="vlogs" className="section">
      <div className="container">
        <div className="section-head">
          <span className="badge badge-teal">Media &amp; Tips</span>
          <h2>ONIT Vlogs</h2>
          <p>Service tips, technician stories, and customer awareness videos from the ONIT team.</p>

          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`dash-tab ${category === cat ? "active" : ""}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="cards-3">
          {filtered.map((v) => (
            <div key={v.id} className="vlog-card">
              <div className="vlog-thumb" style={{ cursor: "pointer" }} onClick={() => setActiveVlog(v)}>
                <img src={v.thumbnail_url} alt={v.title} />
                <div className="vlog-play">
                  <div style={{ background: "rgba(13,148,136,0.92)", borderRadius: "999px", padding: 14 }}>
                    <Play size={24} fill="#ffffff" />
                  </div>
                </div>
              </div>
              <div className="vlog-body">
                <span className="badge badge-teal" style={{ marginBottom: 8 }}>{v.category}</span>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 6 }}>{v.title}</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: 14 }}>{v.description}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setActiveVlog(v)}>
                    Watch Video
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => handleShare(v)}>
                    <Share2 size={14} /> Share
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeVlog && (
        <div className="modal-backdrop" onClick={() => setActiveVlog(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontWeight: 700 }}>{activeVlog.title}</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setActiveVlog(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ aspectRatio: "16/9", background: "#000", borderRadius: 12, overflow: "hidden" }}>
              <iframe
                width="100%"
                height="100%"
                src={activeVlog.youtube_url}
                title={activeVlog.title}
                frameBorder="0"
                allowFullScreen
              />
            </div>
            <p style={{ marginTop: 12, fontSize: "0.9rem", color: "var(--text-muted)" }}>
              {activeVlog.description}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
