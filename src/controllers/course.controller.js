const userModel = require("../db/models/user.model");
const courseModel = require("../db/models/course.model");
const chooseModel = require("../db/models/choosen.course.model");
const userDataModel = require("../db/models/userData.model");
const auditLog = require("../middleware/audit.helper");
async function getAddCourse(req, res) {
  try {
    res.render("addCourse");
  } catch (err) {
    console.log(err);
  }
}

async function postAddCourse(req, res) {
  try {
    const { name, description, duration, price, instructor, institute } =
      req.body;
    const isCourse = await courseModel.findOne({
      name: name,
      institute: institute,
      instructor: instructor,
      description: description,
    });
    if (isCourse) {
      await auditLog(req, null, "Course Already Exists");
      return res.redirect("/secure/admin?Course_Already_Exists");
    }
    const newCourse = new courseModel({
      name,
      description,
      duration,
      price,
      instructor,
      institute,
    });
    await newCourse.save();
    await auditLog(req, null, "Course Added Successfully");
    res.redirect("/secure/admin?Course_Added_Successfully");
  } catch (err) {
    console.log(err);
  }
}

async function getEditCourse(req, res) {
  try {
    const course = await courseModel.findById(req.params.id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/admin?error_during_update_sir");
    }
    res.render("editCourse", { course });
  } catch (err) {
    console.log(err);
  }
}

async function postEditCourse(req, res) {
  try {
    const { id, name, description, duration, price, instructor, institute } =
      req.body;
    const course = await courseModel.findById(id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/admin?error_during_update_sir");
    }
    course.name = name || course.name;
    course.description = description || course.description;
    course.duration = duration || course.duration;
    course.price = price || course.price;
    course.instructor = instructor || course.instructor;
    course.institute = institute || course.institute;
    await course.save();
    await auditLog(req, null, "Course Updated Successfully");
    res.redirect("/secure/admin?Updated_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_update_sir");
  }
}

async function getDeleteCourse(req, res) {
  try {
    const course = await courseModel.findById(req.body.id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/admin?error_during_delete_sir");
    }
    course.isDeleted = true;
    await course.save();
    await auditLog(req, null, "Course Deleted Successfully");
    res.redirect("/secure/admin?Deleted_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_delete_sir");
  }
}

async function restoreCourse(req, res) {
  try {
    const course = await courseModel.findById(req.body.id);
    if (!course) {
      await auditLog(req, "Course Not Found");
      return res.redirect("/secure/admin?error_during_restore_sir");
    }
    course.isDeleted = false;
    await course.save();
    await auditLog(req, null, "Course Restored Successfully");
    res.redirect("/secure/admin?Restored_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/admin?error_during_restore_sir");
  }
}

async function courseDetails(req, res) {
  try {
    const courses = await courseModel.findById(req.params.id);
    res.render("courseDetails", { course });
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_restore_sir");
  }
}

async function getAddChoose(req, res) {
  try {
    const course = await courseModel.findById(req.body.id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/user?error_during_add_choose_sir");
    }
    res.render("addChoose", { course });
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_add_choose_sir");
  }
}

async function postAddChoose(req, res) {
  try {
    const {
      id,
      status,
      institutedAt,
      startedAt,
      completedAt,
      score,
      feedback,
      duration,
    } = req.body;
    const course = await courseModel.findById(id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/user?error_during_add_choose_sir");
    }
    const choose = new chooseModel.create({
      user: req.user._id,
      course: course._id,
      status: "pending",
      institutedAt: new Date(),
    });
    await choose.save();
    await auditLog(req, "Choose Added Successfully");
    res.redirect("/secure/user?Choose_Added_Successfully");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_add_choose_sir");
  }
}

async function deleteChoose(req, res) {
  try {
    const choose = await chooseModel.findById(req.body.id);
    if (!choose) {
      await auditLog(req, null, "Choose Not Found");
      return res.redirect("/secure/user?error_during_delete_choose_sir");
    }
    choose.isDeleted = true;
    await choose.save();
    await auditLog(req, null, "Choose Deleted Successfully");
    res.redirect("/secure/user?Deleted_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_delete_choose_sir");
  }
}
async function getAllcourses(req, res) {
  try {
    const courses = await courseModel.find();
    res.render("allCourses", { courses });
  } catch (err) {
    console.log(err);
    res.redirect("/secure/user?error_during_restore_sir");
  }
}

module.exports = {
  getAddCourse,
  postAddCourse,
  getEditCourse,
  postEditCourse,
  getDeleteCourse,
  restoreCourse,
  courseDetails,
  getAddChoose,
  deleteChoose,
  getAllcourses,
  postAddChoose,
};
