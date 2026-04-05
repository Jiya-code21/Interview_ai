import React, { useState, useRef } from 'react'
import "./style/home.scss"
import { useInterview } from "../../hooks/useInterview"
import { useNavigate } from "react-router"

const Home = () => {

    const handleUploadClick = () => {
        document.getElementById('resume').click()
    }

    const handleCharCount = (e) => {
        document.querySelector('.char-count').textContent = e.target.value.length + ' / 5000 chars'
    }

    const { loading, generateReport, error } = useInterview()
    const [jobDescription, setjobDescription] = useState("")
    const [selfDescription, setselfDescription] = useState("")
    const resumeInputRef = useRef()
    const navigate = useNavigate()

    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current.files[0]
        const data = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (data?._id) {
            navigate(`/interview/${data._id}`)
        }
    }

    if (loading) {
        return (
            <main className="loading-screen">
                <h1>Generating your interview plan...</h1>
            </main>
        )
    }

    return (
        <div className="page">
            <div className="hero">
                <h1>Create Your Custom <span>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </div>

            {error && (
                <div style={{
                    maxWidth: '700px',
                    margin: '0 auto 1.5rem auto',
                    background: '#3d1a2a',
                    border: '0.5px solid #f43f7a66',
                    borderRadius: '10px',
                    padding: '0.9rem 1.25rem',
                    color: '#f43f7a',
                    fontSize: '0.88rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem'
                }}>
                    ⚠️ {error}
                </div>
            )}

            <main className="two-col">
                <div className="panel">
                    <div className="panel-header">
                        <div className="panel-title">
                            <span>💼</span> Target Job Description
                        </div>
                        <span className="badge-required">Required</span>
                    </div>
                    <textarea
                        onChange={(e) => { setjobDescription(e.target.value); handleCharCount(e) }}
                        name="jobDescription"
                        id="jobDescription"
                        placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                    ></textarea>
                    <div className="char-count">0 / 5000 chars</div>
                </div>

                <div className="panel">
                    <div className="right-panel-title">
                        <span>👤</span> Your Profile
                    </div>

                    <div className="upload-label">
                        Upload Resume <span className="badge-best">(Use Resume and self description together for best results)</span>
                    </div>

                    <div className="upload-area" onClick={handleUploadClick}>
                        <div className="upload-icon">
                            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 4l-6 6h4v6h4v-6h4l-6-6zm-7 14h14v2H5v-2z" />
                            </svg>
                        </div>
                        <div className="upload-text">Click to upload or drag &amp; drop</div>
                        <div className="upload-sub">PDF or DOCX (Max 5MB)</div>
                        <input
                            ref={resumeInputRef}
                            hidden
                            type="file"
                            name="resume"
                            id="resume"
                            accept=".pdf,.doc,.docx"
                        />
                    </div>

                    <div className="divider">
                        <div className="divider-line"></div>
                        <div className="divider-text">OR</div>
                        <div className="divider-line"></div>
                    </div>

                    <div className="section-label">Quick Self-Description</div>
                    <textarea
                        onChange={(e) => setselfDescription(e.target.value)}
                        name="selfDescription"
                        id="selfDescription"
                        className="self-desc"
                        placeholder="Briefly describe your experience, key skills, and years of experience..."
                    ></textarea>

                    <div className="info-box">
                        <div className="info-dot"></div>
                        <div className="info-text">
                            Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
                        </div>
                    </div>

                    <button className="primary-button" onClick={handleGenerateReport}>
                        {loading ? "Generating..." : "Generate Interview Report"}
                    </button>
                </div>
            </main>
        </div>
    )
}

export default Home