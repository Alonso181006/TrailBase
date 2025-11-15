const demoService = require("../services/demoService");

async function fetchDemotableFromDb(req, res) {
  const tableContent = await demoService.fetchDemotableFromDb();
  res.json({ data: tableContent });
}

async function initiateDemotable(req, res) {
  const initiateResult = await demoService.initiateDemotable();
  if (initiateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
}

async function insertDemotable(req, res) {
  const { id, name } = req.body;
  const insertResult = await appService.insertDemotable(id, name);
  if (insertResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
}

async function updateNameDemotable(req, res) {
  const { oldName, newName } = req.body;
  const updateResult = await demoService.updateNameDemotable(oldName, newName);
  if (updateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
}

async function countDemotable(req, res) {
  const tableCount = await demoService.countDemotable();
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
}

module.exports = {
  fetchDemotableFromDb,
  initiateDemotable,
  insertDemotable,
  updateNameDemotable,
  countDemotable,
};
