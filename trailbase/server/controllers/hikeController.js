// controllers/hikeController.js
const hikeService = require("../services/hikeService");

exports.getUsersByTrail = async (req, res) => {
  try {
    const { trailName, trailLocation } = req.body;

    if (!trailName || !trailLocation) {
      return res.status(400).json({ success: false, error: "Trail name and location required" });
    }

    const users = await hikeService.getUsersByTrail(trailName, trailLocation);

    res.json({
      success: true,
      users
    });
  } catch (err) {
    console.error("Error fetching users by trail:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};
