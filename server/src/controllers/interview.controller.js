const pdfParse = require("pdf-parse")
const { generateInterviewReport } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")

/**
 * @route POST /api/interview
 * @description Generate interview report
 * @access private
 */
async function generateInterviewReportController(req, res) {
    try {
        // validate file exists before parsing
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({ message: "Resume file is required." })
        }

        // use pdf-parse correctly (pass buffer directly, not PDFParse class)
        const pdfData = await pdfParse(req.file.buffer)
        const resumeContent = pdfData.text

        const { selfDescription, jobDescription } = req.body

        if (!selfDescription || !jobDescription) {
            return res.status(400).json({ message: "selfDescription and jobDescription are required." })
        }

        const interviewReportByAi = await generateInterviewReport({
            resume: resumeContent,
            selfDescription: selfDescription, // ✅ Fix: capital D — was selfdescription before
            jobDescription
        })

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeContent,
            selfDescription,
            jobDescription,
            ...interviewReportByAi
        })

        res.status(201).json({
            message: "Interview report generated successfully",
            interviewReport
        })

    } catch (error) {
        console.error("Error generating interview report:", error)
        res.status(500).json({
            message: "Failed to generate interview report.",
            error: error.message
        })
    }
}

/**
 * @route GET /api/interview/report/:interviewId
 * @description Get interview report by interviewId
 * @access private
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params

        // validate interviewId format before DB query
        if (!interviewId || !interviewId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: "Invalid interview ID format." })
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({ message: "Interview report not found." })
        }

        res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })

    } catch (error) {
        console.error("Error fetching interview report:", error)
        res.status(500).json({
            message: "Failed to fetch interview report.",
            error: error.message
        })
    }
}

/**
 * @route GET /api/interview/
 * @description Get all interview reports of logged in user
 * @access private
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan -updatedAt")

        res.status(200).json({
            message: "All interview reports fetched successfully.",
            interviewReports
        })

    } catch (error) {
        console.error("Error fetching interview reports:", error)
        res.status(500).json({
            message: "Failed to fetch interview reports.",
            error: error.message
        })
    }
}

module.exports = {
    generateInterviewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController
}