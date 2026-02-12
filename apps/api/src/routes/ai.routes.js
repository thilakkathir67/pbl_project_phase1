const router = require("express").Router();
const { z } = require("zod");

function mockQuestions({ count, difficulty, topic, questionType }) {
  const base = `${topic} (${difficulty})`;
  const out = [];
  for (let i = 1; i <= count; i++) {
    const t = questionType === "MIXED" ? (i % 2 === 0 ? "SENTENCE" : "MCQ") : questionType;
    if (t === "MCQ") {
      out.push({
        type: "MCQ",
        prompt: `(${i}) ${base}: Choose the correct option.`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: (i - 1) % 4,
        marks: 1,
        explanation: "Mock explanation",
        source: "AI",
      });
    } else {
      out.push({
        type: "SENTENCE",
        prompt: `(${i}) ${base}: Explain briefly in 2-3 lines.`,
        marks: 2,
        explanation: "",
        source: "AI",
      });
    }
  }
  return out;
}

router.post("/generate", async (req, res, next) => {
  try {
    const schema = z.object({
      count: z.number().int().min(1).max(50),
      difficulty: z.enum(["easy", "medium", "hard"]),
      topic: z.string().min(2),
      questionType: z.enum(["MCQ", "SENTENCE", "MIXED"]),
    });

    const payload = schema.parse(req.body);

    // TODO: plug OpenAI/Gemini here. For now: deterministic mock.
    const questions = mockQuestions(payload);

    res.json({ ok: true, questions });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
