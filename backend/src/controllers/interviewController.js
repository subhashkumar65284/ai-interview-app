import Interview from "../models/Interview.js";
import {
  generateQuestionSet,
  generateFollowUp,
  evaluateAnswer,
  generateSessionReport,
} from "../services/aiService.js";

export async function createInterview(req, res, next) {
  try {
    const { role, experienceLevel, interviewType, topics, difficulty, questionCount } = req.body;

    if (!role || !experienceLevel || !interviewType || !difficulty || !questionCount) {
      return res.status(400).json({
        message: "role, experienceLevel, interviewType, difficulty, and questionCount are required",
      });
    }

    const generated = await generateQuestionSet({
      role,
      experienceLevel,
      interviewType,
      topics: topics || [],
      difficulty,
      questionCount,
    });

    const questions = generated.slice(0, questionCount).map((q, idx) => ({
      order: idx + 1,
      prompt: q.prompt,
      topic: q.topic || "",
      isFollowUp: false,
      parentQuestionOrder: null,
      timeLimitSeconds: q.timeLimitSeconds || 180,
    }));

    const interview = await Interview.create({
      user: req.userId,
      role,
      experienceLevel,
      interviewType,
      topics: topics || [],
      difficulty,
      questionCount: questions.length,
      questions,
      currentQuestionOrder: 1,
    });

    res.status(201).json({ interview });
  } catch (err) {
    next(err);
  }
}

export async function getInterview(req, res, next) {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.userId });
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    res.json({ interview });
  } catch (err) {
    next(err);
  }
}

export async function listInterviews(req, res, next) {
  try {
    const { type, role, status } = req.query;
    const filter = { user: req.userId };
    if (type) filter.interviewType = type;
    if (role) filter.role = role;
    if (status) filter.status = status;

    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .select("role interviewType difficulty status report.overallScore startedAt completedAt createdAt");

    res.json({ interviews });
  } catch (err) {
    next(err);
  }
}

/**
 * Submits an answer for the given question order. If warranted, injects an
 * AI-generated follow-up question immediately after it, then evaluates the answer.
 */
export async function submitAnswer(req, res, next) {
  try {
    const { answerText, skipped } = req.body;
    const order = Number(req.params.order);

    const interview = await Interview.findOne({ _id: req.params.id, user: req.userId });
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    if (interview.status !== "in_progress") {
      return res.status(400).json({ message: "This interview session has already ended" });
    }

    const question = interview.questions.find((q) => q.order === order);
    if (!question) return res.status(404).json({ message: "Question not found in this session" });

    question.answerText = answerText || "";
    question.skipped = Boolean(skipped);
    question.answeredAt = new Date();

    // Evaluate the answer (skip evaluation entirely for skipped questions).
    if (!question.skipped) {
      const evaluation = await evaluateAnswer({
        question: question.prompt,
        answerText: question.answerText,
        role: interview.role,
        experienceLevel: interview.experienceLevel,
        difficulty: interview.difficulty,
      });
      question.evaluation = evaluation;
    }

    // Decide on a dynamic follow-up (skip for skipped answers).
    // Wrapped in try/catch: if the AI call errors or returns malformed output,
    // we simply continue without a follow-up instead of failing the whole
    // answer submission.
    let insertedFollowUp = null;
    if (!question.skipped && question.answerText.trim() && !question.isFollowUp) {
      try {
        const decision = await generateFollowUp({
          question: question.prompt,
          answerText: question.answerText,
          role: interview.role,
          experienceLevel: interview.experienceLevel,
        });

        if (decision.shouldFollowUp && decision.followUpPrompt) {
          // Shift order of everything after this question to make room.
          interview.questions.forEach((q) => {
            if (q.order > order) q.order += 1;
          });

          insertedFollowUp = {
            order: order + 1,
            prompt: decision.followUpPrompt,
            topic: question.topic,
            isFollowUp: true,
            parentQuestionOrder: order,
            timeLimitSeconds: 120,
            answerText: "",
            skipped: false,
            answeredAt: null,
            evaluation: null,
          };
          interview.questions.push(insertedFollowUp);
          interview.questionCount += 1;
        }
      } catch (followUpErr) {
        console.error("Follow-up generation failed, continuing without one:", followUpErr.message);
      }
    }

    interview.questions.sort((a, b) => a.order - b.order);
    interview.currentQuestionOrder = order + 1;
    await interview.save();

    res.json({ interview, insertedFollowUp });
  } catch (err) {
    next(err);
  }
}

export async function completeInterview(req, res, next) {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user: req.userId });
    if (!interview) return res.status(404).json({ message: "Interview not found" });
    if (interview.status === "completed") {
      return res.json({ interview }); // idempotent
    }

    // Guard against generating a report while a question is still unanswered
    // (e.g. a race where the frontend calls /complete before catching up
    // with a newly-inserted follow-up question).
    const unanswered = interview.questions.some((q) => !q.answeredAt && !q.skipped);
    if (unanswered) {
      return res.status(400).json({
        message: "All questions must be answered or skipped before completing the interview",
      });
    }

    const report = await generateSessionReport({
      role: interview.role,
      experienceLevel: interview.experienceLevel,
      evaluatedQuestions: interview.questions,
    });

    interview.report = report;
    interview.status = "completed";
    interview.completedAt = new Date();
    await interview.save();

    res.json({ interview });
  } catch (err) {
    next(err);
  }
}

export async function abandonInterview(req, res, next) {
  try {
    const interview = await Interview.findOneAndUpdate(
      { _id: req.params.id, user: req.userId, status: "in_progress" },
      { status: "abandoned" },
      { new: true }
    );
    if (!interview) return res.status(404).json({ message: "Interview not found or already ended" });
    res.json({ interview });
  } catch (err) {
    next(err);
  }
}
