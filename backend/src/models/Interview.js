import mongoose from "mongoose";

const evaluationSchema = new mongoose.Schema(
  {
    technicalAccuracy: { type: Number, min: 0, max: 100 },
    completeness: { type: Number, min: 0, max: 100 },
    clarity: { type: Number, min: 0, max: 100 },
    overallScore: { type: Number, min: 0, max: 100 },
    feedback: { type: String, default: "" },
    idealAnswer: { type: String, default: "" },
    missingConcepts: [{ type: String }],
    suggestedImprovedAnswer: { type: String, default: "" },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    prompt: { type: String, required: true },
    topic: { type: String, default: "" },
    isFollowUp: { type: Boolean, default: false },
    parentQuestionOrder: { type: Number, default: null },
    timeLimitSeconds: { type: Number, default: 180 },
    answerText: { type: String, default: "" },
    skipped: { type: Boolean, default: false },
    answeredAt: { type: Date, default: null },
    evaluation: { type: evaluationSchema, default: null },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    // Setup
    role: { type: String, required: true },
    experienceLevel: { type: String, enum: ["entry", "mid", "senior"], required: true },
    interviewType: {
      type: String,
      enum: ["technical", "behavioral", "resume"],
      required: true,
    },
    topics: [{ type: String }],
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    questionCount: { type: Number, required: true },

    // Flow state
    status: {
      type: String,
      enum: ["in_progress", "completed", "abandoned"],
      default: "in_progress",
    },
    questions: [questionSchema],
    currentQuestionOrder: { type: Number, default: 1 },

    // Report (populated on completion)
    report: {
      overallScore: { type: Number, default: null },
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      improvementSuggestions: [{ type: String }],
      consolidatedFeedback: { type: String, default: "" },
    },

    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Interview", interviewSchema);
