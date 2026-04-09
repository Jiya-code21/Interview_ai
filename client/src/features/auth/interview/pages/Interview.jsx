import React, { useState, useEffect, useRef } from 'react'
import './style/interview.scss'
import { useInterview } from '../../hooks/useInterview'
import { useParams } from 'react-router'

const NAV_ITEMS = [
    {
        id: 'technical', label: 'Technical Questions',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>)
    },
    {
        id: 'behavioral', label: 'Behavioral Questions',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>)
    },
    {
        id: 'roadmap', label: 'Road Map',
        icon: (<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11" /></svg>)
    },
]

const ChevronIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
    </svg>
)

const QuestionCard = ({ item, index }) => {
    const [open, setOpen] = useState(false)

    return (
        <div className={`q-card ${open ? 'q-card--open' : ''}`}>
            <div className='q-card__header' onClick={() => setOpen(o => !o)}>
                <span className='q-card__index'>Q{index + 1}</span>
                <p className='q-card__question'>{item.question}</p>
                <span className={`q-card__chevron ${open ? 'q-card__chevron--open' : ''}`}>
                    <ChevronIcon />
                </span>
            </div>

            {open && (
                <div className='q-card__body'>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--intention'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            Intention
                        </span>
                        <p>{item.intention}</p>
                    </div>
                    <div className='q-card__section'>
                        <span className='q-card__tag q-card__tag--answer'>
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Model Answer
                        </span>
                        <p>{item.answer}</p>
                    </div>
                </div>
            )}
        </div>
    )
}

const RoadMapDay = ({ day }) => (
    <div className='roadmap-item'>
        <div className='roadmap-item__line'>
            <div className='roadmap-item__dot' />
            <div className='roadmap-item__connector' />
        </div>
        <div className='roadmap-item__card'>
            <div className='roadmap-item__header'>
                <span className='roadmap-item__badge'>Day {day.day}</span>
                <h3 className='roadmap-item__focus'>{day.focus}</h3>
            </div>
            <ul className='roadmap-item__tasks'>
                {day.tasks.map((task, i) => (
                    <li key={i}>
                        <span className='roadmap-item__bullet' />
                        {task}
                    </li>
                ))}
            </ul>
        </div>
    </div>
)

const Interview = () => {
    const [activeNav, setActiveNav] = useState('technical')
    const [searchQuery, setSearchQuery] = useState('')
    const { report, getReportById, loading, getResumePdf } = useInterview()
    const { interviewId } = useParams()
    const contentRef = useRef(null)

    useEffect(() => {
        if (interviewId) getReportById(interviewId)
    }, [interviewId])

    useEffect(() => {
        if (!contentRef.current) return
        contentRef.current.scrollTo({ top: 0, left: 0, behavior: 'auto' })
        setSearchQuery('')
    }, [activeNav])

    if (loading || !report) {
        return (
            <main className='loading-screen'>
                <div className='loading-screen__spinner' />
                <p>Loading your interview plan...</p>
            </main>
        )
    }

    const scoreColor =
        report.matchScore >= 80 ? 'score--high' :
            report.matchScore >= 60 ? 'score--mid' : 'score--low'

    const filterQuestions = (questions) => {
        if (!searchQuery.trim()) return questions
        const q = searchQuery.toLowerCase()
        return questions.filter(item =>
            item.question?.toLowerCase().includes(q) ||
            item.intention?.toLowerCase().includes(q) ||
            item.answer?.toLowerCase().includes(q)
        )
    }

    const techQuestions = filterQuestions(report.technicalQuestions)
    const behQuestions = filterQuestions(report.behavioralQuestions)

    const handleNavChange = (id) => {
        setActiveNav(id)
    }

    return (
        <div className='interview-page'>
            <div className='interview-layout'>

                {/* ── Left Nav ── */}
                <nav className='interview-nav'>
                    <div className='nav-content'>
                        <p className='interview-nav__label'>Sections</p>
                        {NAV_ITEMS.map(item => (
                            <button
                                key={item.id}
                                className={`interview-nav__item ${activeNav === item.id ? 'interview-nav__item--active' : ''}`}
                                onClick={() => handleNavChange(item.id)}
                            >
                                <span className='interview-nav__icon'>{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </div>
                    
                </nav>

                <div className='interview-divider' />

                {/* ── Center Content ── */}
                <main className='interview-content' ref={contentRef}>

                    {activeNav === 'technical' && (
                        <section>
                            <div className='content-header'>
                                <div className='content-header__top'>
                                    <div className='content-header__title-row'>
                                        <h2>Technical Questions</h2>
                                        <span className='content-header__count'>
                                            {techQuestions.length} / {report.technicalQuestions.length} questions
                                        </span>
                                    </div>
                                    <div className='search-box'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                                            viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search questions..."
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                        />
                                        {searchQuery && (
                                            <button className='search-box__clear' onClick={() => setSearchQuery('')}>
                                                ×
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {techQuestions.length === 0 ? (
                                <div className='empty-state'>
                                    <p>No questions match "<strong>{searchQuery}</strong>"</p>
                                </div>
                            ) : (
                                <div className='q-list'>
                                    {techQuestions.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeNav === 'behavioral' && (
                        <section>
                            <div className='content-header'>
                                <div className='content-header__top'>
                                    <div className='content-header__title-row'>
                                        <h2>Behavioral Questions</h2>
                                        <span className='content-header__count'>
                                            {behQuestions.length} / {report.behavioralQuestions.length} questions
                                        </span>
                                    </div>
                                    <div className='search-box'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                                            viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search questions..."
                                            value={searchQuery}
                                            onChange={e => setSearchQuery(e.target.value)}
                                        />
                                        {searchQuery && (
                                            <button className='search-box__clear' onClick={() => setSearchQuery('')}>
                                                ×
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {behQuestions.length === 0 ? (
                                <div className='empty-state'>
                                    <p>No questions match "<strong>{searchQuery}</strong>"</p>
                                </div>
                            ) : (
                                <div className='q-list'>
                                    {behQuestions.map((q, i) => (
                                        <QuestionCard key={i} item={q} index={i} />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeNav === 'roadmap' && (
                        <section>
                            <div className='content-header'>
                                <div className='content-header__top'>
                                    <div className='content-header__title-row'>
                                        <h2>Preparation Road Map</h2>
                                        <span className='content-header__count'>
                                            {report.preparationPlan.length}-day plan
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className='roadmap-timeline'>
                                {report.preparationPlan.map((day) => (
                                    <RoadMapDay key={day.day} day={day} />
                                ))}
                            </div>
                        </section>
                    )}

                </main>

                <div className='interview-divider' />

                {/* ── Right Sidebar ── */}
                <aside className='interview-sidebar'>
                    <div className='match-score'>
                        <p className='match-score__label'>Match Score</p>
                        
                        {/* ✅ FIXED: Circular Progress with SVG */}
                        <div className='match-score__ring'>
                            <svg viewBox="0 0 100 100" className='score-circle'>
                                <circle
                                    className='score-circle__bg'
                                    cx="50"
                                    cy="50"
                                    r="42"
                                />
                                <circle
                                    className={`score-circle__progress ${scoreColor}`}
                                    cx="50"
                                    cy="50"
                                    r="42"
                                    style={{
                                        strokeDasharray: 264,
                                        strokeDashoffset: 264 - (264 * report.matchScore) / 100
                                    }}
                                    transform="rotate(-90 50 50)"
                                />
                            </svg>
                            <div className='score-circle__content'>
                                <span className='match-score__value'>{report.matchScore}</span>
                                <span className='match-score__pct'>%</span>
                            </div>
                        </div>

                        <p className={`match-score__sub ${scoreColor}`}>
                            {report.matchScore >= 80 ? 'Strong match for this role' :
                             report.matchScore >= 60 ? 'Good match for this role' : 'Needs improvement'}
                        </p>
                    </div>

                    <div className='sidebar-divider' />

                    <div className='skill-gaps'>
                        <p className='skill-gaps__label'>Skill Gaps</p>
                        <div className='skill-gaps__list'>
                            {report.skillGaps.map((gap, i) => (
                                <span key={i} className={`skill-tag skill-tag--${gap.severity}`}>
                                    {gap.skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </aside>

            </div>
        </div>
    )
}

export default Interview