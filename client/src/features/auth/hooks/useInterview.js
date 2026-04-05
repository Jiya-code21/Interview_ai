import { getAllInterviewReports, generateInterviewReport, getInterviewReportById } from "../services/interview.api"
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

            // ✅ Rate limit — interview.api.js ne custom flag lagaya tha
            if (error.isRateLimit) {
                setError(error.message)

            // ✅ Koi aur backend error
            } else if (error.response?.data?.message) {
                setError(error.response.data.message)

            // ✅ Generic fallback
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

    return { loading, report, reports, error, generateReport, getReportById, getReports }
}