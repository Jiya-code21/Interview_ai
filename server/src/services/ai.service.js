const Groq = require("groq-sdk");
const { z } = require("zod");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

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
        if (inProjects && line.trim().length > 10) {
            projectLines.push(line.trim());
        }
        if (projectLines.length >= 8) break;
    }
    return projectLines.length > 0 ? projectLines.join('\n') : resume.slice(0, 500);
}

// ── Main Function ─────────────────────────────────────────────────────────────
async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const extractedProjects = extractProjects(resume);

    // ── TECHNICAL QUESTION TOPICS (20 fixed slots — no repetition possible) ──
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

    // ── BEHAVIORAL QUESTION TOPICS (15 fixed slots) ───────────────────────────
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
Generate a PERSONALIZED interview preparation report as a JSON object.

ABSOLUTE RULES:
- Return ONLY valid JSON — no markdown, no backticks, no extra text
- Every answer must be 6-8 sentences minimum with specific examples and technical depth
- Reference the candidate's ACTUAL projects wherever possible
- Behavioral answers MUST follow STAR method (Situation → Task → Action → Result)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CANDIDATE RESUME:
${resume}

CANDIDATE SELF DESCRIPTION:
${selfDescription}

CANDIDATE'S KEY PROJECTS (reference these in questions):
${extractedProjects}

JOB DESCRIPTION:
${jobDescription}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TECHNICAL QUESTIONS — generate EXACTLY 20 questions, one for each topic below IN ORDER.
Each question must be SPECIFICALLY about that topic. Do NOT swap or skip topics.

${technicalTopics.map((topic, i) => `Q${i + 1}: ${topic}`).join('\n')}

BEHAVIORAL QUESTIONS — generate EXACTLY 15 questions, one for each topic below IN ORDER.
${behavioralTopics.map((topic, i) => `B${i + 1}: ${topic}`).join('\n')}

PREPARATION PLAN — generate EXACTLY 14 days.
Each day must have 4-5 tasks that are HYPER-SPECIFIC:
❌ BAD task: "Review React.js syntax and basics"
❌ BAD task: "Read articles on Node.js best practices"
✅ GOOD task: "Build a custom useDebounce hook from scratch, test it on a search input — reference: react.dev/reference/react/useCallback"
✅ GOOD task: "Implement JWT refresh token rotation in Express with httpOnly cookies — follow: OWASP Authentication Cheat Sheet"
✅ GOOD task: "Solve 3 array problems on LeetCode (Two Sum, Maximum Subarray, Best Time to Buy/Sell Stock)"
✅ GOOD task: "Write Jest unit tests for your Express routes with supertest — cover happy path + error cases"

Day themes (follow in order):
Day 1: JavaScript fundamentals deep dive
Day 2: React hooks and performance
Day 3: Node.js + Express internals
Day 4: MongoDB + database design
Day 5: Authentication and security
Day 6: REST API + GraphQL
Day 7: System design basics
Day 8: Testing strategies
Day 9: Git + DevOps basics
Day 10: DSA — arrays and strings (LeetCode)
Day 11: DSA — trees and graphs (LeetCode)
Day 12: Mock technical interview simulation
Day 13: Behavioral question practice (STAR method)
Day 14: Final review + confidence building

SKILL GAPS — analyze resume vs job description and list 5-8 real gaps with severity.

MATCH SCORE — calculate 0-100 based on how well candidate's resume matches the job description.

Return this exact JSON structure:
{
  "matchScore": number,
  "title": "job title string",
  "technicalQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
    // exactly 20 items
  ],
  "behavioralQuestions": [
    { "question": "...", "intention": "...", "answer": "..." }
    // exactly 15 items
  ],
  "skillGaps": [
    { "skill": "...", "severity": "low" | "medium" | "high" }
  ],
  "preparationPlan": [
    { "day": 1, "focus": "...", "tasks": ["...", "...", "...", "...", "..."] }
    // exactly 14 items
  ]
}
`;

    const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 8192,
        temperature: 0.4, // Lower = more focused, less hallucination
    });

    const rawText = response.choices[0].message.content;

    let result;
    try {
        result = JSON.parse(rawText);
    } catch (err) {
        console.error("RAW AI RESPONSE:", rawText);
        throw new Error("Invalid JSON from AI");
    }

    // Validate with Zod
    const validated = interviewReportSchema.safeParse(result);
    if (!validated.success) {
        console.warn("Zod validation warnings:", JSON.stringify(validated.error.errors, null, 2));
    }

    // Build final report with deduplication safety net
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
            .sort((a, b) => a.day - b.day) // Ensure days are in order
    };

    return report;
}

module.exports = { generateInterviewReport };