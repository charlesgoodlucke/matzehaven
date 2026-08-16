import React, { useState } from "react";
import { DollarSign, Percent, Calendar as CalIcon, PlusCircle, MessageSquare, Trash2, Check, X, ShieldAlert, Key } from "lucide-react";

export default function AdminDashboard({ properties, bookings, onUpdateProperties, onUpdateBookings }) {
  const [selectedPropertyId, setSelectedPropertyId] = useState(properties[0]?.id || "");
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 15)); // August 2026 view

  const existingLocations = [...new Set(properties.map(p => p.location))];

  // Form states for adding new listing
  const [newTitle, setNewTitle] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newLocation, setNewLocation] = useState(existingLocations[0] || "Victoria Island");
  const [newPrice, setNewPrice] = useState("");
  const [newCleaning, setNewCleaning] = useState("");
  const [newService, setNewService] = useState("");
  const [newBedrooms, setNewBedrooms] = useState(1);
  const [newBathrooms, setNewBathrooms] = useState(1);
  const [newImage, setNewImage] = useState("/olive_arches.jpg"); // default
  const [newVideo, setNewVideo] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newAmenities, setNewAmenities] = useState(["generator", "wifi", "security"]);
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const [customLocationText, setCustomLocationText] = useState("");
  const [newImageName, setNewImageName] = useState("");
  const [newVideoName, setNewVideoName] = useState("");

  const selectedProperty = properties.find(p => p.id === selectedPropertyId);

  // Compute Admin Analytics
  const activeListingsCount = properties.length;
  
  const totalRevenue = bookings
    .filter(b => b.status === "Confirmed")
    .reduce((acc, curr) => acc + curr.total, 0);

  const totalNightsBooked = bookings
    .filter(b => b.status === "Confirmed")
    .reduce((acc, curr) => acc + curr.nights, 0);

  // Occupancy rate calculation (projected for August 2026)
  // Let's count total blocked days across all properties for Aug 2026 (31 days)
  const totalAvailableDays = activeListingsCount * 31;
  let totalBlockedDaysAug = 0;
  properties.forEach(p => {
    p.blockedDates.forEach(dateStr => {
      if (dateStr.startsWith("2026-08")) {
        totalBlockedDaysAug++;
      }
    });
  });
  const occupancyRate = totalAvailableDays > 0 
    ? Math.round((totalBlockedDaysAug / totalAvailableDays) * 100) 
    : 0;

  // Toggle blocking/unblocking a date
  const handleDateToggle = (dayStr) => {
    if (!selectedProperty) return;

    let updatedBlocked = [...selectedProperty.blockedDates];
    if (updatedBlocked.includes(dayStr)) {
      updatedBlocked = updatedBlocked.filter(d => d !== dayStr);
    } else {
      updatedBlocked.push(dayStr);
    }

    const updatedProperties = properties.map(p => {
      if (p.id === selectedPropertyId) {
        return { ...p, blockedDates: updatedBlocked };
      }
      return p;
    });

    onUpdateProperties(updatedProperties);
  };

  // Confirm booking request
  const handleConfirmBooking = (bookingId) => {
    const targetBooking = bookings.find(b => b.id === bookingId);
    if (!targetBooking) return;

    // Block these dates for the property automatically
    const propToUpdate = properties.find(p => p.id === targetBooking.propertyId);
    if (propToUpdate) {
      const datesToBlock = [];
      let start = new Date(targetBooking.checkIn);
      const end = new Date(targetBooking.checkOut);
      
      while (start < end) {
        datesToBlock.push(start.toISOString().split('T')[0]);
        start.setDate(start.getDate() + 1);
      }

      // Merge avoiding duplicates
      const mergedBlocked = [...new Set([...propToUpdate.blockedDates, ...datesToBlock])];
      
      onUpdateProperties(properties.map(p => {
        if (p.id === propToUpdate.id) {
          return { ...p, blockedDates: mergedBlocked };
        }
        return p;
      }));
    }

    // Update booking status
    onUpdateBookings(bookings.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: "Confirmed" };
      }
      return b;
    }));
  };

  // Decline/Cancel booking request
  const handleDeclineBooking = (bookingId) => {
    onUpdateBookings(bookings.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: "Declined" };
      }
      return b;
    }));
  };

  // Delete/Cancel confirmed booking
  const handleDeleteBooking = (bookingId) => {
    const targetBooking = bookings.find(b => b.id === bookingId);
    if (!targetBooking) return;

    // Unblock the dates
    const propToUpdate = properties.find(p => p.id === targetBooking.propertyId);
    if (propToUpdate) {
      const datesToRemove = [];
      let start = new Date(targetBooking.checkIn);
      const end = new Date(targetBooking.checkOut);
      
      while (start < end) {
        datesToRemove.push(start.toISOString().split('T')[0]);
        start.setDate(start.getDate() + 1);
      }

      const updatedBlocked = propToUpdate.blockedDates.filter(d => !datesToRemove.includes(d));
      
      onUpdateProperties(properties.map(p => {
        if (p.id === propToUpdate.id) {
          return { ...p, blockedDates: updatedBlocked };
        }
        return p;
      }));
    }

    onUpdateBookings(bookings.filter(b => b.id !== bookingId));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewVideoName(file.name);
      const videoUrl = URL.createObjectURL(file);
      setNewVideo(videoUrl);
    }
  };

  // Add new property listing
  const handleAddListing = (e) => {
    e.preventDefault();
    if (!newTitle || !newPrice || !newDescription) {
      alert("Please fill in title, price, and description.");
      return;
    }

    const resolvedLocation = isCustomLocation ? customLocationText : newLocation;
    if (!resolvedLocation) {
      alert("Please specify a location.");
      return;
    }

    const newId = newTitle.toLowerCase().replace(/\s+/g, "-");
    
    const newPropertyObj = {
      id: newId,
      name: newTitle,
      tagline: newTagline || "Premium Comfort and Luxury Studio",
      location: resolvedLocation,
      address: `${resolvedLocation} Gated Boulevard, Lagos`,
      bedrooms: parseInt(newBedrooms),
      bathrooms: parseFloat(newBathrooms),
      price: parseInt(newPrice),
      cleaningFee: parseInt(newCleaning) || 10000,
      serviceFee: parseInt(newService) || 8000,
      cautionFee: 100000,
      rating: 5.0,
      reviews: [],
      amenities: newAmenities,
      images: [newImage || "/olive_arches.jpg"],
      video: newVideo || "",
      description: newDescription,
      blockedDates: []
    };

    onUpdateProperties([newPropertyObj, ...properties]);
    setSelectedPropertyId(newId);

    // Reset fields
    setNewTitle("");
    setNewTagline("");
    setNewPrice("");
    setNewCleaning("");
    setNewService("");
    setNewDescription("");
    setNewImage("/olive_arches.jpg");
    setNewVideo("");
    setNewImageName("");
    setNewVideoName("");
    setCustomLocationText("");
    setIsCustomLocation(false);
    alert("New luxury property added to listings!");
  };

  const handleDeleteProperty = (id) => {
    if (!id) return;
    const targetProperty = properties.find(p => p.id === id);
    if (!targetProperty) return;
    
    if (window.confirm(`Are you sure you want to delete "${targetProperty.name}"? This action cannot be undone.`)) {
      const updated = properties.filter(p => p.id !== id);
      onUpdateProperties(updated);
      
      // Switch selected property id to another one
      if (updated.length > 0) {
        setSelectedPropertyId(updated[0].id);
      } else {
        setSelectedPropertyId("");
      }
      alert("Property deleted successfully.");
    }
  };

  const toggleAmenity = (key) => {
    setNewAmenities(prev =>
      prev.includes(key) ? prev.filter(a => a !== key) : [...prev, key]
    );
  };

  // Render Admin Calendar for blocking
  const renderAdminCalendar = () => {
    if (!selectedProperty) return <p>No property selected</p>;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const monthName = currentDate.toLocaleString('default', { month: 'long' });

    const cells = [];
    
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-admin-${i}`} className="calendar-day empty"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const monthOffset = month + 1;
      const formattedMonth = monthOffset < 10 ? `0${monthOffset}` : monthOffset;
      const formattedDay = day < 10 ? `0${day}` : day;
      const dayStr = `${year}-${formattedMonth}-${formattedDay}`;

      const isBlocked = selectedProperty.blockedDates.includes(dayStr);
      const isSelectedBookingDate = bookings.some(b => 
        b.status === "Confirmed" && 
        b.propertyId === selectedPropertyId &&
        dayStr >= b.checkIn && 
        dayStr < b.checkOut
      );

      let cellStyle = "calendar-day available";
      let title = "Available - Click to block";

      if (isSelectedBookingDate) {
        cellStyle = "calendar-day selected";
        title = "Booked by guest - cannot block manually";
      } else if (isBlocked) {
        cellStyle = "calendar-day blocked";
        title = "Blocked by host - Click to unblock";
      }

      cells.push(
        <div
          key={`day-admin-${day}`}
          className={cellStyle}
          title={title}
          onClick={() => !isSelectedBookingDate && handleDateToggle(dayStr)}
          style={{ cursor: isSelectedBookingDate ? "not-allowed" : "pointer" }}
        >
          {day}
        </div>
      );
    }

    return (
      <div className="calendar-datepicker" style={{ backgroundColor: "#fff" }}>
        <div className="calendar-header" style={{ borderBottom: "1px solid var(--color-sand)" }}>
          <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="calendar-nav-btn">&lt;</button>
          <span>{monthName} {year}</span>
          <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="calendar-nav-btn">&gt;</button>
        </div>
        <div className="calendar-days-grid" style={{ marginTop: "10px" }}>
          <div className="calendar-day-header">Su</div>
          <div className="calendar-day-header">Mo</div>
          <div className="calendar-day-header">Tu</div>
          <div className="calendar-day-header">We</div>
          <div className="calendar-day-header">Th</div>
          <div className="calendar-day-header">Fr</div>
          <div className="calendar-day-header">Sa</div>
          {cells}
        </div>
      </div>
    );
  };

  return (
    <div className="admin-container container">
      <div className="admin-header">
        <div>
          <h2 style={{ fontSize: "32px", color: "var(--color-olive)" }}>Host Dashboard</h2>
          <p style={{ color: "var(--color-text-muted)", fontSize: "14px" }}>Manage listings, manual date blocks, and incoming reservation payouts.</p>
        </div>
        <span className="badge-gold">
          <Key size={14} style={{ marginRight: "4px" }} /> Host Admin Session
        </span>
      </div>

      {/* Analytics Cards */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrapper">
            <DollarSign size={20} />
          </div>
          <div className="admin-stat-info">
            <h4>Total Revenue</h4>
            <p>₦{totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrapper" style={{ backgroundColor: "var(--color-terracotta)" }}>
            <Percent size={20} />
          </div>
          <div className="admin-stat-info">
            <h4>Occupancy Rate</h4>
            <p>{occupancyRate}%</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrapper" style={{ backgroundColor: "var(--color-brick)" }}>
            <CalIcon size={20} />
          </div>
          <div className="admin-stat-info">
            <h4>Total Nights Booked</h4>
            <p>{totalNightsBooked} Nights</p>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon-wrapper" style={{ backgroundColor: "var(--color-sand-dark)" }}>
            <PlusCircle size={20} />
          </div>
          <div className="admin-stat-info">
            <h4>Active Listings</h4>
            <p>{activeListingsCount} Properties</p>
          </div>
        </div>
      </div>

      <div className="admin-layout-grid">
        
        {/* Left Side: Calendar Blocking & Reservations */}
        <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
          
          {/* Calendar Block Manager */}
          <div className="admin-panel led-strip-top">
            <div className="admin-panel-title">
              <h3>Manual Date Block/Unblock</h3>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <select 
                  value={selectedPropertyId} 
                  onChange={e => setSelectedPropertyId(e.target.value)}
                  className="filter-control"
                  style={{ width: "200px", padding: "6px 12px" }}
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                {selectedPropertyId && (
                  <button 
                    onClick={() => handleDeleteProperty(selectedPropertyId)}
                    className="btn-secondary"
                    style={{ 
                      padding: "6px 12px", 
                      backgroundColor: "var(--color-brick)", 
                      color: "white", 
                      border: "none",
                      borderRadius: "var(--border-radius-sm)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}
                    title="Delete Selected Property"
                  >
                    Delete Listing
                  </button>
                )}
              </div>
            </div>
            
            <p style={{ fontSize: "13px", color: "var(--color-text-muted)", marginBottom: "16px" }}>
              Select a property and click on dates to block or release them. Blocked dates show up immediately as unavailable to guests.
            </p>

            {renderAdminCalendar()}
          </div>

          {/* Incoming Bookings Manager */}
          <div className="admin-panel">
            <h3 className="admin-panel-title">Incoming Reservation Requests</h3>
            
            {bookings.length === 0 ? (
              <p style={{ color: "var(--color-text-muted)", textAlign: "center", padding: "20px 0" }}>No booking requests received yet.</p>
            ) : (
              <div className="requests-list">
                {bookings.map(b => (
                  <div key={b.id} className="request-card">
                    <div className="request-header">
                      <div>
                        <span className="request-guest-name">{b.guestName}</span>
                        <div className="request-meta">
                          {b.guestPhone} &bull; {b.guestEmail}
                        </div>
                      </div>
                      
                      {b.status === "Confirmed" && <span className="badge-gold">Confirmed</span>}
                      {b.status === "Pending Payment" && <span className="badge-brick" style={{ backgroundColor: "var(--color-terracotta)" }}>Pending Payout</span>}
                      {b.status === "Declined" && <span className="badge-brick">Declined</span>}
                    </div>

                    <div className="request-details">
                      <strong>Property:</strong> {b.propertyName}<br />
                      <strong>Dates:</strong> {b.checkIn} to {b.checkOut} ({b.nights} nights)<br />
                      <strong>Guests:</strong> {b.guests} guests<br />
                      <strong>Total Payout:</strong> ₦{b.total.toLocaleString()}<br />
                      <strong>Payment Mode:</strong> {b.paymentMethod === "card" ? "Paystack Card Check" : `Bank Transfer Ref: ${b.bankRef || "N/A"}`}
                    </div>

                    <div className="request-actions">
                      {b.status === "Pending Payment" && (
                        <>
                          <button 
                            onClick={() => handleConfirmBooking(b.id)} 
                            className="btn-primary" 
                            style={{ padding: "8px 16px", fontSize: "12px", border: "none" }}
                          >
                            <Check size={14} /> Approve Payout
                          </button>
                          <button 
                            onClick={() => handleDeclineBooking(b.id)} 
                            className="btn-secondary" 
                            style={{ padding: "8px 16px", fontSize: "12px" }}
                          >
                            <X size={14} /> Decline
                          </button>
                        </>
                      )}
                      
                      <a 
                        href={`https://wa.me/${b.guestPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(b.guestName)},%20this%20is%20Matze%20Haven%20regarding%20your%20booking%20${b.id}...`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary" 
                        style={{ padding: "8px 16px", fontSize: "12px", display: "inline-flex", gap: "4px" }}
                      >
                        <MessageSquare size={14} /> Chat Guest
                      </a>

                      <button 
                        onClick={() => handleDeleteBooking(b.id)}
                        className="btn-secondary" 
                        style={{ padding: "8px 16px", fontSize: "12px", color: "var(--color-brick)", borderColor: "var(--color-sand)", marginLeft: "auto" }}
                        title="Delete Booking"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Add Listing Form */}
        <div className="admin-panel led-strip-top" style={{ alignSelf: "start" }}>
          <h3 className="admin-panel-title">Add New Luxury Property</h3>
          
          <form onSubmit={handleAddListing} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="form-group" style={{ marginBottom: "0" }}>
              <label htmlFor="prop-title">Property Title</label>
              <input 
                id="prop-title"
                type="text" 
                className="form-input" 
                placeholder="e.g. Ivory Arch Villa" 
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "0" }}>
              <label htmlFor="prop-tagline">Tagline</label>
              <input 
                id="prop-tagline"
                type="text" 
                className="form-input" 
                placeholder="e.g. Modern Minimalist Haven with Panoramic Balcony" 
                value={newTagline}
                onChange={e => setNewTagline(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-location">Location</label>
                <select 
                  id="prop-location"
                  className="filter-control" 
                  value={isCustomLocation ? "custom" : newLocation}
                  onChange={e => {
                    if (e.target.value === "custom") {
                      setIsCustomLocation(true);
                    } else {
                      setIsCustomLocation(false);
                      setNewLocation(e.target.value);
                    }
                  }}
                >
                  {existingLocations.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                  <option value="custom">+ Add New Location...</option>
                </select>
                {isCustomLocation && (
                  <input 
                    type="text"
                    className="form-input"
                    style={{ marginTop: "8px" }}
                    placeholder="Enter custom location name"
                    value={customLocationText}
                    onChange={e => setCustomLocationText(e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-price">Price per night (₦)</label>
                <input 
                  id="prop-price"
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 150000" 
                  value={newPrice}
                  onChange={e => setNewPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-cleaning">Cleaning Fee (₦)</label>
                <input 
                  id="prop-cleaning"
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 12000" 
                  value={newCleaning}
                  onChange={e => setNewCleaning(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-service">Service Fee (₦)</label>
                <input 
                  id="prop-service"
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 10000" 
                  value={newService}
                  onChange={e => setNewService(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-bedrooms">Bedrooms</label>
                <input 
                  id="prop-bedrooms"
                  type="number" 
                  className="form-input" 
                  min="1" 
                  value={newBedrooms}
                  onChange={e => setNewBedrooms(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "0" }}>
                <label htmlFor="prop-bathrooms">Bathrooms</label>
                <input 
                  id="prop-bathrooms"
                  type="number" 
                  step="0.5" 
                  className="form-input" 
                  min="1" 
                  value={newBathrooms}
                  onChange={e => setNewBathrooms(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label htmlFor="prop-image-upload" style={{ display: "block", marginBottom: "8px" }}>Cover Photo (From Device)</label>
              <div style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justify: "center",
                padding: "20px",
                border: "2px dashed var(--color-sand)",
                borderRadius: "8px",
                backgroundColor: "var(--color-cream)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                textAlign: "center"
              }}>
                <input 
                  id="prop-image-upload"
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    opacity: 0,
                    cursor: "pointer"
                  }}
                  required={!newImage || newImage.startsWith("/olive_arches")}
                />
                <span style={{ fontSize: "14px", color: "var(--color-olive)", fontWeight: "600" }}>
                  {newImage && !newImage.startsWith("/olive_arches") ? "✓ Cover Image Loaded" : "Upload Cover Image"}
                </span>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                  {newImageName ? newImageName : "Accepts JPG, PNG, WEBP"}
                </span>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label htmlFor="prop-video-upload" style={{ display: "block", marginBottom: "8px" }}>Walkthrough Video (From Device)</label>
              <div style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justify: "center",
                padding: "20px",
                border: "2px dashed var(--color-sand)",
                borderRadius: "8px",
                backgroundColor: "var(--color-cream)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                textAlign: "center"
              }}>
                <input 
                  id="prop-video-upload"
                  type="file" 
                  accept="video/*"
                  onChange={handleVideoUpload}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    opacity: 0,
                    cursor: "pointer"
                  }}
                />
                <span style={{ fontSize: "14px", color: "var(--color-olive)", fontWeight: "600" }}>
                  {newVideo ? "✓ Video Walkthrough Loaded" : "Upload Walkthrough Video"}
                </span>
                <span style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                  {newVideoName ? newVideoName : "Accepts MP4, WEBM, MOV"}
                </span>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: "0" }}>
              <label htmlFor="prop-desc">Property Description</label>
              <textarea 
                id="prop-desc"
                className="form-input" 
                rows="4" 
                placeholder="Describe the luxury finishings, amenities, and comfort highlights..."
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "0" }}>
              <label>Amenities Enabled</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "6px" }}>
                {["generator", "pool", "wifi", "gym", "kitchen", "laundry"].map(a => (
                  <div 
                    key={a}
                    onClick={() => toggleAmenity(a)}
                    className={`amenity-chip ${newAmenities.includes(a) ? "active" : ""}`}
                    style={{ fontSize: "11px", padding: "4px 10px" }}
                  >
                    {a === "generator" ? "Power Backup" : a}
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ border: "none", width: "100%", marginTop: "10px" }}>
              Publish Luxury Listing
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
