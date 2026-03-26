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
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day in the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated")
});

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    // Strict prompt instructing AI to return JSON
    const prompt = `
STRICT JSON ONLY: Generate an interview report in JSON format matching the schema exactly.
Do not include any extra text outside the JSON.

Candidate details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

JSON structure should include:
{
  "matchScore": 0-100,
  "technicalQuestions": [{"question": "...", "intention": "...", "answer": "..."}],
  "behavioralQuestions": [{"question": "...", "intention": "...", "answer": "..."}],
  "skillGaps": [{"skill": "...", "severity": "low|medium|high"}],
  "preparationPlan": [{"day": 1, "focus": "...", "tasks": ["...", "..."]}],
  "title": "Job Title"
}
`;

    // Call AI model
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    });

    // Parse AI response safely
    let result;
    try {
        result = JSON.parse(response.text);
    } catch (err) {
        throw new Error("Failed to parse AI response as JSON: " + err.message);
    }

    // Fallback defaults to avoid undefined fields
    const report = {
        matchScore: result.matchScore ?? 0,
        title: result.title ?? "N/A",
        technicalQuestions: Array.isArray(result.technicalQuestions) ? result.technicalQuestions : [],
        behavioralQuestions: Array.isArray(result.behavioralQuestions) ? result.behavioralQuestions : [],
        skillGaps: Array.isArray(result.skillGaps) ? result.skillGaps : [],
        preparationPlan: Array.isArray(result.preparationPlan) ? result.preparationPlan : []
    };

    return report;
}

module.exports = { generateInterviewReport };