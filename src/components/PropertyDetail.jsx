import React, { useState, useEffect } from "react";
import { X, Wifi, ShieldAlert, Award, Star, Compass, User, Calendar as CalendarIcon, MessageCircle, MapPin } from "lucide-react";

export default function PropertyDetail({ property, onClose, onBook }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [nights, setNights] = useState(0);
  const [total, setTotal] = useState(0);
  
  // Custom mini-calendar states
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 15)); // Set initial view to Aug 2026

  useEffect(() => {
    if (checkIn && checkOut) {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      const timeDiff = d2.getTime() - d1.getTime();
      const calculatedNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (calculatedNights > 0) {
        setNights(calculatedNights);
        const subtotal = calculatedNights * property.price;
        setTotal(subtotal + property.cleaningFee + property.serviceFee + (property.cautionFee || 0));
      } else {
        setNights(0);
        setTotal(0);
      }
    } else {
      setNights(0);
      setTotal(0);
    }
  }, [checkIn, checkOut, property]);

  // List of all amenities with matching icon helper
  const renderAmenityIcon = (name) => {
    switch (name) {
      case "generator": return <Award size={18} />;
      case "pool": return <Compass size={18} />;
      case "wifi": return <Wifi size={18} />;
      default: return <User size={18} />;
    }
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const handleDateClick = (dayStr) => {
    const today = new Date(2026, 7, 15).toISOString().split('T')[0];
    
    // Prevent booking past dates
    if (dayStr < today) {
      alert("Cannot select past dates.");
      return;
    }

    if (property.blockedDates.includes(dayStr)) {
      alert("This date is already booked. Please choose an available date.");
      return;
    }

    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(dayStr);
      setCheckOut("");
    } else {
      // We have a checkIn, but no checkOut
      if (dayStr < checkIn) {
        setCheckIn(dayStr);
      } else {
        // Verify if any blocked date lies between checkIn and selected dayStr
        let hasBlockedDateBetween = false;
        let start = new Date(checkIn);
        let end = new Date(dayStr);
        
        while (start < end) {
          start.setDate(start.getDate() + 1);
          const dateCheckStr = start.toISOString().split('T')[0];
          if (property.blockedDates.includes(dateCheckStr)) {
            hasBlockedDateBetween = true;
            break;
          }
        }

        if (hasBlockedDateBetween) {
          alert("Selected range contains unavailable dates. Please try another range.");
          setCheckIn(dayStr);
          setCheckOut("");
        } else {
          setCheckOut(dayStr);
        }
      }
    }
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const monthName = currentDate.toLocaleString('default', { month: 'long' });

    const calendarCells = [];
    
    // Empty cells for alignment
    for (let i = 0; i < firstDay; i++) {
      calendarCells.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    const todayStr = new Date(2026, 7, 15).toISOString().split('T')[0];

    // Populating days
    for (let day = 1; day <= daysInMonth; day++) {
      const monthOffset = month + 1;
      const formattedMonth = monthOffset < 10 ? `0${monthOffset}` : monthOffset;
      const formattedDay = day < 10 ? `0${day}` : day;
      const dayStr = `${year}-${formattedMonth}-${formattedDay}`;

      const isBlocked = property.blockedDates.includes(dayStr) || dayStr < todayStr;
      const isSelectedCheckIn = checkIn === dayStr;
      const isSelectedCheckOut = checkOut === dayStr;
      const isInRange = checkIn && checkOut && dayStr > checkIn && dayStr < checkOut;

      let cellStyle = "calendar-day available";
      if (isBlocked) cellStyle = "calendar-day blocked";
      else if (isSelectedCheckIn || isSelectedCheckOut) cellStyle = "calendar-day selected";
      else if (isInRange) cellStyle = "calendar-day selected-range";

      // Style selected-range inline style override
      const inlineStyle = isInRange ? { backgroundColor: "rgba(74, 79, 56, 0.15)", borderRadius: "0" } : {};

      calendarCells.push(
        <div 
          key={`day-${day}`}
          className={cellStyle}
          style={inlineStyle}
          onClick={() => !isBlocked && handleDateClick(dayStr)}
        >
          {day}
        </div>
      );
    }

    return (
      <div className="calendar-datepicker">
        <div className="calendar-header">
          <button onClick={prevMonth} className="calendar-nav-btn">&lt;</button>
          <span>{monthName} {year}</span>
          <button onClick={nextMonth} className="calendar-nav-btn">&gt;</button>
        </div>
        <div className="calendar-days-grid">
          <div className="calendar-day-header">Su</div>
          <div className="calendar-day-header">Mo</div>
          <div className="calendar-day-header">Tu</div>
          <div className="calendar-day-header">We</div>
          <div className="calendar-day-header">Th</div>
          <div className="calendar-day-header">Fr</div>
          <div className="calendar-day-header">Sa</div>
          {calendarCells}
        </div>
      </div>
    );
  };

  const handleBookNow = () => {
    if (!checkIn || !checkOut) {
      alert("Please select check-in and check-out dates first.");
      return;
    }
    onBook({
      property,
      checkIn,
      checkOut,
      guests,
      nights,
      total
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="detail-modal-container" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="close-btn" aria-label="Close details">
          <X size={20} />
        </button>

        <div className="detail-hero-carousel led-strip-bottom" style={{ overflow: "hidden" }}>
          {property.video ? (
            <video 
              src={property.video} 
              autoPlay 
              muted 
              loop 
              playsInline 
              controls 
              className="detail-hero-img"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <img src={property.images[0]} alt={property.name} className="detail-hero-img" />
          )}
          <div className="detail-hero-caption">
            <h2>{property.name}</h2>
            <p style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase", fontSize: "12px", letterSpacing: "0.1em", color: "var(--color-gold)" }}>
              {property.location} &bull; {property.address}
            </p>
          </div>
        </div>

        <div className="detail-grid">
          {/* Main Info Columns */}
          <div className="detail-info-side">
            <div>
              <h3 className="section-title">Overview</h3>
              <p className="detail-description">{property.description}</p>
            </div>

            <div className="detail-specs-grid">
              <div className="detail-spec-box">
                <span className="detail-spec-val">{property.bedrooms}</span>
                <span className="detail-spec-label">Bedrooms</span>
              </div>
              <div className="detail-spec-box" style={{ borderLeft: "1px solid var(--color-sand)" }}>
                <span className="detail-spec-val">100%</span>
                <span className="detail-spec-label">Power Backup</span>
              </div>
            </div>

            <div>
              <h3 className="section-title">Amenities</h3>
              <div className="amenity-list-full">
                <div className="amenity-item-full">
                  <Wifi size={18} color="var(--color-olive)" />
                  <span>Uninterrupted fiber WiFi</span>
                </div>
                <div className="amenity-item-full">
                  <Award size={18} color="var(--color-olive)" />
                  <span>24/7 Power backup (Gen + Inverter)</span>
                </div>
                <div className={`amenity-item-full ${!property.amenities.includes("pool") ? "inactive" : ""}`}>
                  <Compass size={18} color="var(--color-olive)" />
                  <span>Luxurious swimming pool</span>
                </div>
                <div className={`amenity-item-full ${!property.amenities.includes("gym") ? "inactive" : ""}`}>
                  <Compass size={18} color="var(--color-olive)" />
                  <span>Access to fully-fitted Gym</span>
                </div>
                <div className="amenity-item-full">
                  <ShieldAlert size={18} color="var(--color-olive)" />
                  <span>Gated Estate & 24hr armed security</span>
                </div>
                <div className="amenity-item-full">
                  <User size={18} color="var(--color-olive)" />
                  <span>Smart HD TVs (Netflix, DStv)</span>
                </div>
              </div>
            </div>

            {/* Location Map Placeholder */}
            <div>
              <h3 className="section-title">Location</h3>
              <div 
                style={{
                  height: "200px", 
                  backgroundColor: "var(--color-cream-dark)", 
                  borderRadius: "var(--border-radius-md)", 
                  border: "1px solid var(--color-sand-dark)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--color-olive)",
                  padding: "20px",
                  textAlign: "center"
                }}
              >
                <MapPin size={32} style={{ marginBottom: "8px", color: "var(--color-terracotta)" }} />
                <p style={{ fontWeight: "600" }}>{property.location}, Lagos, Nigeria</p>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                  Detailed check-in address shared upon booking confirmation. Secure gated access.
                </p>
              </div>
            </div>
          </div>

          {/* Booking Widget Sidebar */}
          <div className="booking-widget-card led-strip-top">
            <div className="widget-price">
              <span>₦{property.price.toLocaleString()}</span> / night
            </div>
            
            <div className="widget-inputs">
              <div>
                <span className="widget-input-label">Select Booking Dates</span>
                {renderCalendar()}
              </div>

              <div className="widget-input-row">
                <div>
                  <span className="widget-input-label">Check-in</span>
                  <div style={{ fontSize: "13px", padding: "10px", backgroundColor: "var(--color-cream)", borderRadius: "8px", border: "1px solid var(--color-sand-dark)" }}>
                    {checkIn || "Select date"}
                  </div>
                </div>
                <div>
                  <span className="widget-input-label">Check-out</span>
                  <div style={{ fontSize: "13px", padding: "10px", backgroundColor: "var(--color-cream)", borderRadius: "8px", border: "1px solid var(--color-sand-dark)" }}>
                    {checkOut || "Select date"}
                  </div>
                </div>
              </div>

              <div>
                <label className="widget-input-label" htmlFor="guest-select">Guests</label>
                <select 
                  id="guest-select"
                  className="filter-control" 
                  value={guests} 
                  onChange={e => setGuests(parseInt(e.target.value))}
                >
                  {Array.from({ length: property.bedrooms * 2 }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} guest{i > 0 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {nights > 0 && (
              <div className="price-breakdown">
                <div className="breakdown-row">
                  <span>₦{property.price.toLocaleString()} x {nights} nights</span>
                  <span>₦{(property.price * nights).toLocaleString()}</span>
                </div>
                <div className="breakdown-row">
                  <span>Cleaning Fee</span>
                  <span>₦{property.cleaningFee.toLocaleString()}</span>
                </div>
                <div className="breakdown-row">
                  <span>Matze Service Fee</span>
                  <span>₦{property.serviceFee.toLocaleString()}</span>
                </div>
                {property.cautionFee && (
                  <div className="breakdown-row">
                    <span>Caution Fee (Refundable)</span>
                    <span>₦{property.cautionFee.toLocaleString()}</span>
                  </div>
                )}
                <div className="breakdown-row total">
                  <span>Total</span>
                  <span>₦{total.toLocaleString()}</span>
                </div>
              </div>
            )}

            <div className="widget-actions">
              <button onClick={handleBookNow} className="btn-primary" style={{ width: "100%", border: "none" }}>
                <CalendarIcon size={16} /> Book Now
              </button>
              
              <a 
                href={`https://wa.me/2347066727346?text=Hi%20Matze%20Haven,%20I'm%20interested%20in%20booking%20${encodeURIComponent(property.name)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ width: "100%", textAlign: "center" }}
              >
                <MessageCircle size={16} /> Inquiry on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
