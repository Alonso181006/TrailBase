const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

// create new post
router.post("/create", postController.createPost);
// delete post
router.post("/delete", postController.deletePost);
// get leaderboard
router.get("/get-leaderboard", postController.getLeaderboard);
module.exports = router;
