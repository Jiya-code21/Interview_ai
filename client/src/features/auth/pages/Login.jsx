import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../auth.form.scss";
import { useAuth } from "../hooks/useAuth";
import { GoogleLogin } from "@react-oauth/google";

/**
 * @component Login
 * @desc     Login page with email/password and Google OAuth
 *           Redirects to /dashboard on success
 */
const Login = () => {
  const navigate = useNavigate();
  const { loading, handleLogin, handleGoogleLogin, error, clearError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  /**
   * @desc Handle email/password login form submit
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    const result = await handleLogin({ email, password });

    if (result?.success) {
      navigate("/dashboard", { replace: true });
    }
  };

  /**
   * @desc Handle Google OAuth login success
   */
  const handleGoogleSuccess = async (credentialResponse) => {
    clearError();

    const token = credentialResponse?.credential;
    if (!token) return;

    const result = await handleGoogleLogin(token);

    if (result?.success) {
      navigate("/dashboard", { replace: true });
    }
  };

  if (loading) {
    return (
      <main>
        <h1>Loading.......</h1>
      </main>
    );
  }

  return (
    <main>
      <div className="form-container">
        <h1>Login</h1>

        {/* Error message display */}
        {error && <div className="error-message">{error}</div>}

        {/* Login form */}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              id="email"
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              type="password"
              id="password"
              placeholder="Enter your password"
              required
            />
          </div>

          <button className="button primary-button" type="submit">
            Login
          </button>
        </form>

        {/* Google OAuth button */}
        <div style={{ marginTop: "15px" }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => console.log("Google Login Failed")}
          />
        </div>

        {/* Navigation links */}
        <p>
          <Link to="/forgot-password">Forgot Password?</Link>
        </p>
        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;