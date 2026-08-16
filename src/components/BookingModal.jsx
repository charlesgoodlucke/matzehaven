import React, { useState } from "react";
import { X, CreditCard, Landmark, CheckCircle, MessageSquare, ShieldCheck, Loader2 } from "lucide-react";

export default function BookingModal({ bookingDetails, onClose, onBookingSuccess }) {
  const { property, checkIn, checkOut, guests, nights, total } = bookingDetails;
  
  const [step, setStep] = useState(1); // 1 = Details, 2 = Payment, 3 = Confirmation
  const [paymentMethod, setPaymentMethod] = useState("card"); // card or transfer
  
  // Form states
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [bankRef, setBankRef] = useState("");
  
  // Card states
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [loading, setLoading] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!guestName || !guestEmail || !guestPhone) {
      alert("Please fill in all contact details.");
      return;
    }
    setStep(2);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === "card") {
      if (cardNumber.length < 12 || !cardExpiry || cardCvv.length < 3) {
        alert("Please enter valid card details.");
        return;
      }
    } else {
      if (!bankRef) {
        alert("Please enter the bank transfer transaction reference/sender name.");
        return;
      }
    }

    setLoading(true);
    // Simulate API processing
    setTimeout(() => {
      const generatedRef = "MH-2026-" + Math.floor(1000 + Math.random() * 9000);
      setBookingRef(generatedRef);
      setLoading(false);
      setStep(3);
      
      // Save booking details to parent state/local storage
      onBookingSuccess({
        id: generatedRef,
        propertyName: property.name,
        propertyId: property.id,
        guestName,
        guestPhone,
        guestEmail,
        checkIn,
        checkOut,
        guests,
        nights,
        total,
        paymentMethod,
        bankRef: paymentMethod === "transfer" ? bankRef : "",
        status: paymentMethod === "card" ? "Confirmed" : "Pending Payment",
        timestamp: new Date().toLocaleDateString()
      });
    }, 2000);
  };

  const getWhatsAppLink = () => {
    const message = `Hi Matze Haven! 🌿\n\nI just requested a booking on your website.\n\n🏡 *Property:* ${property.name}\n📅 *Dates:* ${checkIn} to ${checkOut} (${nights} nights)\n👥 *Guests:* ${guests}\n💰 *Total:* ₦${total.toLocaleString()}\n💳 *Payment:* ${paymentMethod === 'card' ? 'Secure Card Payment (Success)' : `Bank Transfer (Ref: ${bankRef})`}\n🔖 *Booking Ref:* ${bookingRef}\n👤 *Name:* ${guestName}\n📞 *WhatsApp:* ${guestPhone}\n\nPlease review and confirm my stay! Thank you.`;
    return `https://wa.me/2349080000000?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="detail-modal-container" 
        style={{ maxWidth: "650px", overflow: "hidden", display: "flex", flexDirection: "column" }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px", borderBottom: "1px solid var(--color-sand-light)" }}>
          <h3 style={{ fontSize: "22px", color: "var(--color-olive)" }}>
            {step === 1 && "Enter Your Details"}
            {step === 2 && "Complete Payment"}
            {step === 3 && "Booking Requested!"}
          </h3>
          {step !== 3 && (
            <button onClick={onClose} className="close-btn" style={{ position: "static" }}>
              <X size={20} />
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: step === 3 ? "1fr" : "1.2fr 1fr", height: "100%", overflowY: "auto" }}>
          
          {/* Main Form Area */}
          <div style={{ padding: "32px", borderRight: step === 3 ? "none" : "1px solid var(--color-sand-light)" }}>
            
            {step === 1 && (
              <form onSubmit={handleDetailsSubmit}>
                <div className="form-group">
                  <label htmlFor="name-input">Full Name</label>
                  <input 
                    id="name-input"
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Charles Goodluck" 
                    value={guestName}
                    onChange={e => setGuestName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email-input">Email Address</label>
                  <input 
                    id="email-input"
                    type="email" 
                    className="form-input" 
                    placeholder="e.g. charles@example.com" 
                    value={guestEmail}
                    onChange={e => setGuestEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone-input">WhatsApp Phone Number</label>
                  <input 
                    id="phone-input"
                    type="tel" 
                    className="form-input" 
                    placeholder="e.g. +234 908 000 0000" 
                    value={guestPhone}
                    onChange={e => setGuestPhone(e.target.value)}
                    required
                  />
                  <small style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>
                    Required for booking confirmation and automated WhatsApp check-in instructions.
                  </small>
                </div>

                <button type="submit" className="btn-primary" style={{ width: "100%", border: "none", marginTop: "12px" }}>
                  Continue to Payment
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handlePaymentSubmit}>
                <div className="payment-selector">
                  <div 
                    className={`payment-tab ${paymentMethod === "card" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CreditCard size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
                    Card Paystack
                  </div>
                  <div 
                    className={`payment-tab ${paymentMethod === "transfer" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("transfer")}
                  >
                    <Landmark size={16} style={{ marginRight: "6px", verticalAlign: "middle" }} />
                    Bank Transfer
                  </div>
                </div>

                {paymentMethod === "card" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", backgroundColor: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid var(--color-sand)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#4E6178" }}>Paystack Secure Payment</span>
                      <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--color-olive)" }}>₦{total.toLocaleString()}</span>
                    </div>

                    <div className="form-group" style={{ marginBottom: "0" }}>
                      <label htmlFor="card-number" style={{ fontSize: "10px" }}>Card Number</label>
                      <input 
                        id="card-number"
                        type="text" 
                        className="form-input" 
                        style={{ padding: "8px 12px" }}
                        placeholder="4012 8831 2381 2938" 
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                        maxLength={19}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="form-group" style={{ marginBottom: "0" }}>
                        <label htmlFor="card-expiry" style={{ fontSize: "10px" }}>Expiry Date</label>
                        <input 
                          id="card-expiry"
                          type="text" 
                          className="form-input" 
                          style={{ padding: "8px 12px" }}
                          placeholder="MM/YY" 
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)}
                          maxLength={5}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: "0" }}>
                        <label htmlFor="card-cvv" style={{ fontSize: "10px" }}>CVV</label>
                        <input 
                          id="card-cvv"
                          type="password" 
                          className="form-input" 
                          style={{ padding: "8px 12px" }}
                          placeholder="123" 
                          value={cardCvv}
                          onChange={e => setCardCvv(e.target.value)}
                          maxLength={3}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "var(--color-text-muted)", justifyContent: "center" }}>
                      <ShieldCheck size={14} color="green" /> Secured by Paystack. Your details are encrypted.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px", backgroundColor: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid var(--color-sand)" }}>
                    <div>
                      <p style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "4px" }}>Matze Haven Account Details</p>
                      <h4 style={{ fontSize: "18px", color: "var(--color-olive)", margin: "4px 0" }}>Providus Bank</h4>
                      <p style={{ fontSize: "16px", fontWeight: "700" }}>Account No: 1023948756</p>
                      <p style={{ fontSize: "13px", color: "var(--color-text-charcoal)" }}>Name: Matze Haven Shortlets Ltd</p>
                    </div>

                    <div className="form-group" style={{ marginBottom: "0" }}>
                      <label htmlFor="ref-input" style={{ fontSize: "10px" }}>Sender Name / Transfer Reference</label>
                      <input 
                        id="ref-input"
                        type="text" 
                        className="form-input" 
                        style={{ padding: "8px 12px" }}
                        placeholder="e.g. Transfer Ref / Charles Goodluck" 
                        value={bankRef}
                        onChange={e => setBankRef(e.target.value)}
                      />
                      <small style={{ fontSize: "10px", color: "var(--color-text-muted)", marginTop: "4px" }}>
                        Enter the sender name or reference to verify payment manually.
                      </small>
                    </div>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ width: "100%", border: "none", marginTop: "20px", position: "relative" }}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} style={{ marginRight: "8px" }} />
                      Processing Securely...
                    </>
                  ) : (
                    `Authorize ₦${total.toLocaleString()}`
                  )}
                </button>
              </form>
            )}

            {step === 3 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "20px 0" }}>
                <CheckCircle size={64} color="var(--color-olive)" style={{ marginBottom: "16px" }} />
                
                <h3 style={{ fontSize: "24px", color: "var(--color-olive)", marginBottom: "8px" }}>Rent. Relax. Repeat.</h3>
                
                <p style={{ color: "var(--color-text-muted)", fontSize: "14px", marginBottom: "24px", maxWidth: "450px" }}>
                  Your booking request has been securely created. Your reservation reference is <strong style={{ color: "var(--color-olive)" }}>{bookingRef}</strong>.
                </p>

                <div 
                  className="led-strip-top led-strip-bottom" 
                  style={{ 
                    width: "100%", 
                    backgroundColor: "var(--color-cream-dark)", 
                    padding: "24px", 
                    borderRadius: "12px", 
                    marginBottom: "28px",
                    border: "1px solid var(--color-sand)"
                  }}
                >
                  <p style={{ fontSize: "13px", fontWeight: "600", color: "var(--color-olive)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>
                    👉 CRITICAL NEXT STEP FOR LAGOS SHORTLET confirmation
                  </p>
                  <p style={{ fontSize: "14px", lineHeight: "1.5", color: "var(--color-text-charcoal)", marginBottom: "16px" }}>
                    Most shortlet properties in Lagos are locked in via direct communication. Tap below to send your booking receipt to our team on WhatsApp for instant approval.
                  </p>
                  
                  <a 
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{ background: "#25D366", border: "none", boxShadow: "0 4px 12px rgba(37, 211, 102, 0.2)" }}
                  >
                    <MessageSquare size={18} /> Confirm Stay on WhatsApp
                  </a>
                </div>

                <button onClick={onClose} className="btn-secondary" style={{ minWidth: "150px" }}>
                  Back to Explore
                </button>
              </div>
            )}

          </div>

          {/* Sidebar Booking Summary */}
          {step !== 3 && (
            <div style={{ backgroundColor: "var(--color-cream-dark)", padding: "32px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <h4 style={{ fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-muted)" }}>Your Stay</h4>
              
              <div>
                <h5 style={{ fontSize: "18px", color: "var(--color-olive)", marginBottom: "4px" }}>{property.name}</h5>
                <span className="badge-gold" style={{ fontSize: "10px" }}>{property.location}</span>
              </div>

              <div style={{ borderTop: "1px solid var(--color-sand)", borderBottom: "1px solid var(--color-sand)", padding: "16px 0", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Check-in:</span>
                  <span style={{ fontWeight: "600" }}>{checkIn}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Check-out:</span>
                  <span style={{ fontWeight: "600" }}>{checkOut}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Duration:</span>
                  <span style={{ fontWeight: "600" }}>{nights} nights</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Guests:</span>
                  <span style={{ fontWeight: "600" }}>{guests} guest{guests > 1 ? "s" : ""}</span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span>Nights Cost</span>
                  <span>₦{(property.price * nights).toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span>Cleaning Fee</span>
                  <span>₦{property.cleaningFee.toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                  <span>Service Fee</span>
                  <span>₦{property.serviceFee.toLocaleString()}</span>
                </div>
                {property.cautionFee && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                    <span>Caution Fee (Refundable)</span>
                    <span>₦{property.cautionFee.toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: "700", color: "var(--color-olive)", borderTop: "1px solid var(--color-sand)", paddingTop: "10px", marginTop: "6px" }}>
                  <span>Total</span>
                  <span>₦{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
