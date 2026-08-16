import React, { useState, useEffect } from "react";
import { MessageSquare, Bell, Star, ShieldCheck, Heart, CheckCircle, AlertCircle } from "lucide-react";
import { INITIAL_PROPERTIES } from "./data/properties";
import PropertyGrid from "./components/PropertyGrid";
import PropertyDetail from "./components/PropertyDetail";
import BookingModal from "./components/BookingModal";
import AdminDashboard from "./components/AdminDashboard";
import brandLogo from "./assets/logo.jpg";

// Seed default booking data
const DEFAULT_BOOKINGS = [
  {
    id: "MH-2026-1049",
    propertyName: "The Olive Arches",
    propertyId: "olive-arches",
    guestName: "Chinedu Okafor",
    guestPhone: "+2348030001111",
    guestEmail: "chinedu@example.com",
    checkIn: "2026-08-18",
    checkOut: "2026-08-21",
    guests: 2,
    nights: 3,
    total: 567000,
    paymentMethod: "card",
    bankRef: "",
    status: "Confirmed",
    timestamp: "2026-08-10"
  },
  {
    id: "MH-2026-3829",
    propertyName: "Terracotta Haven",
    propertyId: "terracotta-haven",
    guestName: "Simi Adeleke",
    guestPhone: "+2348123334444",
    guestEmail: "simi@example.com",
    checkIn: "2026-08-24",
    checkOut: "2026-08-26",
    guests: 2,
    nights: 2,
    total: 258000,
    paymentMethod: "transfer",
    bankRef: "REF-PROV-9932-SIMI",
    status: "Pending Payment",
    timestamp: "2026-08-14"
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("explore"); // "explore" or "admin"
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // Route change listener to check for `/admin` or `/host` or hash route
  useEffect(() => {
    const handleRouteChange = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (
        path.endsWith("/admin") || 
        path.endsWith("/admin/") || 
        path.endsWith("/host") || 
        path.endsWith("/host/") || 
        hash.includes("admin") || 
        hash.includes("host")
      ) {
        setActiveTab("admin");
      }
    };

    handleRouteChange();
    window.addEventListener("popstate", handleRouteChange);
    window.addEventListener("hashchange", handleRouteChange);
    return () => {
      window.removeEventListener("popstate", handleRouteChange);
      window.removeEventListener("hashchange", handleRouteChange);
    };
  }, []);

  // Initialize and load from local storage
  useEffect(() => {
    const savedProperties = localStorage.getItem("matze_properties");
    const savedBookings = localStorage.getItem("matze_bookings");

    if (savedProperties) {
      const stored = JSON.parse(savedProperties);
      // Sync static fields from code's INITIAL_PROPERTIES to avoid stale local storage data,
      // while preserving dynamic block states.
      const synced = stored.map(storedProp => {
        const initialProp = INITIAL_PROPERTIES.find(p => p.id === storedProp.id);
        if (initialProp) {
          return {
            ...storedProp,
            name: initialProp.name,
            tagline: initialProp.tagline,
            location: initialProp.location,
            address: initialProp.address,
            bedrooms: initialProp.bedrooms,
            bathrooms: initialProp.bathrooms,
            price: initialProp.price,
            cautionFee: initialProp.cautionFee,
            cleaningFee: initialProp.cleaningFee,
            serviceFee: initialProp.serviceFee,
            amenities: initialProp.amenities,
            images: initialProp.images,
            video: initialProp.video,
            description: initialProp.description,
          };
        }
        return storedProp;
      });

      // Add any new properties from code, unless explicitly deleted
      const deletedIds = JSON.parse(localStorage.getItem("matze_deleted_properties") || "[]");
      INITIAL_PROPERTIES.forEach(initialProp => {
        if (!synced.some(p => p.id === initialProp.id) && !deletedIds.includes(initialProp.id)) {
          synced.push(initialProp);
        }
      });

      setProperties(synced);
      localStorage.setItem("matze_properties", JSON.stringify(synced));
    } else {
      setProperties(INITIAL_PROPERTIES);
      localStorage.setItem("matze_properties", JSON.stringify(INITIAL_PROPERTIES));
    }

    if (savedBookings) {
      setBookings(JSON.parse(savedBookings));
    } else {
      setBookings(DEFAULT_BOOKINGS);
      localStorage.setItem("matze_bookings", JSON.stringify(DEFAULT_BOOKINGS));
    }
  }, []);

  // Sync scroll class for transparent header
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPasswordInput === "admin" || adminPasswordInput === "matze123") {
      setIsAdminAuthenticated(true);
      setLoginError("");
      window.location.hash = "#/admin";
    } else {
      setLoginError("Invalid password. Please try again.");
    }
  };

  const handleCancelLogin = () => {
    setActiveTab("explore");
    window.location.hash = "";
    if (window.location.pathname !== "/") {
      window.history.pushState({}, "", "/");
    }
  };

  const handleUpdateProperties = (updated) => {
    setProperties(updated);
    localStorage.setItem("matze_properties", JSON.stringify(updated));
    const currentIds = updated.map(p => p.id);
    const deleted = INITIAL_PROPERTIES.filter(p => !currentIds.includes(p.id)).map(p => p.id);
    localStorage.setItem("matze_deleted_properties", JSON.stringify(deleted));
  };

  const handleUpdateBookings = (updated) => {
    setBookings(updated);
    localStorage.setItem("matze_bookings", JSON.stringify(updated));
  };

  const handleBookingSuccess = (newBooking) => {
    const updatedBookings = [newBooking, ...bookings];
    handleUpdateBookings(updatedBookings);

    // If card checkout is successful, block those dates immediately
    if (newBooking.status === "Confirmed") {
      const propToUpdate = properties.find(p => p.id === newBooking.propertyId);
      if (propToUpdate) {
        const datesToBlock = [];
        let start = new Date(newBooking.checkIn);
        const end = new Date(newBooking.checkOut);

        while (start < end) {
          datesToBlock.push(start.toISOString().split('T')[0]);
          start.setDate(start.getDate() + 1);
        }

        const mergedBlocked = [...new Set([...propToUpdate.blockedDates, ...datesToBlock])];
        const updatedProperties = properties.map(p => {
          if (p.id === propToUpdate.id) {
            return { ...p, blockedDates: mergedBlocked };
          }
          return p;
        });
        handleUpdateProperties(updatedProperties);
      }
      showToast(`Booking ${newBooking.id} secured! Connect on WhatsApp to coordinate check-in.`, "success");
    } else {
      showToast(`Booking request ${newBooking.id} sent! Awaiting bank transfer verification.`, "success");
    }

    setActiveBooking(null);
    setSelectedProperty(null);
  };

  return (
    <>
      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {toast.type === "success" ? (
                <CheckCircle size={18} color="var(--color-gold)" style={{ flexShrink: 0 }} />
              ) : (
                <AlertCircle size={18} color="var(--color-cream)" style={{ flexShrink: 0 }} />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: "20px", display: "flex", alignItems: "center", marginLeft: "10px" }}
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* Navigation Header */}
      <header className={isScrolled ? "scrolled" : ""}>
        <div className="nav-container container">
          <div className="brand-logo" onClick={() => setActiveTab("explore")} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", cursor: "pointer", gap: "0px", justifyContent: "center" }}>
            <img
              src={brandLogo}
              alt="Matze Haven Logo"
              style={{
                height: "40px",
                objectFit: "contain",
                mixBlendMode: "multiply",
                display: "block"
              }}
            />
            <span className="brand-tagline-sub" style={{ fontSize: "9px", letterSpacing: "0.1em", marginTop: "2px", alignSelf: "flex-start", color: "#222422" }}>Rent, Relax, Repeat</span>
          </div>

          <nav className="nav-links">
            <button
              onClick={() => setActiveTab("explore")}
              className={`nav-link-btn ${activeTab === "explore" ? "active" : ""}`}
            >
              Explore Stays
            </button>
          </nav>
        </div>
      </header>

      {/* Main Layout Area */}
      <main>
        {activeTab === "admin" && !isAdminAuthenticated ? (
          <div className="container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "calc(100vh - 200px)", padding: "40px 20px" }}>
            <div className="admin-panel led-strip-top" style={{ 
              maxWidth: "420px", 
              width: "100%", 
              padding: "48px 36px", 
              borderRadius: "16px", 
              textAlign: "center",
              backgroundColor: "var(--color-cream-dark)",
              border: "1px solid var(--color-sand)",
              boxShadow: "var(--shadow-soft)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center"
            }}>
              <div style={{ marginBottom: "24px" }}>
                <img
                  src={brandLogo}
                  alt="Matze Haven Logo"
                  style={{
                    height: "48px",
                    objectFit: "contain",
                    mixBlendMode: "multiply",
                    marginBottom: "8px"
                  }}
                />
              </div>

              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: "22px", color: "var(--color-olive)", marginBottom: "8px", fontWeight: "700" }}>Host Verification</h3>
              <p style={{ fontSize: "14px", color: "var(--color-text-charcoal)", marginBottom: "32px", lineHeight: "1.6" }}>Please enter the host password to access the administration portal.</p>
              
              <form onSubmit={handleAdminLogin} style={{ width: "100%" }}>
                <div className="form-group" style={{ marginBottom: "24px" }}>
                  <input 
                    type="password"
                    className="form-input"
                    placeholder="Enter Password"
                    style={{ 
                      textAlign: "center", 
                      fontSize: "16px", 
                      padding: "14px 16px",
                      borderRadius: "8px",
                      border: "1.5px solid var(--color-sand)",
                      backgroundColor: "var(--color-cream)",
                      color: "var(--color-text-charcoal)",
                      outline: "none",
                      width: "100%",
                      letterSpacing: "0.1em",
                      transition: "all 0.3s ease"
                    }}
                    value={adminPasswordInput}
                    onChange={e => setAdminPasswordInput(e.target.value)}
                    required
                  />
                  {loginError && (
                    <p style={{ color: "var(--color-brick)", fontSize: "13px", marginTop: "10px", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "4px" }}>
                      &bull; {loginError}
                    </p>
                  )}
                </div>
                
                <div style={{ display: "flex", gap: "16px", width: "100%" }}>
                  <button 
                    type="button" 
                    onClick={handleCancelLogin} 
                    className="btn-secondary" 
                    style={{ 
                      flex: 1, 
                      padding: "12px 20px", 
                      borderRadius: "8px", 
                      fontSize: "14px", 
                      fontWeight: "600",
                      borderColor: "var(--color-sand-dark)",
                      color: "var(--color-olive)",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary" 
                    style={{ 
                      flex: 1, 
                      padding: "12px 20px", 
                      borderRadius: "8px", 
                      fontSize: "14px", 
                      fontWeight: "600",
                      border: "none",
                      color: "white",
                      cursor: "pointer"
                    }}
                  >
                    Verify Access
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : activeTab === "explore" ? (
          <>
            {/* Hero Brand Section */}
            <section className="hero" style={{ position: "relative", overflow: "hidden", minHeight: "560px", display: "flex", alignItems: "center", padding: "80px 0 60px 0" }}>
              <video
                src="/video/hero.mp4"
                autoPlay
                muted
                loop
                playsInline
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: "translate(-50%, -50%)",
                  zIndex: 1
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(0, 0, 0, 0.4)",
                  zIndex: 2
                }}
              />
              <div className="container" style={{ position: "relative", zIndex: 3, textAlign: "center", color: "var(--color-text-light)" }}>
                <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "48px", fontWeight: "700", marginBottom: "16px", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>
                  LUXURY LIVING REDEFINED
                </h1>
                <p style={{ fontSize: "18px", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "32px", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>
                  Bespoke Stays & Custom Textures in Lagos
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "16px" }}>
                  <button onClick={() => {
                    const grid = document.querySelector(".browse-section");
                    if (grid) grid.scrollIntoView({ behavior: "smooth" });
                  }} className="btn-primary" style={{ border: "none" }}>
                    Explore Stays
                  </button>
                  <a
                    href="https://www.instagram.com/matze_haven_"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ color: "var(--color-text-light)", borderColor: "rgba(245, 243, 238, 0.6)" }}
                  >
                    Follow on Instagram
                  </a>
                </div>
              </div>
            </section>

            {/* Properties Listings Grid */}
            <div className="container" style={{ marginTop: "40px" }}>
              <PropertyGrid
                properties={properties}
                onSelectProperty={setSelectedProperty}
              />
            </div>
          </>
        ) : (
          /* Host Admin View */
          <AdminDashboard
            properties={properties}
            bookings={bookings}
            onUpdateProperties={handleUpdateProperties}
            onUpdateBookings={handleUpdateBookings}
          />
        )}
      </main>

      {/* Footer Area */}
      <footer style={{ backgroundColor: "var(--color-olive-dark)", color: "var(--color-text-light)", padding: "60px 0 30px 0", marginTop: "80px", borderTop: `1px solid var(--color-gold)` }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "40px", marginBottom: "40px" }}>
          <div>
            <h4 style={{ color: "var(--color-gold)", fontFamily: "var(--font-serif)", fontSize: "22px", marginBottom: "16px" }}>Matze Haven</h4>
            <p style={{ fontSize: "14px", color: "rgba(245, 243, 238, 0.7)", lineHeight: "1.7" }}>
              Lagos' premier boutique rental and shortlet agency. We curate spaces featuring beautiful textures, custom LED strip details, and high-end materials.
            </p>
          </div>

          <div>
            <h4 style={{ color: "var(--color-text-light)", fontSize: "16px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "16px" }}>Locations</h4>
            <p style={{ fontSize: "14px", color: "rgba(245, 243, 238, 0.7)" }}>
              Oniru Private Estate, Lagos<br />
              Water Corporation Road, Victoria Island, Lagos
            </p>
          </div>
        </div>
        <div className="container" style={{ borderTop: "1px solid rgba(232, 200, 138, 0.2)", paddingTop: "24px", textAlign: "center", fontSize: "13px", color: "rgba(245, 243, 238, 0.5)" }}>
          &copy; 2026 Matze Haven Ltd. All rights reserved.
        </div>
      </footer>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <PropertyDetail
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onBook={(details) => setActiveBooking(details)}
        />
      )}

      {/* Booking Modal Flow */}
      {activeBooking && (
        <BookingModal
          bookingDetails={activeBooking}
          onClose={() => setActiveBooking(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/2347066727346?text=Hi%20Matze%20Haven,%20I'm%20visiting%20your%20site%20and%20want%20to%20inquire%20about%20your%20luxury%20shortlets."
        target="_blank"
        rel="noreferrer"
        className="whatsapp-floater"
        aria-label="Need Help?"
      >
        <MessageSquare size={28} />
        <span className="whatsapp-tooltip">Need Help?</span>
      </a>
    </>
  );
}
