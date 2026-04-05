const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")

const interviewRouter = express.Router()

/**
 * @route   POST /api/interview
 * @desc    Generate a new interview report based on user's resume, self description and job description
 * @access  Private
 */
interviewRouter.post("/", authMiddleware.authUser, upload.single("resume"), interviewController.generateInterviewReportController)

/**
 * @route   GET /api/interview/report/:interviewId
 * @desc    Fetch a specific interview report by its ID (only accessible by the owner)
 * @access  Private
 */
interviewRouter.get("/report/:interviewId", authMiddleware.authUser, interviewController.getInterviewReportByIdController)

/**
 * @route   GET /api/interview
 * @desc    Fetch all interview reports belonging to the currently logged-in user
 * @access  Private
 */
interviewRouter.get("/", authMiddleware.authUser, interviewController.getAllInterviewReportsController)

module.exports = interviewRouter