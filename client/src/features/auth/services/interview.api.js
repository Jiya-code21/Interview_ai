import axios from "axios"

const api = axios.create({
    baseURL:import.meta.env.VITE_API_URL,
    withCredentials: true,
})

/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
}) => {
    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    formData.append("resume", resumeFile)

    try {
        const response = await api.post("/api/interview", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        })
        return response.data

    } catch (error) {
        const backendError = error.response?.data?.error ?? ""

        if (backendError.includes("rate_limit_exceeded")) {
            const retryMatch = backendError.match(/Please try again in (.+?)\./)
            const retryTime = retryMatch ? retryMatch[1] : "1-2 hours"
            const customError = new Error(`AI rate limit reached. Please try again in ${retryTime}.`)
            customError.isRateLimit = true
            throw customError
        }

        throw error
    }
}

/**
 * @description Service to get interview report by interviewId
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)
    return response.data
}

/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")
    return response.data
}

// ✅ NEW: Skill Gap Analysis API
export const getSkillGapAnalysis = async ({ resume, jobDescription }) => {
    const response = await api.post("/api/interview/skill-gap", {
        resume,
        jobDescription
    })
    return response.data
}

// ✅ NEW: Cover Letter Generator API
export const getCoverLetter = async ({ resume, jobDescription, projects }) => {
    const response = await api.post("/api/interview/cover-letter", {
        resume,
        jobDescription,
        projects
    })
    return response.data
}

// ✅ NEW: Resume Optimization API
export const optimizeResume = async ({ resume, jobDescription }) => {
    const response = await api.post("/api/interview/optimize-resume", {
        resume,
        jobDescription
    })
    return response.data
}