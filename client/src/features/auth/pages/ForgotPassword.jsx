import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { sendOtp } from "../services/auth.api";
import "../auth.form.scss";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await sendOtp(email);
      navigate("/verify-code", { state: { email } });
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="form-container">
        <Link to="/login" className="back-link">← Back</Link>
        <h1>Forgot Password</h1>
        <p className="form-subtitle">
          Please enter your email to reset the password
        </p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Your Email</label>
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              id="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <button
            className="button primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Reset Password"}
          </button>
        </form>

        <p>
          Remember password? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
};

export default ForgotPassword;