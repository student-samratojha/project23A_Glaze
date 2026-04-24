const router = require("express").Router();
const secureController = require("../controllers/secure.controller");
const {
  isAuthenticate,
  isAdmin,
  isUser,
  isInstructor,
} = require("../middleware/auth.middleware");
router.get(
  "/admin",
  isAuthenticate,
  isAdmin,
  secureController.getAdminDashboard,
);
router.get("/user", isAuthenticate, isUser, secureController.getUserDashboard);
router.get(
  "/instructor",
  isAuthenticate,
  isInstructor,
  secureController.getInstructorDashboard,
);
router.post("/delete", isAuthenticate, isAdmin, secureController.deleteUser);
router.post("/restore", isAuthenticate, isAdmin, secureController.restoreUser);
router.get("/edit", isAuthenticate, isUser, secureController.getEditUser);
router.post("/edit", isAuthenticate, isUser, secureController.postEditUser);
router.get(
  "/create",
  isAuthenticate,
  isAdmin,
  secureController.getCreateInstructor,
);
router.post(
  "/create",
  isAuthenticate,
  isAdmin,
  secureController.postCreateInstructor,
);
router.get(
  "/editInstructor",
  isAuthenticate,
  isInstructor,
  secureController.getEditInstructor,
);
router.post(
  "/editInstructor",
  isAuthenticate,
  isInstructor,
  secureController.postEditInstructor,
);

module.exports = router;
