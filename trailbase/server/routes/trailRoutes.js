// routes/trailRoutes.js
const express = require("express");
const router = express.Router();
const trailController = require("../controllers/trailController");

//defines the api endpoint, connect urls to controllers. 
router.post("/search", trailController.searchTrails);

//defines the api endpoint, connect urls to controllers. 
router.post("/popular", trailController.getPopularTrails);
// list all trails
router.get("/all", trailController.getAllTrails);
// list all trails with hike counts
router.get("/all-with-hike-counts", trailController.getAllTrailsWithCounts);

// list of all users who have completed all trails
router.get("/completionists", trailController.getCompletionists);


module.exports = router;

