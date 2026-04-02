const Groq = require("groq-sdk");
const { z } = require("zod");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// ✅ Zod schema — same as before
const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job description"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum(["low", "medium", "high"]).describe("The severity of this skill gap")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan"),
        tasks: z.array(z.string()).describe("Tasks to be done on this day")
    })).describe("A day-wise preparation plan"),
    title: z.string().describe("The title of the job")
});


// 🔥 FIX FUNCTION
function fixArray(arr, requiredKeys) {
    if (!Array.isArray(arr)) return [];

    return arr.map(item => {

        if (typeof item === "string") {
            try { item = JSON.parse(item); }
            catch { return null; }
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
    }).filter(item => item !== null);
}


async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    // ✅ Schema ki description prompt mein inject karo
    const schemaDescription = `
{
  "matchScore": number (0-100) — how well candidate matches job,
  "title": string — job title,
  "technicalQuestions": array of objects:
    - "question": string — technical question for interview
    - "intention": string — why interviewer asks this
    - "answer": string — how to answer, what points to cover, approach
  "behavioralQuestions": array of objects:
    - "question": string — behavioral question for interview  
    - "intention": string — why interviewer asks this
    - "answer": string — how to answer, what points to cover, approach
  "skillGaps": array of objects:
    - "skill": string — skill candidate is lacking
    - "severity": "low" | "medium" | "high"
  "preparationPlan": array of objects:
    - "day": number — day number starting from 1
    - "focus": string — main focus of this day
    - "tasks": array of strings — tasks to do this day
}`;

    const prompt = `
You are an expert interview coach. Analyze the candidate's profile and generate a detailed interview report.

STRICT RULES:
- Return ONLY valid JSON, no extra text
- Arrays must contain OBJECTS only, not strings
- Give detailed, helpful answers in the "answer" field
- Minimum 5 technical questions, 5 behavioral questions
- Preparation plan should be at least 7 days

Candidate Resume:
${resume}

Candidate Self Description:
${selfDescription}

Job Description:
${jobDescription}

Return JSON in this exact format:
${schemaDescription}
`;

    const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 4096,
        temperature: 0.7, // ✅ Better quality answers
    });

    const rawText = response.choices[0].message.content;

    let result;
    try {
        result = JSON.parse(rawText);
    } catch (err) {
        console.log("RAW AI RESPONSE:", rawText);
        throw new Error("Invalid JSON from AI");
    }

    // ✅ Zod se validate karo
    const validated = interviewReportSchema.safeParse(result);
    if (!validated.success) {
        console.warn("Zod validation warnings:", validated.error.errors);
        // Warning hai, hard crash nahi — fixArray handle kar lega
    }

    const report = {
        matchScore: result.matchScore ?? 0,
        title: result.title ?? "N/A",
        technicalQuestions: fixArray(result.technicalQuestions, ["question", "intention", "answer"]),
        behavioralQuestions: fixArray(result.behavioralQuestions, ["question", "intention", "answer"]),
        skillGaps: fixArray(result.skillGaps, ["skill", "severity"]),
        preparationPlan: fixArray(result.preparationPlan, ["day", "focus", "tasks"])
    };

    return report;
}

module.exports = { generateInterviewReport };
