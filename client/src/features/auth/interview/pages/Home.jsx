import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from "react-router-dom";
import "./style/home.scss";

import { useAuth } from "../../hooks/useAuth";
import { useInterview } from "../../hooks/useInterview";

const Home = () => {
    const { user, handleLogout } = useAuth();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [formError, setFormError] = useState("");
    const [charCount, setCharCount] = useState(0);
    const [reportCount, setReportCount] = useState(0);
    
    const resumeInputRef = useRef(null);
    const navigate = useNavigate();
    const { loading, generateReport, getReports, error } = useInterview();

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const reports = await getReports();
                if (reports && Array.isArray(reports)) {
                    setReportCount(reports.length);
                }
            } catch (err) {
                console.error("Failed to fetch reports:", err);
            }
        };
        fetchReports();
    }, []);

    const handleUploadClick = () => resumeInputRef.current?.click();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            setFormError("File size must be less than 5MB");
            return;
        }
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(file.type)) {
            setFormError("Please upload PDF or DOCX only");
            return;
        }
        setResumeFile(file);
        setFormError("");
    };

    const handleJobDescChange = (e) => {
        const value = e.target.value;
        setJobDescription(value);
        setCharCount(value.length);
    };

    const validateForm = () => {
        if (!jobDescription.trim()) {
            setFormError("Please provide the job description");
            return false;
        }
        if (!resumeFile && !selfDescription.trim()) {
            setFormError("Please upload a resume OR provide self-description");
            return false;
        }
        return true;
    };

    const handleGenerateReport = async () => {
        setFormError("");
        if (!validateForm()) return;

        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile });
            
            console.log("✅ Generate Report Response:", data);   // ← Debugging

            if (data?._id) {
                navigate(`/interview/${data._id}`);
            } else {
                setFormError("Failed to generate report - No ID received");
            }
        } catch (err) {
            console.error("❌ Generate Report Error:", err);
            setFormError(err.message || "Something went wrong");
        }
    };

    const clearForm = () => {
        setJobDescription("");
        setSelfDescription("");
        setResumeFile(null);
        setFormError("");
        setCharCount(0);
        if (resumeInputRef.current) resumeInputRef.current.value = "";
    };

    if (loading) {
        return (
            <main className="loading-screen">
                <div className="loading-spinner"></div>
                <h1>Generating your interview plan...</h1>
                <p>This may take up to 60 seconds.</p>
            </main>
        );
    }

    return (
        <div className="page">
            <header className="header">
                <div className="header-content">
                    <h2>InterviewAI</h2>
                    <div className="user-section">
                        {user ? (
                            <>
                                <span>Welcome, <strong>{user.username}</strong></span>
                                <button onClick={handleLogout} className="logout-btn">Logout</button>
                            </>
                        ) : (
                            <Link to="/login"><button className="login-btn">Login</button></Link>
                        )}
                    </div>
                </div>
            </header>

            <div className="hero">
                <h1>Create Your Custom <span>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </div>

            <div className="stats-banner">
                <div className="stat-item">
                    <div className="stat-icon">📄</div>
                    <div className="stat-content">
                        <span className="stat-value">{reportCount}</span>
                        <span className="stat-label">Reports Generated</span>
                    </div>
                </div>
                <div className="stat-divider"></div>
                <div className="stat-item">
                    <div className="stat-icon">⚡</div>
                    <div className="stat-content">
                        <span className="stat-value">AI-Powered</span>
                        <span className="stat-label">Smart Analysis</span>
                    </div>
                </div>
            </div>

            {(formError || error) && (
                <div className="error-banner">
                    <span>{formError || error}</span>
                    <button onClick={() => setFormError("")} className="error-close">×</button>
                </div>
            )}

            <main className="two-col">
                <div className="panel">
                    <div className="panel-header">
                        <div className="panel-title">💼 Target Job Description</div>
                        <span className="badge-required">Required</span>
                    </div>
                    <textarea
                        onChange={handleJobDescChange}
                        value={jobDescription}
                        placeholder="Paste the full job description here..."
                        maxLength={5000}
                    />
                    <div className={`char-count ${charCount > 4500 ? 'char-count--warning' : ''}`}>
                        {charCount} / 5000 chars
                    </div>
                </div>

                <div className="panel">
                    <div className="right-panel-title">👤 Your Profile</div>

                    <div className="upload-label">Upload Resume <span className="badge-best">(Recommended)</span></div>

                    <div className={`upload-area ${resumeFile ? 'upload-area--has-file' : ''}`} onClick={handleUploadClick}>
                        {resumeFile ? (
                            <div className="file-info">
                                <span className="file-name">{resumeFile.name}</span>
                                <span className="file-size">{(resumeFile.size / 1024).toFixed(1)} KB</span>
                                <button className="file-remove" onClick={(e) => {
                                    e.stopPropagation();
                                    setResumeFile(null);
                                    if (resumeInputRef.current) resumeInputRef.current.value = "";
                                }}>×</button>
                            </div>
                        ) : (
                            <>
                                <div className="upload-icon">↑</div>
                                <div className="upload-text">Click to upload or drag & drop</div>
                                <div className="upload-sub">PDF or DOCX (Max 5MB)</div>
                            </>
                        )}
                        <input ref={resumeInputRef} hidden type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                    </div>

                    <div className="divider"><div className="divider-text">OR</div></div>

                    <div className="section-label">Quick Self-Description</div>
                    <textarea
                        onChange={(e) => setSelfDescription(e.target.value)}
                        value={selfDescription}
                        className="self-desc"
                        placeholder="Briefly describe your experience, key skills..."
                        rows={4}
                    />

                    <div className="button-group">
                        <button className="secondary-button" onClick={clearForm}>Clear Form</button>
                        <button className="primary-button" onClick={handleGenerateReport}>
                            {loading ? "Generating..." : "Generate Interview Report"}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Home;