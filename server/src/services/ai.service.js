const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

// Zod schema for interview report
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


// 🔥 FIX FUNCTION (handles ALL errors)
function fixArray(arr, requiredKeys) {
    if (!Array.isArray(arr)) return [];

    return arr.map(item => {

        // 🔥 STRING → OBJECT
        if (typeof item === "string") {
            try {
                item = JSON.parse(item);
            } catch {
                return null;
            }
        }

        // ❌ invalid
        if (typeof item !== "object" || item === null) return null;

        // 🔥 missing keys fill
        requiredKeys.forEach(key => {
            if (item[key] === undefined) {
                if (key === "day") item[key] = 1;
                else if (key === "tasks") item[key] = [];
                else item[key] = "";
            }
        });

        // 🔥 type corrections
        if ("day" in item) item.day = Number(item.day) || 1;

        if ("tasks" in item && !Array.isArray(item.tasks)) {
            item.tasks = [String(item.tasks)];
        }

        if ("severity" in item) {
            if (!["low", "medium", "high"].includes(item.severity)) {
                item.severity = "medium";
            }
        }

        return item;

    }).filter(item => item !== null);
}


async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

    const prompt = `
STRICT JSON ONLY: Generate an interview report in JSON format matching the schema exactly.
Do not include any extra text outside JSON.

IMPORTANT:
- Arrays MUST contain OBJECTS (not strings)
- DO NOT return stringified objects

Candidate details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

Expected JSON:
{
  "matchScore": 0-100,
  "technicalQuestions": [{"question": "", "intention": "", "answer": ""}],
  "behavioralQuestions": [{"question": "", "intention": "", "answer": ""}],
  "skillGaps": [{"skill": "", "severity": "low|medium|high"}],
  "preparationPlan": [{"day": 1, "focus": "", "tasks": ["", ""]}],
  "title": ""
}
`;

    const response = await ai.models.generateContent({
        model: "gemini-2.0-flash", // ✅ stable model
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    });

    let result;

    try {
        result = JSON.parse(response.text);
    } catch (err) {
        console.log("RAW AI RESPONSE:", response.text);
        throw new Error("Invalid JSON from AI");
    }

    // 🔥 FINAL SAFE DATA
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