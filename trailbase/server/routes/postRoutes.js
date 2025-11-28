const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

// create new post
router.post("/create", postController.createPost);

module.exports = router;
