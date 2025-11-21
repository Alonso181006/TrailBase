// routes/hikeRoutes.js
const express = require("express");
const router = express.Router();
const hikeController = require("../controllers/hikeController");

router.post("/users-by-trail", hikeController.getUsersByTrail);

module.exports = router;
