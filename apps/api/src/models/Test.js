const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["MCQ", "SENTENCE"], required: true },
    prompt: { type: String, required: true },
    options: [{ type: String }],
    correctIndex: { type: Number },
    marks: { type: Number, default: 1 },
    explanation: { type: String },
    source: { type: String, enum: ["MANUAL", "AI"], default: "MANUAL" },
  },
  { _id: false }
);

const TestSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    slug: { type: String, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    durationMinutes: { type: Number, required: true },
    totalMarks: { type: Number, required: true },
    questionType: { type: String, enum: ["MCQ", "SENTENCE", "MIXED"], required: true },
    questions: { type: [QuestionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Test", TestSchema);
