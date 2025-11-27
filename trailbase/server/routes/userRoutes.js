const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

router.post("/auth-user", userController.authUser);
router.post("/get-user", userController.getUser);
router.post("/create-user", userController.createUser);
router.post("/update-user", userController.updateUser);
router.post("/users/power-users", userController.getPowerUsers);

// List all users (basic info)
router.get("/users/all", userController.getAllUsers);
// List all users with post counts
router.get("/users/all-with-post-counts", userController.getAllUsersWithPostCounts);

module.exports = router;
