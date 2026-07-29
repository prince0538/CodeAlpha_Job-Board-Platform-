const router = require("express").Router();

const {
  applyForJob,
  getMyApplications,
  getApplicants,
  updateApplicationStatus,
} = require("../controller/application");

const protect = require("../middlewares/auth");
const authorize = require("../middlewares/role");
const upload  = require("../middlewares/multer");

router.post(
  "/app",
  protect,
  authorize("candidate"),
  upload.single("resume"),
  applyForJob,
);

router.get(
  "/my-applications",
  protect,
  authorize("candidate"),
  getMyApplications,
);

router.get("/job/:jobId", protect, authorize("employer"), getApplicants);

router.put(
  "/:id/status",
  protect,
  authorize("employer"),
  updateApplicationStatus,
);

module.exports = router;
