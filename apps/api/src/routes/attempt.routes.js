const router = require("express").Router();
const { z } = require("zod");
const Test = require("../models/Test");
const Attempt = require("../models/Attempt");

router.post("/:slug/start", async (req, res, next) => {
  try {
    const schema = z.object({
      participantName: z.string().min(2),
      participantEmail: z.string().email().optional().or(z.literal("")),
    });
    const { participantName, participantEmail } = schema.parse(req.body);

    const test = await Test.findOne({ slug: req.params.slug }).lean();
    if (!test) return res.status(404).json({ ok: false, message: "Test not found" });

    const attempt = await Attempt.create({
      testId: test._id,
      participantName,
      participantEmail: participantEmail || "",
      answers: [],
      score: 0,
      submittedAt: null,
    });

    res.json({ ok: true, attemptId: attempt._id });
  } catch (e) {
    next(e);
  }
});

router.post("/:attemptId/submit", async (req, res, next) => {
  try {
    const schema = z.object({
      answers: z.array(
        z.object({
          questionIndex: z.number().int().min(0),
          mcqIndex: z.number().int().nullable().optional(),
          sentenceText: z.string().optional(),
        })
      ),
    });
    const { answers } = schema.parse(req.body);

    const attempt = await Attempt.findById(req.params.attemptId);
    if (!attempt) return res.status(404).json({ ok: false, message: "Attempt not found" });

    const test = await Test.findById(attempt.testId).lean();
    if (!test) return res.status(404).json({ ok: false, message: "Test not found" });

    // Score only MCQ automatically
    let score = 0;
    for (const ans of answers) {
      const q = test.questions[ans.questionIndex];
      if (!q) continue;
      if (q.type === "MCQ" && typeof ans.mcqIndex === "number") {
        if (ans.mcqIndex === q.correctIndex) score += q.marks || 1;
      }
    }

    attempt.answers = answers.map((a) => ({
      questionIndex: a.questionIndex,
      mcqIndex: a.mcqIndex ?? null,
      sentenceText: a.sentenceText ?? "",
    }));
    attempt.score = score;
    attempt.submittedAt = new Date();
    await attempt.save();

    res.json({ ok: true, score, totalMarks: test.totalMarks });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
