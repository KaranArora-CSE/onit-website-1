import {
  Zap,
  Droplets,
  Hammer,
  Filter,
  UtensilsCrossed,
  Wind,
  Cctv,
  Lock,
  Truck,
  ArrowRight,
} from "lucide-react";

const ICON_MAP = {
  Electrician: Zap,
  Plumber: Droplets,
  Carpenter: Hammer,
  "RO Services": Filter,
  "Kitchen Appliances": UtensilsCrossed,
  "AC Services": Wind,
  CCTV: Cctv,
  "Digital Lock": Lock,
  "Pick & Drop": Truck,
};

export function ServicesSection({ services, onSelectService }) {
  return (
    <section id="services" className="section">
      <div className="container">
        <div className="section-head">
          <span className="badge badge-teal">9 Core Categories</span>
          <h2>All ONIT Services</h2>
          <p>
            Click any service category below to open the smart booking form and get an instant Ticket ID.
          </p>
        </div>

        <div className="services-grid">
          {services.map((svc) => {
            const Icon = ICON_MAP[svc.name] || Zap;
            return (
              <div
                key={svc.id}
                className="service-card"
                onClick={() => onSelectService(svc)}
              >
                <div>
                  <div className="service-icon">
                    <Icon size={24} />
                  </div>
                  <h3>{svc.name}</h3>
                  <p>{svc.description}</p>
                </div>

                <div className="service-meta">
                  <span style={{ color: "var(--teal)" }}>Starts ₹{svc.base_price}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--text-main)" }}>
                    Book <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
