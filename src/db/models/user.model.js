const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "user", "instructor"], default: "user" },
    isDeleted: { type: Boolean, default: false },
    userData: { type: mongoose.Schema.Types.ObjectId, ref: "UserData" },
    instructorData: { type: mongoose.Schema.Types.ObjectId, ref: "InstructorData" },
    
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model("User", userSchema);
