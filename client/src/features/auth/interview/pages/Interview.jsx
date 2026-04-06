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
                    <button
                        onClick={() => getResumePdf(interviewId)}
                        className='button primary-button'
                    >
                        <svg height='0.8rem' style={{ marginRight: '0.6rem' }}
                            xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='currentColor'>
                            <path d='M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2782 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 7.08552 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.9966 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 18.5682 10.6144 17.7956ZM19.4014 22.6899 19.6482 22.1242C20.0882 21.1156 20.8807 20.3125 21.8695 19.8732L22.6299 19.5353C23.0412 19.3526 23.0412 18.7549 22.6299 18.5722L21.9121 18.2532C20.8978 17.8026 20.0911 16.9698 19.6586 15.9269L19.4052 15.3156C19.2285 14.8896 18.6395 14.8896 18.4628 15.3156L18.2094 15.9269C17.777 16.9698 16.9703 17.8026 15.956 18.2532L15.2381 18.5722C14.8269 18.7549 14.8269 19.3526 15.2381 19.5353L15.9985 19.8732C16.9874 20.3125 17.7798 21.1156 18.2198 22.1242L18.4667 22.6899C18.6473 23.104 19.2207 23.104 19.4014 22.6899Z' />
                        </svg>
                        Download Resume
                    </button>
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