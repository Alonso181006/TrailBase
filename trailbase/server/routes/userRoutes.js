const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

router.post("/auth-user", userController.authUser);
router.post("/get-user", userController.getUser);
router.post("/create-user", userController.createUser);
router.post("/update-user", userController.updateUser);
router.post("/power-users", userController.getPowerUsers);
// list all users
router.get("/all", userController.getAllUsers);

module.exports = router;
