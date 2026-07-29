const router = require("express").Router();

const {
  createEmployerProfile,
  getEmployerProfile,
  updateEmployerProfile,
} = require("../controller/employer");

const protect = require("../middlewares/auth");
const authorize = require("../middlewares/role");


router.post(
  "/profile",
  protect,
  authorize("employer"),
  createEmployerProfile,
);
router.get(
  "/profile/:userId",
  protect,
  authorize("employer"),
  getEmployerProfile,
);
router.put(
  "/profile/:userId",
  protect,
  authorize("employer"),
  updateEmployerProfile,
);

module.exports = router;
