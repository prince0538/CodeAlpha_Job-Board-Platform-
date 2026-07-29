const router = require("express").Router();

const { register, login, getAllUsers } = require("../controller/auth");


router.post("/register", register);

router.post("/login", login);

router.get("/", getAllUsers)

module.exports = router;
