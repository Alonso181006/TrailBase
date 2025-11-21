// routes/trailRoutes.js
const express = require("express");
const router = express.Router();
const trailController = require("../controllers/trailController");

router.post("/search", trailController.searchTrails);

module.exports = router;
