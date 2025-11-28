// controllers/hikeController.js
const hikeService = require("../services/hikeService");

// get users who hiked a specific trail
exports.getUsersByTrail = async (req, res) => {
  try {
    const { trailName, trailLocation } = req.body;

    // validate inputs
    if (!trailName || !trailLocation) {
      return res
        .status(400)
        .json({ success: false, error: "need trail name and location" });
    }

    const users = await require("../services/hikeService").getUsersByTrail(
      trailName,
      trailLocation
    );

    res.json({ success: true, users });
  } catch (err) {
    console.error("error fetching users by trail:", err);
    // error handling
    if (err.statusCode) {
      return res
        .status(err.statusCode)
        .json({ success: false, error: err.message });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

// get all hikes
exports.getAllHikes = async (req, res) => {
  try {
    const hikes = await hikeService.getAllHikes();
    res.json({ success: true, hikes });
  } catch (err) {
    console.error("Error fetching all hikes:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getTrailProjection = async (req, res) => {
  const { attributes } = req.body;

  if (!attributes || !Array.isArray(attributes) || attributes.length === 0) {
    return res
      .status(400)
      .json({ error: "Please select at least one attribute to view." });
  }

  try {
    const trails = await hikeService.getTrailProjection(attributes);
    res.json({ trails });
  } catch (err) {
    console.error("Projection Error:", err);
    res.status(500).json({ error: err.message || "Internal Server Error" });
  }
};
