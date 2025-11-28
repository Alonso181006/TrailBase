const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

// create new post
router.post("/insert-post", postController.insertPost);

// check if album name is available
router.post("/check-album-avail", postController.isAlbumAvail);

// get all albums
router.get("/get-albums", postController.getAlbums);

// check if hike exists
router.post("/check-hike-avail", postController.isHikeAvail);

// get leaderboard
router.get("/get-leaderboard", postController.getLeaderboard);

module.exports = router;