const router = require("express").Router();
const contentController = require("../controllers/content.controller");
const {
  isAuthenticate,
  isInstructor,
} = require("../middleware/auth.middleware");

router.get(
  "/add/:id",
  isAuthenticate,
  isInstructor,
  contentController.getAddContent,
);
router.post(
  "/add",
  isAuthenticate,
  isInstructor,
  contentController.postAddContent,
);
router.get(
  "/edit/:id",
  isAuthenticate,
  isInstructor,
  contentController.getEditContent,
);
router.post(
  "/edit",
  isAuthenticate,
  isInstructor,
  contentController.postEditContent,
);
router.post(
  "/delete",
  isAuthenticate,
  isInstructor,
  contentController.deleteContent,
);
router.post(
  "/restore",
  isAuthenticate,
  isInstructor,
  contentController.restoreContent,
);
module.exports = router;
