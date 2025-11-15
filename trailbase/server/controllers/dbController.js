const dbService = require("../services/dbService");

async function testOracleConnection(req, res) {
  const isConnect = await dbService.testOracleConnection();
  if (isConnect) {
    res.send("connected");
  } else {
    res.send("unable to connect");
  }
}

async function initiateTrailbase(req, res) {
  const initiateResult = await dbService.initiateTrailbase();
  if (initiateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
}

module.exports = { testOracleConnection, initiateTrailbase };
