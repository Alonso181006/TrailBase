// routes/hikeRoutes.js
const express = require("express");
const router = express.Router();
const hikeController = require("../controllers/hikeController");

// get users who hiked a specific trail
router.post("/users-by-trail", hikeController.getUsersByTrail);

// get all hikes
router.get("/all", hikeController.getAllHikes);

router.post("/projection", hikeController.getTrailProjection);

module.exports = router;
