const contentModel = require("../db/models/content.model");
const auditLog = require("../middleware/audit.helper");
async function getAddContent(req, res) {
  try {
    const course = await courseModel.findById(req.params.id);
    if (!course) {
      await auditLog(req, null, "Course Not Found");
      return res.redirect("/secure/instructor?error_during_add_content_sir");
    }
    res.render("addContent", { course });
  } catch (err) {
    console.log(err);
  }
}

async function postAddContent(req, res) {
  try {
    const { title, description, course, images, videos, link } = req.body;
    const isContent = await contentModel.findOne({
      title: title,
      course: course,
      instructorBy: req.user._id,
    });
    if (isContent) {
      await auditLog(req, null, "Content Already Exists");
      return res.redirect("/secure/instructor?Content_Already_Exists");
    }

    const content = new contentModel({
      title,
      description,
      course,
      instructorBy: req.user._id,
      images: images?.split(","),
      videos: videos?.split(","),
      link,
    });
    await content.save();
    await auditLog(req, null, "Content Added Successfully");
    res.redirect("/secure/instructor?Content_Added_Successfully");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_add_content_sir");
  }
}

async function getEditContent(req, res) {
  try {
    const content = await contentModel.findById(req.params.id);
    if (!content) {
      await auditLog(req, null, "Content Not Found");
      return res.redirect("/secure/instructor?error_during_update_content_sir");
    }
    res.render("editContent", { content });
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_update_content_sir");
  }
}

async function postEditContent(req, res) {
  try {
    const { id, description, images, videos, link } = req.body;
    const content = await contentModel.findById(id);
    if (!content) {
      await auditLog(req, null, "Content Not Found");
      return res.redirect("/secure/instructor?error_during_update_content_sir");
    }
    content.description = description || content.description;
    content.images = images?.split(",") || content.images;
    content.videos = videos?.split(",") || content.videos;
    content.link = link || content.link;
    await content.save();
    await auditLog(req, null, "Content Updated Successfully");
    res.redirect("/secure/instructor?Updated_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_update_content_sir");
  }
}

async function deleteContent(req, res) {
  try {
    const content = await contentModel.findById(req.body.id);
    if (!content) {
      await auditLog(req, null, "Content Not Found");
      return res.redirect("/secure/instructor?error_during_delete_content_sir");
    }
    if (content.instructorBy != req.user._id) {
      await auditLog(req, null, "Unauthorised-Failed to delete Content");
      return res.redirect("/secure/instructor?error_during_delete_content_sir");
    }
    content.isDeleted = true;
    await content.save();
    await auditLog(req, null, "Content Deleted Successfully");
    res.redirect("/secure/instructor?Deleted_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_delete_content_sir");
  }
}

async function restoreContent(req, res) {
  try {
    const content = await contentModel.findById(req.body.id);
    if (!content) {
      await auditLog(req, null, "Content Not Found");
      return res.redirect(
        "/secure/instructor?error_during_restore_content_sir",
      );
    }
    if (content.instructorBy != req.user._id) {
      await auditLog(req, null, "Unauthorised-Failed to restore Content");
      return res.redirect(
        "/secure/instructor?error_during_restore_content_sir",
      );
    }
    content.isDeleted = false;
    await content.save();
    await auditLog(req, null, "Content Restored Successfully");
    res.redirect("/secure/instructor?Restored_Sir");
  } catch (err) {
    console.log(err);
    res.redirect("/secure/instructor?error_during_restore_content_sir");
  }
}

module.exports = {
  getAddContent,
  postAddContent,
  getEditContent,
  postEditContent,
  deleteContent,
  restoreContent,
};