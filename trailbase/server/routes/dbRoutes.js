const express = require("express");
const router = express.Router();
const dbController = require("../controllers/dbController");

router.post("/check-db-connection", dbController.testOracleConnection);
router.post("/initiate-trailbase", dbController.initiateTrailbase);

module.exports = router;
