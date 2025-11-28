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

    await postService.createPost(
      email,
      title,
      content,
      visibility,
      trailName,
      trailLocation,
      date,
      startTime,
      endTime
    );

    res.json({
      success: true,
    });
  } catch (err) {
    console.error(err);
    await connection.rollback();
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  createPost,
};
