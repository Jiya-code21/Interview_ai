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

// ✅ NEW: Skill Gap Analysis
/**
 * @route   POST /api/interview/skill-gap
 * @desc    Analyze skill gaps between resume and job description
 * @access  Private
 */
interviewRouter.post("/skill-gap", authMiddleware.authUser, interviewController.getSkillGapAnalysisController)

// ✅ NEW: Cover Letter Generator
/**
 * @route   POST /api/interview/cover-letter
 * @desc    Generate honest cover letter based on actual experience
 * @access  Private
 */
interviewRouter.post("/cover-letter", authMiddleware.authUser, interviewController.getCoverLetterController)

// ✅ NEW: Resume Optimization
/**
 * @route   POST /api/interview/optimize-resume
 * @desc    Optimize resume for ATS without fabricating experience
 * @access  Private
 */
interviewRouter.post("/optimize-resume", authMiddleware.authUser, interviewController.getResumeOptimizationController)

module.exports = interviewRouter