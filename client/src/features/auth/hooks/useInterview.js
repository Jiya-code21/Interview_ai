import { 
    getAllInterviewReports, 
    generateInterviewReport, 
    getInterviewReportById,
    getSkillGapAnalysis,
    getCoverLetter,
    optimizeResume
} from "../services/interview.api"
import { useContext } from "react"
import { InterviewContext } from "../interview/pages/interview.context"

export const useInterview = () => {

    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, error, setError } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setReport(null)
        setError(null)

        try {
            const response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
            return response.interviewReport

        } catch (error) {
            console.error("Error generating interview report:", error)

            if (error.isRateLimit) {
                setError(error.message)
            } else if (error.response?.data?.message) {
                setError(error.response.data.message)
            } else {
                setError("Something went wrong. Please try again.")
            }

            return null

        } finally {
            setLoading(false)
        }
    }

    const getReportById = async (interviewId) => {
        setLoading(true)
        setReport(null)
        setError(null)

        try {
            const response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            console.error("Error fetching interview report:", error)
            setError("Something went wrong. Please try again.")
            return null
        } finally {
            setLoading(false)
        }
    }

    const getReports = async () => {
        setLoading(true)

        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
            return response.interviewReports
        } catch (error) {
            console.error("Error fetching interview reports:", error)
            return null
        } finally {
            setLoading(false)
        }
    }

    // ✅ NEW: Skill Gap Analysis
    const analyzeSkillGaps = async ({ resume, jobDescription }) => {
        setLoading(true)
        setError(null)
        try {
            const response = await getSkillGapAnalysis({ resume, jobDescription })
            return response.skillGapAnalysis
        } catch (error) {
            console.error("Error analyzing skill gaps:", error)
            setError(error.response?.data?.message || "Failed to analyze skill gaps")
            return null
        } finally {
            setLoading(false)
        }
    }

    // ✅ NEW: Cover Letter Generator
    const generateCoverLetter = async ({ resume, jobDescription, projects }) => {
        setLoading(true)
        setError(null)
        try {
            const response = await getCoverLetter({ resume, jobDescription, projects })
            return response.coverLetter
        } catch (error) {
            console.error("Error generating cover letter:", error)
            setError(error.response?.data?.message || "Failed to generate cover letter")
            return null
        } finally {
            setLoading(false)
        }
    }

    // ✅ NEW: Resume Optimization
    const optimizeResumeData = async ({ resume, jobDescription }) => {
        setLoading(true)
        setError(null)
        try {
            const response = await optimizeResume({ resume, jobDescription })
            return response.optimization
        } catch (error) {
            console.error("Error optimizing resume:", error)
            setError(error.response?.data?.message || "Failed to optimize resume")
            return null
        } finally {
            setLoading(false)
        }
    }

    return { 
        loading, 
        report, 
        reports, 
        error, 
        generateReport, 
        getReportById, 
        getReports,
        analyzeSkillGaps,
        generateCoverLetter,
        optimizeResumeData
    }
}