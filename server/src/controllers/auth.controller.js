const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const tokenBlacklistModel = require("../models/blacklist.model");

const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const { sendWelcomeEmail, sendOtpEmail } = require("../services/email.service");

const cookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production" ? true : false,
  maxAge: 24 * 60 * 60 * 1000,
};

// ================= REGISTER =================
async function registerUserController(req, res) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "Please provide username, email and password",
      });
    }

    const isUserAlreadyExists = await userModel.findOne({
      $or: [{ username }, { email }],
    });

    if (isUserAlreadyExists) {
      return res.status(400).json({ message: "Account already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username,
      email,
      password: hash,
    });

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, cookieOptions);

    sendWelcomeEmail(user.email, user.username);

    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    console.log("REGISTER ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= LOGIN =================
async function loginUserController(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, cookieOptions);

    res.status(200).json({ message: "User Logged in successfully", user });
  } catch (err) {
    console.log("LOGIN ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= GOOGLE LOGIN =================
async function googleLoginController(req, res) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Google token is required" });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name } = payload;

    let user = await userModel.findOne({ email });
    let isNewUser = false;

    if (!user) {
      user = await userModel.create({
        username: name,
        email,
        password: "google-auth",
      });
      isNewUser = true;
    }

    if (isNewUser) {
      sendWelcomeEmail(user.email, user.username);
    }

    const jwtToken = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", jwtToken, cookieOptions);

    res.status(200).json({ message: "Google Login Successful", user });
  } catch (err) {
    console.log("GOOGLE LOGIN ERROR:", err);
    res.status(500).json({ message: "Google Login Failed" });
  }
}

// ================= SEND OTP (Forgot Password) =================
async function sendOtpController(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide email" });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found with this email" });
    }

    // Generate 5-digit OTP
    const otp = Math.floor(10000 + Math.random() * 90000).toString();

    // Hash OTP before storing
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    user.resetOtp = hashedOtp;
    user.resetOtpExpire = Date.now() + 10 * 60 * 1000; // 10 min
    await user.save();

    // Send OTP email
    await sendOtpEmail(email, otp);

    res.status(200).json({
      message: "Verification code sent to your email",
    });
  } catch (err) {
    console.log("SEND OTP ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= VERIFY OTP =================
async function verifyOtpController(req, res) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Please provide email and OTP" });
    }

    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await userModel.findOne({
      email,
      resetOtp: hashedOtp,
      resetOtpExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    // Generate a temporary reset token for password step
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    // Reuse fields to store reset token
    user.resetOtp = hashedToken;
    user.resetOtpExpire = Date.now() + 15 * 60 * 1000; // 15 min for password reset
    await user.save();

    res.status(200).json({
      message: "Code verified successfully",
      resetToken,
    });
  } catch (err) {
    console.log("VERIFY OTP ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= RESET PASSWORD =================
async function resetPasswordController(req, res) {
  try {
    const { email, resetToken, newPassword } = req.body;

    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({
        message: "Please provide email, token and new password",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    const user = await userModel.findOne({
      email,
      resetOtp: hashedToken,
      resetOtpExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hash = await bcrypt.hash(newPassword, 10);

    user.password = hash;
    user.resetOtp = null;
    user.resetOtpExpire = null;
    await user.save();

    res.status(200).json({
      message: "Password updated successfully. Please login.",
    });
  } catch (err) {
    console.log("RESET PASSWORD ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= LOGOUT =================
async function logoutUserController(req, res) {
  try {
    const token = req.cookies.token;

    if (token) {
      await tokenBlacklistModel.create({ token });
    }

    res.clearCookie("token");

    res.status(200).json({ message: "User logged out successfully" });
  } catch (err) {
    console.log("LOGOUT ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

// ================= GET ME =================
async function getMeController(req, res) {
  try {
    const user = await userModel.findById(req.user.id);

    res.status(200).json({
      message: "User details fetched Successfully",
      user,
    });
  } catch (err) {
    console.log("GETME ERROR:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  registerUserController,
  loginUserController,
  googleLoginController,
  sendOtpController,
  verifyOtpController,
  resetPasswordController,
  logoutUserController,
  getMeController,
};