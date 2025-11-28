const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");

router.get("/global", postController.getGlobalFeed);
router.get("/dashboard", postController.getDashboard);

module.exports = router;
