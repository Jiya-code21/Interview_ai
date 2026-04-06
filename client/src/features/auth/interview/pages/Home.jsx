import React, { useState, useRef, useEffect } from 'react'
import "./style/home.scss"
import { useInterview } from "../../hooks/useInterview"
import { useNavigate } from "react-router"

const Home = () => {
    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [resumeFile, setResumeFile] = useState(null)
    const [formError, setFormError] = useState("")
    const [charCount, setCharCount] = useState(0)
    const [reportCount, setReportCount] = useState(0)
    
    const resumeInputRef = useRef(null)
    const navigate = useNavigate()
    const { loading, generateReport, getReports, error } = useInterview()

    // ✅ Fetch report count on page load
    useEffect(() => {
        const fetchReports = async () => {
            try {
                const reports = await getReports()
                if (reports && Array.isArray(reports)) {
                    setReportCount(reports.length)
                }
            } catch (err) {
                console.error("Failed to fetch reports:", err)
            }
        }
        fetchReports()
    }, [])

    const handleUploadClick = () => {
        resumeInputRef.current?.click()
    }

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setFormError("File size must be less than 5MB")
                return
            }
            const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
            if (!validTypes.includes(file.type)) {
                setFormError("Please upload PDF or DOCX file only")
                return
            }
            setResumeFile(file)
            setFormError("")
        }
    }

    const handleJobDescChange = (e) => {
        const value = e.target.value
        setJobDescription(value)
        setCharCount(value.length)
    }

    const validateForm = () => {
        if (!jobDescription.trim()) {
            setFormError("Please provide the job description")
            return false
        }
        if (!resumeFile && !selfDescription.trim()) {
            setFormError("Please upload a resume OR provide a self-description")
            return false
        }
        if (jobDescription.trim().length < 50) {
            setFormError("Job description should be at least 50 characters")
            return false
        }
        return true
    }

    const handleGenerateReport = async () => {
        setFormError("")
        
        if (!validateForm()) {
            return
        }

        try {
            const data = await generateReport({ 
                jobDescription, 
                selfDescription, 
                resumeFile 
            })
            
            if (data?._id) {
                setReportCount(prev => prev + 1)
                navigate(`/interview/${data._id}`)
            } else {
                setFormError("Failed to generate report. Please try again.")
            }
        } catch (err) {
            setFormError(err.message || "Something went wrong. Please try again.")
        }
    }

    const clearForm = () => {
        setJobDescription("")
        setSelfDescription("")
        setResumeFile(null)
        setFormError("")
        setCharCount(0)
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    if (loading) {
        return (
            <main className="loading-screen">
                <div className="loading-spinner"></div>
                <h1>Generating your interview plan...</h1>
                <p>This may take up to 60 seconds. Please don't close this page.</p>
            </main>
        )
    }

    return (
        <div className="page">
            <div className="hero">
                <h1>Create Your Custom <span>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </div>

            {/* ✅ Report Count Stats */}
            <div className="stats-banner">
                <div className="stat-item">
                    <div className="stat-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="16" y1="13" x2="8" y2="13"/>
                            <line x1="16" y1="17" x2="8" y2="17"/>
                        </svg>
                    </div>
                    <div className="stat-content">
                        <span className="stat-value">{reportCount}</span>
                        <span className="stat-label">Reports Generated</span>
                    </div>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                    <div className="stat-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                        </svg>
                    </div>
                    <div className="stat-content">
                        <span className="stat-value">AI-Powered</span>
                        <span className="stat-label">Smart Analysis</span>
                    </div>
                </div>
            </div>

            {/* Error Display */}
            {(formError || error) && (
                <div className="error-banner">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{formError || error}</span>
                    <button onClick={() => setFormError("")} className="error-close">×</button>
                </div>
            )}

            <main className="two-col">
                {/* Left Panel - Job Description */}
                <div className="panel">
                    <div className="panel-header">
                        <div className="panel-title">
                            <span>💼</span> Target Job Description
                        </div>
                        <span className="badge-required">Required</span>
                    </div>
                    <textarea
                        onChange={handleJobDescChange}
                        value={jobDescription}
                        name="jobDescription"
                        id="jobDescription"
                        placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                        maxLength={5000}
                    />
                    <div className={`char-count ${charCount > 4500 ? 'char-count--warning' : ''}`}>
                        {charCount} / 5000 chars
                    </div>
                </div>

                {/* Right Panel - Profile */}
                <div className="panel">
                    <div className="right-panel-title">
                        <span>👤</span> Your Profile
                    </div>

                    <div className="upload-label">
                        Upload Resume 
                        <span className="badge-best">(Recommended for best results)</span>
                    </div>

                    {/* File Upload Area */}
                    <div 
                        className={`upload-area ${resumeFile ? 'upload-area--has-file' : ''}`} 
                        onClick={handleUploadClick}
                    >
                        {resumeFile ? (
                            <div className="file-info">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                    <polyline points="14 2 14 8 20 8"/>
                                    <line x1="16" y1="13" x2="8" y2="13"/>
                                    <line x1="16" y1="17" x2="8" y2="17"/>
                                    <polyline points="10 9 9 9 8 9"/>
                                </svg>
                                <div className="file-details">
                                    <span className="file-name">{resumeFile.name}</span>
                                    <span className="file-size">{(resumeFile.size / 1024).toFixed(1)} KB</span>
                                </div>
                                <button 
                                    className="file-remove" 
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setResumeFile(null)
                                        if (resumeInputRef.current) resumeInputRef.current.value = ""
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="upload-icon">
                                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 4l-6 6h4v6h4v-6h4l-6-6zm-7 14h14v2H5v-2z" />
                                    </svg>
                                </div>
                                <div className="upload-text">Click to upload or drag & drop</div>
                                <div className="upload-sub">PDF or DOCX (Max 5MB)</div>
                            </>
                        )}
                        <input
                            ref={resumeInputRef}
                            hidden
                            type="file"
                            name="resume"
                            id="resume"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileChange}
                        />
                    </div>

                    <div className="divider">
                        <div className="divider-line"></div>
                        <div className="divider-text">OR</div>
                        <div className="divider-line"></div>
                    </div>

                    <div className="section-label">Quick Self-Description</div>
                    <textarea
                        onChange={(e) => setSelfDescription(e.target.value)}
                        value={selfDescription}
                        name="selfDescription"
                        id="selfDescription"
                        className="self-desc"
                        placeholder="Briefly describe your experience, key skills, and years of experience..."
                        rows={4}
                    />

                    <div className="info-box">
                        <div className="info-dot"></div>
                        <div className="info-text">
                            Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
                        </div>
                    </div>

                    <div className="button-group">
                        <button className="secondary-button" onClick={clearForm}>
                            Clear Form
                        </button>
                        <button className="primary-button" onClick={handleGenerateReport}>
                            {loading ? (
                                <>
                                    <span className="btn-spinner"></span>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                                    </svg>
                                    Generate Interview Report
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default Home