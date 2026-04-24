const userModel = require("../db/models/user.model");
const courseModel = require("../db/models/course.model");
const chooseModel = require("../db/models/choosen.course.model");
const userDataModel = require("../db/models/userData.model");
const auditModel = require("../db/models/audit.model");
const contentModel = require("../db/models/content.model");
const instructorModel = require("../db/models/instruct.data.model");
const auditLog = require("../middleware/audit.helper");
async function getAdminDashboard(req, res) {
  try {
    const users = await userModel.find({ role: "user" }).populate("userData");
    const instructors = await userModel
      .find({ role: "instructor" })
      .populate("instructorData");
    const content = await contentModel
      .find()
      .populate("course")
      .populate("instructorBy");
    const courses = await courseModel.find().populate("user");
    const chooses = await chooseModel
      .find()
      .populate("user")
      .populate("course");
    const audits = await auditModel
      .find()
      .limit(10)
      .sort({ createdAt: -1 })
      .populate("user");
    res.render("adminDashboard", {
      users,
      courses,
      chooses,
      instructors,
      content,
      audits,
      admin: req.user,
    });
  } catch (err) {
    console.log(err);
  }
}

async function getUserDashboard(req, res) {
  try {
    const chooses = await chooseModel
      .find({ user: req.user._id })
      .populate("course");
    const user = await userModel.findById(req.user._id).populate("userData");
    res.render("userDashboard", { chooses, user });
  } catch (err) {
    console.log(err);
    res.send("error_Occured_Sir");
  }
}

async function getInstructorDashboard(req, res) {
  try {
    const instructor = await userModel
      .findById(req.user._id)
      .populate("instructorData");
    const courses = await courseModel.find({ instructor: req.user._id });
    res.render("instructorDashboard", { courses, instructor });
  } catch (err) {
    console.log(err);
    res.send("error_Occured_Sir");
  }
}

async function getEditUser(req, res) {
  try {
    const user = await userModel.findById(req.user._id).populate("userData");
    if (!user) {
      await auditLog(req, user, "User Not Found");
      return res.redirect("/secure/user?error_during_update_sir");
    }
    res.render("editUser", { user });
  } catch (err) {
    console.log(err);
  }
}

async function postEditUser(req, res) {
  try {
    const {
      age,
      profilePic,
      bio,
      education,
      experience,
      skills,
      interests,
      certifications,
      projects,
    } = req.body;

    const user = await userModel.findById(req.user._id);

    if (!user) {
      await auditLog(req, null, "User Not Found");
      return res.redirect("/secure/user?error_during_update_sir");
    }

    // ✅ skills → string to array
    const skillsArray = skills ? skills.split(",").map((s) => s.trim()) : [];

    // ✅ interests (NOTE: schema me string hai)
    const interestsValue = interests ? interests.trim() : "";

    // ✅ certifications → object array
    // format: name|img,name|img
    const certificationsArray = certifications
      ? certifications.split(",").map((cert) => {
          const [name, image] = cert.split("|");
          return {
            name: name?.trim() || "",
            image: image?.trim() || "",
          };
        })
      : [];

    // ✅ projects → object array
    // format: name|desc|link|img
    const projectsArray = projects
      ? projects.split(",").map((proj) => {
          const [name, description, link, image] = proj.split("|");
          return {
            name: name?.trim() || "",
            description: description?.trim() || "",
            link: link?.trim() || "",
            image: image?.trim() || "",
          };
        })
      : [];

    const profileData = {
      age: age || null,
      profilePic: profilePic || "",
      bio: bio || "",
      education: education || "",
      experience: experience || "",
      skills: skillsArray,
      interests: interestsValue,
      certifications: certificationsArray,
      projects: projectsArray,
    };

    if (user.userData) {
      await userDataModel.findByIdAndUpdate(user.userData, profileData);
    } else {
      const newUserDetails = await userDataModel.create(profileData);
      user.userData = newUserDetails._id;
      await user.save();
    }

    await auditLog(req, user, "User Updated Successfully");

    res.redirect("/secure/user?Updated_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_update_sir");
  }
}

async function deleteUser(req, res) {
  try {
    const user = await userModel.findById(req.body.id);
    if (!user) {
      await auditLog(req, user, "User Not Found");
      return res.redirect("/secure/admin?error_during_delete_sir");
    }
    user.isDeleted = true;
    await user.save();
    await userDataModel.findByIdAndUpdate(
      user.userData,
      { isDeleted: true },
      { new: true },
    );
    await auditLog(req, user, "User Deleted Successfully");
    res.redirect("/secure/admin?Deleted_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_delete_sir");
  }
}

async function restoreUser(req, res) {
  try {
    const user = await userModel.findById(req.body.id);
    if (!user) {
      await auditLog(req, user, "User Not Found");
      return res.redirect("/secure/admin?error_during_restore_sir");
    }
    user.isDeleted = false;
    await user.save();
    await userDataModel.findByIdAndUpdate(
      user.userData,
      { isDeleted: false },
      { new: true },
    );
    await auditLog(req, user, "User Restored Successfully");
    res.redirect("/secure/admin?Restored_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_restore_sir");
  }
}

async function getCreateInstructor(req, res) {
  try {
    res.render("createInstructor");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_create_instructor_sir");
  }
}
async function postCreateInstructor(req, res) {
  try {
    const { name, email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (user) {
      await auditLog(req, user, "Instructor Already Exists");
      return res.redirect("/secure/admin?Instructor_Already_Exists");
    }
    const newUser = new userModel({
      name,
      email,
      password,
      role: "instructor",
    });
    await newUser.save();
    await auditLog(req, null, "Instructor Added Successfully");
    res.redirect("/secure/admin?Instructor_Added_Successfully");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_create_instructor_sir");
  }
}
async function getEditInstructor(req, res) {
  try {
    const instructor = await userModel
      .findById(req.user._id)
      .populate("instructorData");
    if (!instructor) {
      await auditLog(req, null, "Instructor Not Found");
      return res.redirect("/secure/instructor?error_during_update_sir");
    }
    res.render("editInstructor", { instructor });
  } catch (err) {
    console.log(err);
  }
}
async function postEditInstructor(req, res) {
  try {
    const {
      experience,
      education,
      skills,
      interests,
      job,
      certifications,
      projects,
    } = req.body;

    const instructorUser = await userModel.findById(req.user._id);

    if (!instructorUser) {
      await auditLog(req, null, "Instructor Not Found");
      return res.redirect("/secure/instructor?error_during_update_sir");
    }

    // ✅ Skills & interests array
    const skillsArray = skills ? skills.split(",").map((s) => s.trim()) : [];
    const interestsArray = interests
      ? interests.split(",").map((i) => i.trim())
      : [];

    // ✅ Certifications → object array
    // Expecting format: name1|img1,name2|img2
    const certificationsArray = certifications
      ? certifications.split(",").map((cert) => {
          const [name, image] = cert.split("|");
          return {
            name: name?.trim() || "",
            image: image?.trim() || "",
          };
        })
      : [];

    // ✅ Projects → object array
    // Expecting format: name|desc|link|img,name|desc|link|img
    const projectsArray = projects
      ? projects.split(",").map((proj) => {
          const [name, description, link, image] = proj.split("|");
          return {
            name: name?.trim() || "",
            description: description?.trim() || "",
            link: link?.trim() || "",
            image: image?.trim() || "",
          };
        })
      : [];

    const instructorDataPayload = {
      experience,
      education,
      job,
      skills: skillsArray,
      interests: interestsArray,
      certifications: certificationsArray,
      projects: projectsArray,
      instruct: instructorUser._id,
    };

    if (instructorUser.instructorData) {
      await instructorModel.findByIdAndUpdate(
        instructorUser.instructorData,
        instructorDataPayload,
      );
    } else {
      const newInstructorData = await instructorModel.create(
        instructorDataPayload,
      );
      instructorUser.instructorData = newInstructorData._id;
      await instructorUser.save();
    }

    await auditLog(req, null, "Instructor Updated Successfully");

    res.redirect("/secure/instructor?Updated_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_update_sir");
  }
}
module.exports = {
  getAdminDashboard,
  getUserDashboard,
  getEditUser,
  postEditUser,
  getInstructorDashboard,
  getCreateInstructor,
  postCreateInstructor,
  getEditInstructor,
  postEditInstructor,
  deleteUser,
  restoreUser,
};
