const Groq = require("groq-sdk");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { z } = require("zod");

// ── AI Clients ────────────────────────────────────────────────────────────────
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ── Zod Schema ────────────────────────────────────────────────────────────────
const interviewReportSchema = z.object({
    matchScore: z.number(),
    title: z.string(),
    technicalQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),
    behavioralQuestions: z.array(z.object({
        question: z.string(),
        intention: z.string(),
        answer: z.string()
    })),
    skillGaps: z.array(z.object({
        skill: z.string(),
        severity: z.enum(["low", "medium", "high"])
    })),
    preparationPlan: z.array(z.object({
        day: z.number(),
        focus: z.string(),
        tasks: z.array(z.string())
    }))
});

// ── Fix Array ─────────────────────────────────────────────────────────────────
function fixArray(arr, requiredKeys) {
    if (!Array.isArray(arr)) return [];
    return arr.map(item => {
        if (typeof item === "string") {
            try { item = JSON.parse(item); } catch { return null; }
        }
        if (typeof item !== "object" || item === null) return null;
        requiredKeys.forEach(key => {
            if (item[key] === undefined) {
                if (key === "day") item[key] = 1;
                else if (key === "tasks") item[key] = [];
                else item[key] = "";
            }
            if (key === "answer" && typeof item[key] === "object" && item[key] !== null) {
                item[key] = Object.entries(item[key])
                    .map(([k, v]) => `${k}: ${v}`)
                    .join("\n");
            }
        });
        if ("day" in item) item.day = Number(item.day) || 1;
        if ("tasks" in item && !Array.isArray(item.tasks)) item.tasks = [String(item.tasks)];
        if ("severity" in item) {
            if (!["low", "medium", "high"].includes(item.severity)) item.severity = "medium";
        }
        return item;
    }).filter(Boolean);
}

// ── Dedup Questions ───────────────────────────────────────────────────────────
function removeDuplicateQuestions(questions) {
    const seen = new Set();
    return questions.filter(q => {
        const key = q.question.split(' ').slice(0, 7).join(' ').toLowerCase().replace(/[^a-z0-9 ]/g, '');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

// ── Extract Projects from Resume ──────────────────────────────────────────────
function extractProjects(resume) {
    const lines = resume.split('\n');
    const projectLines = [];
    let inProjects = false;
    for (const line of lines) {
        const lower = line.toLowerCase();
        if (lower.includes('project') || lower.includes('built') || lower.includes('developed')) {
            inProjects = true;
        }
        if (inProjects && line.trim().length > 10) projectLines.push(line.trim());
        if (projectLines.length >= 8) break;
    }
    return projectLines.length > 0 ? projectLines.join('\n') : resume.slice(0, 500);
}

// ── Rate Limit Check ──────────────────────────────────────────────────────────
function isRateLimitError(error) {
    const msg = error?.message || error?.toString() || "";
    return (
        msg.includes("429") ||
        msg.includes("rate_limit") ||
        msg.includes("Rate limit") ||
        msg.includes("quota") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("too many requests") ||
        msg.includes("TPD") ||
        msg.includes("RPM") ||
        msg.includes("model_decommissioned")
    );
}

// ── 6 Model Functions ─────────────────────────────────────────────────────────
async function callGroqLlama70b(prompt) {
    console.log("🤖 Trying: Groq llama-3.3-70b-versatile");
    const res = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 8192,
        temperature: 0.4,
    });
    return res.choices[0].message.content;
}

async function callGroqLlama8b(prompt) {
    console.log("🤖 Trying: Groq llama-3.1-8b-instant");
    const res = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 8192,
        temperature: 0.4,
    });
    return res.choices[0].message.content;
}

async function callGroqLlama4Scout(prompt) {
    console.log("🤖 Trying: Groq llama-4-scout");
    const res = await groq.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 8192,
        temperature: 0.4,
    });
    return res.choices[0].message.content;
}

async function callGroqQwen(prompt) {
    console.log("🤖 Trying: Groq qwen3-32b");
    const res = await groq.chat.completions.create({
        model: "qwen/qwen3-32b",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 8192,
        temperature: 0.4,
    });
    return res.choices[0].message.content;
}

async function callGeminiFlash(prompt) {
    console.log("🤖 Trying: Gemini 1.5 Flash");
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
            maxOutputTokens: 8192,
        }
    });
    const res = await model.generateContent(prompt);
    return res.response.text();
}

async function callGeminiFlash8b(prompt) {
    console.log("🤖 Trying: Gemini 1.5 Flash 8b");
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash-8b",
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4,
            maxOutputTokens: 8192,
        }
    });
    const res = await model.generateContent(prompt);
    return res.response.text();
}

// ── Fallback Chain ────────────────────────────────────────────────────────────
const MODEL_CHAIN = [
    callGroqLlama70b,
    callGroqLlama8b,
    callGroqLlama4Scout,
    callGroqQwen,
    callGeminiFlash,
    callGeminiFlash8b,
];

async function callWithFallback(prompt) {
    for (let i = 0; i < MODEL_CHAIN.length; i++) {
        try {
            const result = await MODEL_CHAIN[i](prompt);
            console.log(`✅ Success with model ${i + 1}/${MODEL_CHAIN.length}`);
            return result;
        } catch (error) {
            if (isRateLimitError(error)) {
                console.warn(`⚠️  Model ${i + 1} rate limited, switching to next...`);
                continue;
            }
            throw error;
        }
    }
    throw new Error("All 6 AI models are rate limited. Please try again later.");
}

// ── Main Function ─────────────────────────────────────────────────────────────
async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const extractedProjects = extractProjects(resume);

    const technicalTopics = [
        "JavaScript closures, scope chain, and the difference between var/let/const with real examples",
        "Event loop, call stack, microtask queue, and how async/await works under the hood",
        "React reconciliation algorithm and how the virtual DOM diffing works",
        "React hooks deep dive — useCallback vs useMemo vs useRef: when to use each and why",
        "React performance optimization — React.memo, lazy loading, code splitting, and avoiding unnecessary re-renders",
        `State management in React — Redux vs Context API vs Zustand: reference candidate's project (${extractedProjects.split('\n')[0] || 'their project'}) and which they chose`,
        "Node.js event-driven, non-blocking I/O architecture and why it matters for scalability",
        "Express.js middleware pipeline — how req/res flows through middleware, error handling middleware, and custom middleware",
        "MongoDB schema design, indexing strategies, and aggregation pipeline with real examples",
        "JWT authentication flow — access tokens, refresh tokens, token rotation, and where to store them securely",
        "REST API design principles — idempotency, versioning, status codes, and pagination",
        "GraphQL vs REST — schema, resolvers, N+1 problem and DataLoader solution",
        "CORS — what it is, why it exists, how to configure it in Express, preflight requests",
        "Caching strategies — in-memory cache, Redis, HTTP cache headers, CDN, and when to use each",
        "Security — XSS, CSRF, SQL injection, helmet.js, rate limiting, and input sanitization",
        "Error handling patterns — try/catch, global error handler in Express, async error propagation",
        "Testing — unit tests with Jest, integration tests, mocking, and code coverage",
        "System design — how would you design a scalable URL shortener or chat app",
        "Git workflows — rebase vs merge, cherry-pick, resolving conflicts, and branch strategies",
        `Candidate's specific project architecture — deep dive into ${extractedProjects.split('\n')[0] || 'their main project'}: tech decisions, challenges, what they'd do differently`
    ];

    const behavioralTopics = [
        "Tell me about a time you had a major conflict with a teammate and how you resolved it",
        "Describe a project that completely failed. What happened and what did you learn?",
        "Tell me about a time you had to learn a completely new technology under a tight deadline",
        "How do you handle receiving harsh critical feedback on your code during a review?",
        "Describe a time you disagreed with your manager's technical decision. What did you do?",
        "Tell me about the most complex bug you ever debugged. Walk me through your process",
        "How do you prioritize tasks when you have multiple deadlines hitting at the same time?",
        "Describe a time you had to explain a complex technical concept to a non-technical stakeholder",
        "Tell me about a time you took ownership of something that wasn't your responsibility",
        "How do you stay updated with new technologies and decide which ones are worth learning?",
        "Describe a situation where you had to collaborate with a very difficult team member",
        "Tell me about a time you had to push back on a feature request from a product manager",
        "How do you approach working in a codebase you've never seen before?",
        "Describe your best teamwork experience — what made that team so effective?",
        "Where do you see yourself in 3 years, and how does this role fit that path?"
    ];

    const prompt = `
You are a senior technical interviewer at a top tech company with 15+ years of hiring experience.
Generate a deeply PERSONALIZED interview preparation report as a JSON object.

ABSOLUTE RULES:
- Return ONLY valid JSON — no markdown, no backticks, no extra text
- Every single answer must be AT LEAST 8-10 sentences with deep technical depth
- Every answer must include SPECIFIC code examples, real-world scenarios, or step-by-step explanations
- Reference the candidate's ACTUAL projects in at least 60% of technical answers
- Behavioral answers MUST strictly follow STAR method with very specific details
- ALL answers including behavioral MUST be plain strings — never return objects or JSON inside answer fields
- Preparation tasks must be HYPER-SPECIFIC with exact resource links, LeetCode problem names, or GitHub repos

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CANDIDATE RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

CANDIDATE'S KEY PROJECTS (reference these heavily):
${extractedProjects}

JOB DESCRIPTION:
${jobDescription}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TECHNICAL QUESTIONS — generate EXACTLY 20 questions IN ORDER.
For each question:
- "question": Ask specifically about the topic, mention candidate's project where relevant
- "intention": What the interviewer is truly testing (2-3 sentences)
- "answer": A COMPLETE model answer (8-10 sentences minimum)

${technicalTopics.map((topic, i) => `Q${i + 1}: ${topic}`).join('\n')}

BEHAVIORAL QUESTIONS — generate EXACTLY 15 questions IN ORDER.
IMPORTANT: "answer" field must be a plain string. Write STAR format as plain text.

${behavioralTopics.map((topic, i) => `B${i + 1}: ${topic}`).join('\n')}

PREPARATION PLAN — generate EXACTLY 14 days.
Each day: 5 HYPER-SPECIFIC tasks.

SKILL GAPS — compare resume vs job description carefully. List 6-8 specific gaps with severity.
MATCH SCORE — calculate 0-100. Be honest and precise.

Return ONLY this JSON — no extra text:
{
  "matchScore": number,
  "title": "exact job title from job description",
  "technicalQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
  ],
  "behavioralQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
  ],
  "skillGaps": [
    { "skill": "...", "severity": "low" | "medium" | "high" }
  ],
  "preparationPlan": [
    { "day": 1, "focus": "...", "tasks": ["...", "...", "...", "...", "..."] }
  ]
}
`;

    const rawText = await callWithFallback(prompt);

    let result;
    try {
        result = JSON.parse(rawText);
    } catch (err) {
        console.error("RAW AI RESPONSE:", rawText);
        throw new Error("Invalid JSON from AI");
    }

    const validated = interviewReportSchema.safeParse(result);
    if (!validated.success) {
        console.warn("Zod validation warnings:", JSON.stringify(validated.error.errors, null, 2));
    }

    const report = {
        matchScore: typeof result.matchScore === 'number' ? result.matchScore : 0,
        title: result.title ?? "N/A",
        technicalQuestions: removeDuplicateQuestions(
            fixArray(result.technicalQuestions, ["question", "intention", "answer"])
        ),
        behavioralQuestions: removeDuplicateQuestions(
            fixArray(result.behavioralQuestions, ["question", "intention", "answer"])
        ),
        skillGaps: fixArray(result.skillGaps, ["skill", "severity"]),
        preparationPlan: fixArray(result.preparationPlan, ["day", "focus", "tasks"])
            .sort((a, b) => a.day - b.day)
    };

    return report;
}

// ── Skill Gap Analysis ────────────────────────────────────────────────────────
async function analyzeSkillGaps({ resume, jobDescription }) {
    const prompt = `
You are an expert career advisor. Analyze this resume against the job description.
Be HONEST about skill gaps. Do not fabricate skills.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON:
{
  "matchingSkills": [
    { "skill": "React", "matchPercentage": 90, "level": "expert" | "intermediate" | "beginner" }
  ],
  "missingSkills": [
    { "skill": "Kubernetes", "priority": "high" | "medium" | "low", "learnTime": "2-3 weeks" }
  ],
  "recommendations": [
    "Complete TypeScript course before applying",
    "Build a project using Docker"
  ],
  "overallMatch": 65,
  "readyToApply": false,
  "timelineToReady": "6-8 weeks"
}
`;

    const rawText = await callWithFallback(prompt);
    const result = JSON.parse(rawText);
    return result;
}

// ── Cover Letter Generator ────────────────────────────────────────────────────
async function generateCoverLetter({ resume, jobDescription, projects }) {
    const prompt = `
You are a professional career writer. Write a cover letter based ONLY on their ACTUAL experience.
DO NOT exaggerate or fabricate skills. Be honest and authentic.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

PROJECTS:
${projects}

Return ONLY valid JSON:
{
  "coverLetter": "full cover letter text (300-400 words)",
  "highlights": ["Key matching skill 1", "Key matching skill 2"],
  "tone": "professional" | "enthusiastic" | "confident",
  "wordCount": 350
}
`;

    const rawText = await callWithFallback(prompt);
    const result = JSON.parse(rawText);
    return result;
}

// ── Resume Optimization ───────────────────────────────────────────────────────
async function optimizeResume({ resume, jobDescription }) {
    const prompt = `
You are an ATS (Applicant Tracking System) expert. Optimize this resume for the job.
DO NOT fabricate experience. Only suggest improvements to existing content.

RESUME:
${resume}

JOB DESCRIPTION:
${jobDescription}

Return ONLY valid JSON:
{
  "atsScore": 75,
  "keywordsFound": ["React", "Node.js"],
  "keywordsMissing": ["TypeScript", "AWS"],
  "formattingIssues": ["Add more quantifiable achievements"],
  "suggestions": [
    "Add metrics to project descriptions",
    "Include TypeScript in skills section"
  ],
  "optimizedSummary": "Improved professional summary text"
}
`;

    const rawText = await callWithFallback(prompt);
    const result = JSON.parse(rawText);
    return result;
}

// ── Voice Answer AI Feedback ──────────────────────────────────────────────────
async function generateVoiceFeedback({ transcript, question }) {
    const safeTranscript = transcript.replace(/"/g, "'").replace(/\n/g, ' ');

    const prompt = `
You are an expert interview coach with 15+ years of experience helping candidates land top tech jobs.
A candidate recorded their answer to an interview question. Evaluate it honestly and constructively.

INTERVIEW QUESTION:
${question}

CANDIDATE'S TRANSCRIBED ANSWER:
${safeTranscript}

Evaluate on these dimensions. Be honest — do NOT give everyone 8+. If the answer is weak, say so.

Return ONLY valid JSON (no markdown, no backticks, no extra text):
{
  "overallScore": 7,
  "clarity": 6,
  "relevance": 8,
  "confidence": 7,
  "technicalDepth": 5,
  "strengths": [
    "Clearly mentioned a specific real example from a past project",
    "Good structure — explained problem before jumping to solution"
  ],
  "improvements": [
    "Technical depth was missing — explain the 'why' behind your choices, not just what you did",
    "Answer was under 60 seconds — aim for 2-3 minutes with more concrete details"
  ],
  "proTip": "End every behavioral answer with a measurable result — numbers and impact make you memorable",
  "transcript": "${safeTranscript}"
}

Scoring guide:
- 9-10: Exceptional, would definitely hire
- 7-8: Good, above average candidate
- 5-6: Average, needs improvement
- 3-4: Below average, major gaps
- 1-2: Very poor answer

Rules:
- strengths: exactly 2-3 specific, actionable points about what was good
- improvements: exactly 2-3 specific, actionable points on how to improve
- proTip: one powerful, specific coaching insight the candidate can apply immediately
- All scores must be integers 1-10
- Be constructive but honest — sugarcoating helps no one
`;

    const rawText = await callWithFallback(prompt);

    let result;
    try {
        result = JSON.parse(rawText);
    } catch (err) {
        throw new Error("AI returned invalid JSON for voice feedback");
    }

    // Sanitize scores
    const clamp = (v) => Math.min(10, Math.max(1, Number(v) || 5));
    result.overallScore   = clamp(result.overallScore);
    result.clarity        = clamp(result.clarity);
    result.relevance      = clamp(result.relevance);
    result.confidence     = clamp(result.confidence);
    result.technicalDepth = clamp(result.technicalDepth);

    if (!Array.isArray(result.strengths))    result.strengths    = ["Good attempt"];
    if (!Array.isArray(result.improvements)) result.improvements = ["Keep practicing"];
    if (!result.proTip)    result.proTip    = "Practice answering out loud daily.";
    if (!result.transcript) result.transcript = safeTranscript;

    return result;
}

module.exports = {
    generateInterviewReport,
    analyzeSkillGaps,
    generateCoverLetter,
    optimizeResume,
    generateVoiceFeedback,
};