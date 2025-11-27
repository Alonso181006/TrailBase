const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

router.post("/insert-post", postController.insertPost);
router.post("/check-album-avail", postController.isAlbumAvail);
router.get("/get-albums", postController.getAlbums);
router.post("/check-hike-avail", postController.isHikeAvail);
router.get("/get-leaderboard", postController.getLeaderboard);




module.exports = router;