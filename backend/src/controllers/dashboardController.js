import Interview from "../models/Interview.js";

export async function getDashboardSummary(req, res, next) {
  try {
    const completed = await Interview.find({ user: req.userId, status: "completed" }).sort({
      completedAt: -1,
    });

    const totalInterviews = completed.length;
    const scores = completed.map((i) => i.report?.overallScore).filter((s) => typeof s === "number");
    const averageScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    const bestScore = scores.length ? Math.max(...scores) : null;

    const recentInterviews = completed.slice(0, 5).map((i) => ({
      id: i._id,
      role: i.role,
      interviewType: i.interviewType,
      difficulty: i.difficulty,
      overallScore: i.report?.overallScore ?? null,
      completedAt: i.completedAt,
    }));

    // Topic-wise aggregation across all answered, evaluated questions.
    const topicScores = new Map(); // topic -> { total, count }
    for (const interview of completed) {
      for (const q of interview.questions) {
        if (!q.topic || !q.evaluation || typeof q.evaluation.overallScore !== "number") continue;
        const entry = topicScores.get(q.topic) || { total: 0, count: 0 };
        entry.total += q.evaluation.overallScore;
        entry.count += 1;
        topicScores.set(q.topic, entry);
      }
    }

    const topicAverages = Array.from(topicScores.entries()).map(([topic, { total, count }]) => ({
      topic,
      averageScore: Math.round(total / count),
      sampleSize: count,
    }));

    const strongTopics = [...topicAverages].sort((a, b) => b.averageScore - a.averageScore).slice(0, 5);
    const weakTopics = [...topicAverages]
      .filter((t) => t.averageScore < 65)
      .sort((a, b) => a.averageScore - b.averageScore)
      .slice(0, 5);

    const progressOverview = completed
      .slice()
      .reverse()
      .map((i) => ({
        date: i.completedAt,
        overallScore: i.report?.overallScore ?? null,
      }));

    res.json({
      totalInterviews,
      averageScore,
      bestScore,
      recentInterviews,
      strongTopics,
      weakTopics,
      progressOverview,
    });
  } catch (err) {
    next(err);
  }
}
