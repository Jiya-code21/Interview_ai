import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { verifyOtp, sendOtp } from "../services/auth.api";
import "../auth.form.scss";

const VerifyCode = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const [otp, setOtp] = useState(["", "", "", "", ""]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    if (/^\d{5}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtp(digits);
      inputRefs.current[4]?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const otpString = otp.join("");

    if (otpString.length !== 5) {
      setError("Please enter all 5 digits");
      return;
    }

    setLoading(true);

    try {
      const data = await verifyOtp({ email, otp: otpString });

      navigate("/reset-password", {
        state: {
          email,
          resetToken: data.resetToken,
        },
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");
    setResendLoading(true);

    try {
      await sendOtp(email);
      setMessage("New code sent to your email");
      setOtp(["", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to resend");
    } finally {
      setResendLoading(false);
    }
  };

  const maskedEmail = email
    ? email.replace(/(.{3})(.*)(@.*)/, "$1***$3")
    : "";

  return (
    <main>
      <div className="form-container">
        <Link to="/forgot-password" className="back-link">← Back</Link>
        <h1>Check Your Email</h1>
        <p className="form-subtitle">
          We sent a code to <strong>{maskedEmail}</strong><br />
          Enter the 5-digit code mentioned in the email
        </p>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="otp-container">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="otp-input"
                autoFocus={index === 0}
              />
            ))}
          </div>

          <button
            className="button primary-button"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify Code"}
          </button>
        </form>

        <p>
          Haven't got the email yet?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading}
            className="resend-btn"
          >
            {resendLoading ? "Sending..." : "Resend email"}
          </button>
        </p>
      </div>
    </main>
  );
};

export default VerifyCode;