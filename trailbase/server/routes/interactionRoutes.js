const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

router.post("/like", postController.likePost);
router.post("/unlike", postController.unlikePost);
router.post("/comment", postController.addComment);
router.get("/comments/:postID", postController.getComments);

module.exports = router;
