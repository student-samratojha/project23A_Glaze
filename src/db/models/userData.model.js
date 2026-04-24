const mongoose = require("mongoose");

const userDataSchema = new mongoose.Schema(
  {
    age: { type: Number },

    profilePic: { type: String, default: "" },

    bio: { type: String, default: "" },

    education: { type: String, default: "" },

    experience: { type: String, default: "" },

    skills: { type: [String], default: [] },

    interests: { type: String, default: "" },
isDeleted:{type:Boolean,default:false},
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
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("UserData", userDataSchema);
