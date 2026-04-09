import axios from "axios";

const api = axios.create({
  baseURL:import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export async function register({ username, email, password }) {
  try {
    const response = await api.post("/api/auth/register", {
      username,
      email,
      password,
    });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function login({ email, password }) {
  try {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function logout() {
  try {
    const response = await api.get("/api/auth/logout");
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getMe() {
  try {
    const response = await api.get("/api/auth/get-me");
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function googleLogin(token) {
  try {
    const response = await api.post("/api/auth/google", { token });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

/**
 * @desc Send 5-digit OTP to email for password reset
 */
export async function sendOtp(email) {
  try {
    const response = await api.post("/api/auth/send-otp", { email });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

/**
 * @desc Verify 5-digit OTP code
 */
export async function verifyOtp({ email, otp }) {
  try {
    const response = await api.post("/api/auth/verify-otp", { email, otp });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

/**
 * @desc Reset password using verified reset token
 */
export async function resetPassword({ email, resetToken, newPassword }) {
  try {
    const response = await api.post("/api/auth/reset-password", {
      email,
      resetToken,
      newPassword,
    });
    return response.data;
  } catch (err) {
    console.log(err);
    throw err;
  }
}