// controllers/trailController.js
const trailService = require("../services/trailService");

// SELECTION QUERY ------------------------------------
async function searchTrails(req, res) {
  try {
    const { filters } = req.body;

    if (!filters || !Array.isArray(filters) || filters.length === 0) {
      return res.status(400).json({ error: "Filters array required" });
    }

    const results = await trailService.searchTrails(filters);
    res.json(results);
  } catch (err) {
    console.error("Error searching trails:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// HAVING QUERY ----------------------------------------
async function getPopularTrails(req, res) {
  try {
    const { minCount } = req.body ?? {};
    console.debug('getPopularTrails called with body:', req.body);

    // Validate input
    const min = Number(minCount);
    if (Number.isNaN(min) || min < 0) {
      return res.status(400).json({ success: false, error: 'minCount must be a non-negative number' });
    }

    const trails = await trailService.getPopularTrails(min);
    console.debug(`getPopularTrails: minCount=${min} -> ${Array.isArray(trails) ? trails.length : 0} rows`);
    // Always return an array for 'trails' and set success true
    res.json({ success: true, trails: Array.isArray(trails) ? trails : [] });
  } catch (err) {
    console.error("Error fetching popular trails:", err);
    res.status(500).json({ success: false, error: "Server error" });
  }
}

// Return all trails with their hike counts
async function getAllTrailsWithCounts(req, res) {
  try {
    const rows = await trailService.getAllTrailsWithHikeCounts();
    console.debug(`getAllTrailsWithCounts: returning ${Array.isArray(rows) ? rows.length : 0} rows`);
    res.json({ success: true, trails: rows });
  } catch (err) {
    console.error('Error fetching trails with counts:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
}

// Return all trails
async function getAllTrails(req, res) {
  try {
    const trails = await trailService.getAllTrails();
    res.json({ success: true, trails });
  } catch (err) {
    console.error('Error fetching all trails:', err);
    res.status(500).json({ success: false, error: 'Server error' });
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
  getAllTrailsWithCounts
};
