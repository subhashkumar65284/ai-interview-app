import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

/**
 * Calls the model with a system prompt that forces raw-JSON-only output,
 * then parses and returns that JSON. Throws if the model doesn't comply.
 */
async function callForJSON({ system, prompt, maxTokens = 1024 }) {
  const model = genAI.getGenerativeModel({
    model: MODEL,
    systemInstruction: system,
    generationConfig: {
      maxOutputTokens: maxTokens,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingLevel: "low" },
    },
  });

  const response = await model.generateContent(prompt);
  const text = response.response.text().trim();

  const cleaned = text.replace(/^```json\s*|^```\s*|```$/gm, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`AI service returned non-JSON output: ${text.slice(0, 200)}`);
  }
}

/**
 * Generates a batch of interview questions matched to the session setup.
 */
export async function generateQuestionSet({
  role,
  experienceLevel,
  interviewType,
  topics,
  difficulty,
  questionCount,
}) {
  const system =
    "You are an expert technical interviewer designing interview questions. " +
    "Respond ONLY with raw JSON, no markdown fences, no commentary.";

  const prompt = `Generate ${questionCount} interview questions as a JSON array.
Each item: { "prompt": string, "topic": string, "timeLimitSeconds": number }.

Context:
- Target role: ${role}
- Candidate experience level: ${experienceLevel}
- Interview type: ${interviewType}
- Topics/technologies to draw from: ${topics.join(", ") || "general for the role"}
- Difficulty: ${difficulty}

Rules:
- Questions must be realistic, specific, and appropriate to the role/level/difficulty.
- For "behavioral" type, use STAR-friendly prompts; for "technical", mix conceptual and applied questions.
- Vary topics across the set where multiple topics are given.
- timeLimitSeconds should be 120-180 for behavioral, 180-300 for technical.
- Return ONLY the JSON array, nothing else.`;

  const result = await callForJSON({ system, prompt, maxTokens: 2048 });
  if (!Array.isArray(result)) throw new Error("Expected a JSON array of questions");
  return result;
}

/**
 * Decides whether a follow-up is warranted and generates it if so.
 */
export async function generateFollowUp({ question, answerText, role, experienceLevel }) {
  const system =
    "You are an interviewer deciding whether a candidate's answer needs a probing follow-up. " +
    "Respond ONLY with raw JSON, no markdown fences, no commentary.";

  const prompt = `Original question: "${question}"
Candidate's answer: "${answerText}"
Role: ${role}, Level: ${experienceLevel}

Decide if a follow-up question is warranted (e.g., the answer is vague, incomplete,
surface-level, or invites a natural probing question). Respond with JSON:
{ "shouldFollowUp": boolean, "followUpPrompt": string | null, "reason": string }`;

  return callForJSON({ system, prompt, maxTokens: 768 });
}

/**
 * Evaluates a single answer across technical accuracy, completeness, and clarity,
 * and produces improvement material (ideal answer, missing concepts, rewrite).
 */
export async function evaluateAnswer({ question, answerText, role, experienceLevel, difficulty }) {
  if (!answerText || !answerText.trim()) {
    return {
      technicalAccuracy: 0,
      completeness: 0,
      clarity: 0,
      overallScore: 0,
      feedback: "No answer was submitted for this question.",
      idealAnswer: "",
      missingConcepts: [],
      suggestedImprovedAnswer: "",
    };
  }

  const system =
    "You are an expert interview evaluator. Score fairly and consistently. " +
    "Respond ONLY with raw JSON, no markdown fences, no commentary.";

  const prompt = `Question: "${question}"
Candidate's answer: "${answerText}"
Role: ${role}, Level: ${experienceLevel}, Difficulty: ${difficulty}

Evaluate the answer and respond with JSON exactly in this shape:
{
  "technicalAccuracy": number (0-100),
  "completeness": number (0-100),
  "clarity": number (0-100),
  "overallScore": number (0-100, weighted: 40% accuracy, 35% completeness, 25% clarity),
  "feedback": string (2-4 sentences explaining the scores),
  "idealAnswer": string (a strong model answer, 3-6 sentences),
  "missingConcepts": string[] (key concepts the answer omitted, [] if none),
  "suggestedImprovedAnswer": string (candidate's answer rewritten to include missing concepts)
}`;

  return callForJSON({ system, prompt, maxTokens: 1536 });
}

/**
 * Produces the consolidated session-level report from all evaluated questions.
 */
export async function generateSessionReport({ role, experienceLevel, evaluatedQuestions }) {
  const system =
    "You are summarizing a completed mock interview for the candidate. " +
    "Respond ONLY with raw JSON, no markdown fences, no commentary.";

  const compact = evaluatedQuestions.map((q) => ({
    prompt: q.prompt,
    topic: q.topic,
    skipped: q.skipped,
    overallScore: q.evaluation?.overallScore ?? null,
    feedback: q.evaluation?.feedback ?? "",
  }));

  const prompt = `Role: ${role}, Level: ${experienceLevel}
Per-question results: ${JSON.stringify(compact)}

Produce a session-level report as JSON:
{
  "overallScore": number (0-100, average of question scores, skipped = 0),
  "strengths": string[] (2-4 concrete strengths observed),
  "weaknesses": string[] (2-4 concrete weaknesses observed),
  "improvementSuggestions": string[] (2-4 specific, actionable next steps),
  "consolidatedFeedback": string (a short paragraph summarizing performance)
}`;

  return callForJSON({ system, prompt, maxTokens: 1280 });
}