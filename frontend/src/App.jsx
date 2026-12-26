import { useState, useEffect } from "react";
import { api } from "./api";
import { Navbar } from "./components/Navbar";
import { HeroQRSection } from "./components/HeroQRSection";
import { ServicesSection } from "./components/ServicesSection";
import { ReviewsSection } from "./components/ReviewsSection";
import { VlogsSection } from "./components/VlogsSection";
import { AboutFooter } from "./components/AboutFooter";
import { BookingModal } from "./components/BookingModal";
import { LoginModal } from "./components/LoginModal";
import { ChatbotWidget } from "./components/ChatbotWidget";
import { CustomerDashboard } from "./dashboards/CustomerDashboard";
import { ClientDashboard } from "./dashboards/ClientDashboard";
import { OemDashboard } from "./dashboards/OemDashboard";
import { ProviderDashboard } from "./dashboards/ProviderDashboard";
import { AdminDashboard } from "./dashboards/AdminDashboard";

export default function App() {
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [vlogs, setVlogs] = useState([]);

  const [user, setUser] = useState(null);
  const [view, setView] = useState("home"); // 'home' | 'dashboard'
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingCategory, setBookingCategory] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);

  async function loadPublicData() {
    try {
      const [s, r, v] = await Promise.all([
        api.getServices(),
        api.getReviews(true),
        api.getVlogs(),
      ]);
      setServices(s);
      setReviews(r);
      setVlogs(v);
    } catch (err) {
      console.error("Failed to load initial data:", err);
    }
  }

  useEffect(() => {
    loadPublicData();
  }, []);

  function openBookingFor(categoryName = "") {
    setBookingCategory(categoryName || services[0]?.name || "Electrician");
    setBookingOpen(true);
  }

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    setView("dashboard");
  }

  function handleLogout() {
    setUser(null);
    setView("home");
  }

  function renderDashboard() {
    if (!user) return null;
    switch (user.role) {
      case "customer":
        return <CustomerDashboard user={user} services={services} onBookCategory={openBookingFor} />;
      case "client":
        return <ClientDashboard user={user} services={services} />;
      case "oem":
        return <OemDashboard user={user} services={services} />;
      case "provider":
        return <ProviderDashboard user={user} />;
      case "admin":
        return <AdminDashboard onRefreshPublic={loadPublicData} />;
      default:
        return null;
    }
  }

  return (
    <>
      <Navbar
        user={user}
        onOpenLogin={() => setLoginOpen(true)}
        onOpenQRBooking={() => openBookingFor()}
        onLogout={handleLogout}
        onGoHome={() => setView("home")}
        onGoDashboard={() => setView("dashboard")}
      />

      {view === "dashboard" && user ? (
        renderDashboard()
      ) : (
        <main>
          <HeroQRSection
            onQuickBook={() => openBookingFor()}
            onBookCategory={(cat) => openBookingFor(cat)}
          />
          <ServicesSection
            services={services}
            onSelectService={(svc) => openBookingFor(svc.name)}
          />
          <ReviewsSection reviews={reviews} />
          <VlogsSection vlogs={vlogs} />
          <AboutFooter onOpenLogin={() => setLoginOpen(true)} />
        </main>
      )}

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        services={services}
        initialCategory={bookingCategory}
        user={user}
      />

      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      <ChatbotWidget onOpenBooking={() => openBookingFor()} />
    </>
  );
}
