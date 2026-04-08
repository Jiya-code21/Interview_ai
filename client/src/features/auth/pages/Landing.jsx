import React from 'react';
import { Link } from "react-router-dom";
import "../interview/pages/style/landing.scss";     // Naya CSS file bana sakte ho ya home.scss mein add kar sakte ho

const Landing = () => {
    return (
        <div className="landing-page">
            <header className="landing-header">
                <h2>InterviewAI</h2>
                <div className="header-buttons">
                    <Link to="/login"><button className="login-btn">Login</button></Link>
                    <Link to="/register"><button className="register-btn">Get Started Free</button></Link>
                </div>
            </header>

            <div className="hero-section">
                <h1>Master Your Next Interview with AI</h1>
                <p>Upload your resume, paste job description, and get a personalized interview preparation plan in minutes.</p>
                
                <div className="hero-buttons">
                    <Link to="/register">
                        <button className="cta-button primary">Start Preparing Now</button>
                    </Link>
                    <Link to="/login">
                        <button className="cta-button secondary">I already have an account</button>
                    </Link>
                </div>
            </div>

            <div className="features">
                <div className="feature-card">
                    <h3>AI-Powered Analysis</h3>
                    <p>Smart matching between your profile and job requirements</p>
                </div>
                <div className="feature-card">
                    <h3>Personalized Questions</h3>
                    <p>Technical + Behavioral questions based on your experience</p>
                </div>
                <div className="feature-card">
                    <h3>14-Day Prep Plan</h3>
                    <p>Step-by-step roadmap to crack the interview</p>
                </div>
            </div>
        </div>
    );
};

export default Landing;