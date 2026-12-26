import { useState } from "react";
import { Menu, X, QrCode, LogIn, LogOut, LayoutDashboard } from "lucide-react";
import { OnitLogo } from "./Logo";

export function Navbar({ user, onOpenLogin, onOpenQRBooking, onLogout, onGoHome, onGoDashboard }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#home" onClick={onGoHome} style={{ display: "flex", alignItems: "center" }}>
          <OnitLogo darkText={true} size={38} />
        </a>

        <nav className="nav-links">
          <a href="#home" onClick={onGoHome}>Home</a>
          <a href="#services" onClick={onGoHome}>Our Services</a>
          <a href="#about" onClick={onGoHome}>About Us</a>
          <a href="#reviews" onClick={onGoHome}>Customer Reviews</a>
          <a href="#vlogs" onClick={onGoHome}>ONIT Vlogs</a>
          <a href="#contact" onClick={onGoHome}>Contact Us</a>
        </nav>

        <div className="nav-actions">
          <button className="btn btn-outline btn-sm" onClick={onOpenQRBooking}>
            <QrCode size={16} />
            <span>Scan QR to Book</span>
          </button>

          {user ? (
            <>
              <button className="btn btn-primary btn-sm" onClick={onGoDashboard}>
                <LayoutDashboard size={16} />
                <span>{user.role.toUpperCase()} Panel</span>
              </button>
              <button className="btn btn-dark btn-sm" onClick={onLogout} title="Logout">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={onOpenLogin}>
              <LogIn size={16} />
              <span>Login / Register</span>
            </button>
          )}

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          style={{
            background: "#ffffff",
            borderTop: "1px solid var(--border)",
            padding: "14px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <a href="#home" onClick={() => { setMobileOpen(false); onGoHome(); }}>Home</a>
          <a href="#services" onClick={() => { setMobileOpen(false); onGoHome(); }}>Our Services</a>
          <a href="#about" onClick={() => { setMobileOpen(false); onGoHome(); }}>About Us</a>
          <a href="#reviews" onClick={() => { setMobileOpen(false); onGoHome(); }}>Customer Reviews</a>
          <a href="#vlogs" onClick={() => { setMobileOpen(false); onGoHome(); }}>ONIT Vlogs</a>
          <a href="#contact" onClick={() => { setMobileOpen(false); onGoHome(); }}>Contact Us</a>
        </div>
      )}
    </header>
  );
}
