const express = require("express");
const appService = require("./appService");

const router = express.Router();

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get("/api/check-db-connection", async (req, res) => {
  const isConnect = await appService.testOracleConnection();
  if (isConnect) {
    res.send("connected");
  } else {
    res.send("unable to connect");
  }
});

router.get("/demotable", async (req, res) => {
  const tableContent = await appService.fetchDemotableFromDb();
  res.json({ data: tableContent });
});

router.post("/api/auth-user", async (req, res) => {
  const { identifier, password } = req.body;
  const userInfo = await appService.authUser(identifier, password);
  if (userInfo.length > 0) {
    res.json({ info: userInfo[0], success: true });
  } else {
    res.json({ info: null, success: false });
  }
});

router.post("/api/create-user", async (req, res) => {
  const { email, username, password } = req.body;
  const userInfo = await appService.createUser(email, username, password);
  if (userInfo.length > 0) {
    res.json({ info: userInfo[0], success: true });
  } else {
    res.json({ info: null, success: false });
  }
});

router.post("/api/get-user", async (req, res) => {
  const { email } = req.body;
  const userInfo = await appService.getUser(email);
  if (userInfo.length > 0) {
    res.json({ info: userInfo[0], success: true });
  } else {
    res.json({ info: null, success: false });
  }
});

router.post("/api/update-user", async (req, res) => {
  const { email, username, name, password, pfpURL } = req.body;
  const updateResult = await appService.updateUser(
    username,
    name,
    password,
    pfpURL,
    email
  );
  if (updateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

router.post("/api/initiate-trailbase", async (req, res) => {
  const initiateResult = await appService.initiateTrailbase();
  if (initiateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

router.post("/initiate-demotable", async (req, res) => {
  const initiateResult = await appService.initiateDemotable();
  if (initiateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

router.post("/insert-demotable", async (req, res) => {
  const { id, name } = req.body;
  const insertResult = await appService.insertDemotable(id, name);
  if (insertResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

router.post("/update-name-demotable", async (req, res) => {
  const { oldName, newName } = req.body;
  const updateResult = await appService.updateNameDemotable(oldName, newName);
  if (updateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

router.get("/count-demotable", async (req, res) => {
  const tableCount = await appService.countDemotable();
  if (tableCount >= 0) {
    res.json({
      success: true,
      count: tableCount,
    });
  } else {
    res.status(500).json({
      success: false,
      count: tableCount,
    });
  }
});

module.exports = router;
