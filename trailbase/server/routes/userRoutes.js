const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

// authenticate user login
router.post("/auth-user", userController.authUser);
// get user info
router.post("/get-user", userController.getUser);
// create new user
router.post("/create-user", userController.createUser);
// update user profile
router.post("/update-user", userController.updateUser);
// get power users
router.post("/users/power-users", userController.getPowerUsers);

// get all users
router.get("/users/all", userController.getAllUsers);

// get all users with post counts
router.get(
  "/users/all-with-post-counts",
  userController.getAllUsersWithPostCounts
);

module.exports = router;
