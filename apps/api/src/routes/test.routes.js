const router = require("express").Router();
const { z } = require("zod");
const { nanoid } = require("nanoid");
const Test = require("../models/Test");
const Attempt = require("../models/Attempt");
const { authRequired, authOptional } = require("../middleware/auth");


router.post("/", authOptional,async (req, res, next) => {
  try {
    const schema = z.object({
      ownerId: z.string().nullable().optional(),
      name: z.string().min(2),
      description: z.string().optional().default(""),
      durationMinutes: z.number().int().min(1).max(600),
      totalMarks: z.number().int().min(1).max(10000),
      questionType: z.enum(["MCQ", "SENTENCE", "MIXED"]),
      questions: z.array(
        z.object({
          type: z.enum(["MCQ", "SENTENCE"]),
          prompt: z.string().min(1),
          options: z.array(z.string()).optional(),
          correctIndex: z.number().int().optional(),
          marks: z.number().int().min(1).max(100).optional(),
          explanation: z.string().optional(),
          source: z.enum(["MANUAL", "AI"]).optional(),
        })
      ),
    });

    const payload = schema.parse(req.body);

    const slug = nanoid(10);
    const test = await Test.create({
  ownerId: req.user?.userId || null,
  slug,
  name: payload.name,
  description: payload.description || "",
  durationMinutes: payload.durationMinutes,
  totalMarks: payload.totalMarks,
  questionType: payload.questionType,
  questions: payload.questions,
});


    res.json({ ok: true, test: { id: test._id, slug: test.slug } });
  } catch (e) {
    next(e);
  }
});
router.get("/my", authRequired, async (req, res, next) => {
  try {
    const tests = await Test.find({ ownerId: req.user.userId })
      .sort({ createdAt: -1 })
      .select("name slug createdAt durationMinutes totalMarks questionType")
      .lean();

    res.json({ ok: true, tests });
  } catch (e) {
    next(e);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const test = await Test.findOne({ slug: req.params.slug }).lean();
    if (!test) return res.status(404).json({ ok: false, message: "Test not found" });

    // Public view: hide correct answers
    const publicQuestions = test.questions.map((q) => ({
      type: q.type,
      prompt: q.prompt,
      options: q.options || [],
      marks: q.marks || 1,
      source: q.source || "MANUAL",
    }));

    res.json({
      ok: true,
      test: {
        id: test._id,
        slug: test.slug,
        name: test.name,
        description: test.description,
        durationMinutes: test.durationMinutes,
        totalMarks: test.totalMarks,
        questionType: test.questionType,
        questions: publicQuestions,
      },
    });
  } catch (e) {
    next(e);
  }
});

router.get("/:slug/analytics", authRequired, async (req, res, next) => {
  try {
    const test = await Test.findOne({ slug: req.params.slug }).lean();
    if (!test) return res.status(404).json({ ok: false, message: "Test not found" });

    if (!test.ownerId || String(test.ownerId) !== String(req.user.userId)) {
      return res.status(403).json({ ok: false, message: "Forbidden" });
    }

    const attempts = await Attempt.find({ testId: test._id, submittedAt: { $ne: null } })
      .sort({ submittedAt: -1 })
      .lean();

    const scores = attempts.map((a) => a.score);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

    // Question-wise analysis: count correct for MCQ only (since sentence needs manual evaluation)
    const qStats = test.questions.map((q, idx) => {
      if (q.type !== "MCQ") return { index: idx, type: q.type, correctRate: null };
      const total = attempts.length || 0;
      let correct = 0;
      for (const at of attempts) {
        const ans = at.answers.find((x) => x.questionIndex === idx);
        if (ans && ans.mcqIndex === q.correctIndex) correct++;
      }
      return { index: idx, type: q.type, correctRate: total ? correct / total : 0 };
    });

    res.json({
      ok: true,
      analytics: {
        participants: attempts.map((a) => ({
          id: a._id,
          name: a.participantName,
          email: a.participantEmail,
          score: a.score,
          submittedAt: a.submittedAt,
        })),
        averageScore: avg,
        questionStats: qStats,
      },
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
