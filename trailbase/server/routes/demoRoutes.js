const express = require("express");
const router = express.Router();
const demoController = require("../controllers/demoController");

router.post("/demotable", demoController.fetchDemotableFromDb);
router.post("/initiate-demotable", demoController.initiateDemotable);
router.post("/insert-demotable", demoController.insertDemotable);
router.post("/update-name-demotable", demoController.updateNameDemotable);
router.post("/count-demotable", demoController.countDemotable);

module.exports = router;
