// controllers/trailController.js
const trailService = require("../services/trailService");

// SELECTION QUERY ------------------------------------
async function searchTrails(req, res) {
  try {
    const { filters } = req.body;

    if (!filters || !Array.isArray(filters) || filters.length === 0) {
      return res.status(400).json({ error: "need filters" });
    }

    const results = await trailService.searchTrails(filters);
    res.json(results);
  } catch (err) {
    console.error("error searching trails:", err);
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    res.status(500).json({ error: "server error" });
  }
}

// HAVING Query, get popular trails by minimum hike count
async function getPopularTrails(req, res) {
  try {
    const { minCount } = req.body ?? {};

    const min = Number(minCount);
    if (Number.isNaN(min) || min < 0) {
      return res
        .status(400)
        .json({ success: false, error: "mincount must be non-negative" });
    }

    const trails = await trailService.getPopularTrails(min);
    res.json({ success: true, trails: Array.isArray(trails) ? trails : [] });
  } catch (err) {
    console.error("error fetching popular trails:", err);
    // error handling
    if (err.statusCode) {
      return res
        .status(err.statusCode)
        .json({ success: false, error: err.message });
    }
    res.status(500).json({ success: false, error: "server error" });
  }
}

// get all trails with hike counts
async function getAllTrailsWithCounts(req, res) {
  try {
    const rows = await trailService.getAllTrailsWithHikeCounts();
    res.json({ success: true, trails: rows });
  } catch (err) {
    console.error("error fetching trails with counts:", err);
    res.status(500).json({ success: false, error: "server error" });
  }
}

// get all trails
async function getAllTrails(req, res) {
  try {
    const trails = await trailService.getAllTrails();
    res.json({ success: true, trails });
  } catch (err) {
    console.error("error fetching all trails:", err);
    res.status(500).json({ success: false, error: "server error" });
  }
}

// DIVISION QUERY ----------------------------------------
async function getCompletionists(req, res) {
  try {
    const rows = await trailService.getCompletionists();
    res.json({ rows: rows });
  } catch (err) {
    console.error("Get completionsist error:", err);
    res.status(500).json({ error: "Failed to fetch completionsists" });
  }
}

// EXPORT FUNCTIONS
module.exports = {
  searchTrails,
  getPopularTrails,
  getAllTrails,
  getCompletionists,
  getAllTrailsWithCounts,
};
