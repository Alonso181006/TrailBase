const postService = require("../services/postService");

async function createPost(req, res) {
  try {
    const {
      email,
      title,
      content,
      visibility,
      trailName,
      trailLocation,
      date,
      startTime,
      endTime,
    } = req.body;

    const result = await postService.createPost(req.body);

    res.status(200).json(result);
  } catch (err) {
    console.error("Error inserting post into database:", err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  createPost,
};
