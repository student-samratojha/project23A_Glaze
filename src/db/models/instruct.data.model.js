const mongoose = require("mongoose");
const instructDataSchema = new mongoose.Schema(
  {
    experience: { type: String, required: true },
    job: { type: String, required: true },
    education: { type: String, required: true },
    skills: { type: [String], required: true },
    interests: { type: [String], required: true },
    certifications: [
      {
        name: { type: String, default: "" },
        image: { type: String, default: "" },
      },
    ],

    projects: [
      {
        name: { type: String, default: "" },
        description: { type: String, default: "" },
        link: { type: String, default: "" },
        image: { type: String, default: "" },
      },
    ],
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model("InstructorData", instructDataSchema);
