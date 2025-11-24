// controllers/trailController.js
const trailService = require("../services/trailService");


//Receives the request body from frontend (filters).
//Validates (exists+array), calls trailService.searchTrails(filters) to get data.
//Sends JSON response back to frontend. 

exports.searchTrails = async (req, res) => {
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
};

async function getPopularTrails(req, res) {
  const { minCount } = req.body;

  try {
    const trails = await trailService.getPopularTrails(minCount);
    res.json({ success: true, trails });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
}

module.exports = {
  getPopularTrails
};

