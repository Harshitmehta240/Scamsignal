import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Search } from "lucide-react";

export default function UpiPage() {
  return (
    <div className="upi-page">
      <nav className="upi-nav">
        <Link to="/" className="upi-back">
          <ArrowLeft size={18} /> Back to Home
        </Link>
        <h2>ScamSignal</h2>
      </nav>

      <main className="upi-container">
        <div className="upi-icon">
          <ShieldCheck size={35} />
        </div>

        <p className="upi-tag">PAYMENT SECURITY</p>

        <h1>Check before you pay.</h1>

        <p className="upi-description">
          Verify UPI identifiers and investigate available scam reports
          before making a payment.
        </p>

        <form className="upi-form" onSubmit={(e) => e.preventDefault()}>
          <label>Enter UPI ID</label>

          <input
            type="text"
            placeholder="example@upi"
            required
          />

          <button type="submit">
            <Search size={18} /> Check UPI ID
          </button>
        </form>

        <p className="upi-note">
          A valid UPI ID does not guarantee that its owner is trustworthy.
        </p>
      </main>
    </div>
  );
}