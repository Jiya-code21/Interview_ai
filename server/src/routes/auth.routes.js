const express = require("express");
const authController = require("../controllers/auth.controller.js");
const authMiddleware = require("../middlewares/auth.middleware.js");

const authRouter = express.Router();

/**
 * ================= AUTHENTICATION ROUTES =================
 */

/**
 * @route   POST /api/auth/register
 * @desc    Register new user + send welcome email
 * @access  Public
 */
authRouter.post("/register", authController.registerUserController);

/**
 * @route   POST /api/auth/login
 * @desc    Login with email and password
 * @access  Public
 */
authRouter.post("/login", authController.loginUserController);

/**
 * @route   POST /api/auth/google
 * @desc    Google OAuth login/register
 * @access  Public
 */
authRouter.post("/google", authController.googleLoginController);

/**
 * ================= PASSWORD RESET ROUTES =================
 */

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send OTP to email for password reset
 * @access  Public
 */
authRouter.post("/forgot-password", authController.sendOtpController);

/**
 * @route   POST /api/auth/send-otp
 * @desc    Alias for sending OTP (optional)
 * @access  Public
 */
authRouter.post("/send-otp", authController.sendOtpController);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and return reset token
 * @access  Public
 */
authRouter.post("/verify-otp", authController.verifyOtpController);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using verified token
 * @access  Public
 */
authRouter.post("/reset-password", authController.resetPasswordController);

/**
 * ================= USER ROUTES =================
 */

/**
 * @route   GET /api/auth/logout
 * @desc    Logout and blacklist token
 * @access  Public
 */
authRouter.get("/logout", authController.logoutUserController);

/**
 * @route   GET /api/auth/get-me
 * @desc    Get logged-in user details
 * @access  Private
 */
authRouter.get(
  "/get-me",
  authMiddleware.authUser,
  authController.getMeController
);

module.exports = authRouter;