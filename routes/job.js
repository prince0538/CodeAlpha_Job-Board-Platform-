const router = require("express").Router();

const {
  createJob,
  getAllJobs,
  getSingleJob,
  updateJob,
  deleteJob,
} = require("../controller/job");

const authorize = require("../middlewares/role");
const protect = require("../middlewares/auth");

router.post("/create", protect, authorize("employer"), createJob);

router.get("/", getAllJobs);

router.get("/:id", getSingleJob);

router.put("/update/:id", protect, authorize("employer"), updateJob);

router.delete("/delete/:id", protect, authorize("employer"), deleteJob);

module.exports = router;