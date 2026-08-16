import React, { useState } from "react";
import { Search, Calendar, ShieldCheck, Play, Star, MapPin } from "lucide-react";

export default function PropertyGrid({ properties, onSelectProperty }) {
  const [filterLocation, setFilterLocation] = useState("all");
  const [filterPrice, setFilterPrice] = useState("all");
  const [filterBedrooms, setFilterBedrooms] = useState("all");
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [hoveredCardId, setHoveredCardId] = useState(null);

  const uniqueLocations = [...new Set(properties.map(p => {
    const loc = p.location;
    return loc.charAt(0).toUpperCase() + loc.slice(1);
  }))];

  // Available amenities matching data keys
  const amenitiesList = [
    { key: "generator", label: "Power Backup (Gen)" },
    { key: "pool", label: "Swimming Pool" },
    { key: "wifi", label: "High-speed WiFi" },
    { key: "gym", label: "Fitness Center" },
    { key: "kitchen", label: "Equipped Kitchen" },
    { key: "laundry", label: "Laundry Facility" }
  ];

  const handleAmenityToggle = (key) => {
    setSelectedAmenities(prev =>
      prev.includes(key)
        ? prev.filter(item => item !== key)
        : [...prev, key]
    );
  };

  const getUrgencyBadge = (property) => {
    const today = new Date().toISOString().split('T')[0];
    const isBlockedToday = property.blockedDates.includes(today);
    
    if (!isBlockedToday) {
      return { text: "Available", style: "badge-gold" };
    }
    
    // Find next available date
    let dateCheck = new Date();
    for (let i = 1; i <= 30; i++) {
      dateCheck.setDate(dateCheck.getDate() + 1);
      const dateStr = dateCheck.toISOString().split('T')[0];
      if (!property.blockedDates.includes(dateStr)) {
        const formattedDate = dateCheck.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return { text: `Next available: ${formattedDate}`, style: "badge-brick" };
      }
    }
    return { text: "Fully booked this month", style: "badge-brick" };
  };

  const filteredProperties = properties.filter(prop => {
    if (filterLocation !== "all") {
      const loc = prop.location.toLowerCase();
      const filt = filterLocation.toLowerCase();
      const matchesExactOrIncludes = loc.includes(filt);
      const matchesVi = (filt === "victoria island" && (loc.includes("vi") || loc.includes("victoria island")));
      if (!matchesExactOrIncludes && !matchesVi) return false;
    }
    
    if (filterBedrooms !== "all" && prop.bedrooms !== parseInt(filterBedrooms)) return false;
    
    if (filterPrice !== "all") {
      const price = prop.price;
      if (filterPrice === "under-100k" && price >= 100000) return false;
      if (filterPrice === "100k-200k" && (price < 100000 || price > 200000)) return false;
      if (filterPrice === "over-200k" && price <= 200000) return false;
    }
    
    // Check if property has all selected amenities
    if (selectedAmenities.length > 0) {
      const hasAll = selectedAmenities.every(amenity => prop.amenities.includes(amenity));
      if (!hasAll) return false;
    }
    
    return true;
  });

  return (
    <section className="browse-section">
      <div className="filter-bar led-strip-top">
        <h3 style={{ marginBottom: "16px", fontSize: "18px" }}>Find Your Next Sanctuary</h3>
        
        <div className="filter-grid">
          <div className="filter-group">
            <label>Location</label>
            <select 
              value={filterLocation} 
              onChange={e => setFilterLocation(e.target.value)}
              className="filter-control"
            >
              <option value="all">All Locations (Lagos)</option>
              {uniqueLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label>Nightly Budget</label>
            <select 
              value={filterPrice} 
              onChange={e => setFilterPrice(e.target.value)}
              className="filter-control"
            >
              <option value="all">Any Price</option>
              <option value="under-100k">Under ₦100,000</option>
              <option value="100k-200k">₦100,000 - ₦200,000</option>
              <option value="over-200k">Over ₦200,000</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label>Bedrooms</label>
            <select 
              value={filterBedrooms} 
              onChange={e => setFilterBedrooms(e.target.value)}
              className="filter-control"
            >
              <option value="all">Any Size</option>
              <option value="1">1 Bedroom Studio</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3 Bedrooms</option>
              <option value="4">4 Bedrooms</option>
            </select>
          </div>
        </div>

        <div className="amenities-checkboxes">
          {amenitiesList.map(amenity => (
            <div 
              key={amenity.key} 
              className={`amenity-chip ${selectedAmenities.includes(amenity.key) ? 'active' : ''}`}
              onClick={() => handleAmenityToggle(amenity.key)}
            >
              {amenity.label}
            </div>
          ))}
        </div>
      </div>

      <div className="listings-grid">
        {filteredProperties.length > 0 ? (
          filteredProperties.map(property => {
            const urgency = getUrgencyBadge(property);
            return (
              <article key={property.id} className="property-card">
                <div 
                  className="card-img-container arch-frame"
                  onClick={() => onSelectProperty(property)}
                  onMouseEnter={() => setHoveredCardId(property.id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                >
                  {hoveredCardId === property.id && property.video ? (
                    <video 
                      src={property.video} 
                      muted 
                      autoPlay 
                      loop 
                      playsInline 
                      className="card-img"
                      style={{ height: "350px", objectFit: "cover", width: "100%", display: "block" }}
                    />
                  ) : (
                    <img 
                      src={property.images[0]} 
                      alt={property.name} 
                      className="card-img"
                      style={{ height: "350px", objectFit: "cover", width: "100%", display: "block" }}
                    />
                  )}
                  
                  {/* Urgency Badge */}
                  <div className="card-overlay-badge">
                    <span className={urgency.style}>
                      {urgency.text}
                    </span>
                  </div>

                  {/* Play Walkthrough Overlay */}
                  <div 
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      backgroundColor: "rgba(74, 79, 56, 0.75)",
                      borderRadius: "50%",
                      width: "56px",
                      height: "56px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      boxShadow: "0 0 15px rgba(232, 200, 138, 0.4)",
                      pointerEvents: "none"
                    }}
                  >
                    <Play size={24} fill="currentColor" style={{ marginLeft: "2px" }} />
                  </div>

                  <div className="card-overlay-price">
                    <span>₦{property.price.toLocaleString()}</span> / night
                  </div>
                </div>

                <div className="card-content">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="card-location">{property.location}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: "600", color: "var(--color-olive)" }}>
                      <Star size={14} fill="currentColor" color="var(--color-gold)" />
                      {property.rating.toFixed(1)}
                    </div>
                  </div>

                  <h3 
                    className="card-title"
                    onClick={() => onSelectProperty(property)}
                  >
                    {property.name}
                  </h3>
                  
                  <p className="card-tagline">{property.tagline}</p>

                  <div className="card-specs">
                    <div className="spec-item">
                      <span>{property.bedrooms} Beds</span>
                    </div>

                    <div className="spec-item" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "3px", color: "var(--color-olive-light)", fontWeight: "500" }}>
                      <ShieldCheck size={14} /> Verified
                    </div>
                  </div>

                  <button 
                    onClick={() => onSelectProperty(property)}
                    className="btn-primary"
                    style={{ width: "100%", marginTop: "auto", border: "none" }}
                  >
                    Explore & Book
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 0" }}>
            <p style={{ color: "var(--color-text-muted)", fontSize: "16px" }}>
              No luxurious properties match your current filters. Try relaxing your selections.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
