// routes/trailRoutes.js
const express = require("express");
const router = express.Router();
const trailController = require("../controllers/trailController");

//defines the api endpoint, connect urls to controllers. 
router.post("/search", trailController.searchTrails);

// get popular trails by minimum hike count
router.post("/popular", trailController.getPopularTrails);

// get all trails
router.get("/all", trailController.getAllTrails);

// get all trails with hike counts
router.get("/all-with-hike-counts", trailController.getAllTrailsWithCounts);

// get completionist hikers
router.get("/completionists", trailController.getCompletionists);

module.exports = router;

