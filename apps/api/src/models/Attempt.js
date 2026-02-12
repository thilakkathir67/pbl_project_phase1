const mongoose = require("mongoose");

const AnswerSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true },
    mcqIndex: { type: Number, default: null },
    sentenceText: { type: String, default: "" },
  },
  { _id: false }
);

const AttemptSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "Test", required: true },
    participantName: { type: String, required: true },
    participantEmail: { type: String, default: "" },
    answers: { type: [AnswerSchema], default: [] },
    score: { type: Number, default: 0 },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attempt", AttemptSchema);
