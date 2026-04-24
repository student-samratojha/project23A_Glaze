const mongoose = require("mongoose");
const chooseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    status: { type: String, required: true },
    institutedAt: { type: Date },
    startedAt: { type: Date },
    completedAt: { type: Date },
    score: { type: Number },
    feedback: { type: String },
    duration: { type: Number },
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model("Choose", chooseSchema);
