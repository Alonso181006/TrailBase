const postService = require("../services/postService");

async function createPost(req, res) {
  try {
    const result = await postService.createPost(req.body);

    res.status(200).json(result);
  } catch (err) {
    console.error("Error inserting post into database:", err);
    res.status(500).json({ success: false, error: err.message });
  }
}

async function getGlobalFeed(req, res) {
  const { email } = req.query;
  try {
    const posts = await postService.getFeed(email, "feed");
    res.json({ posts });
  } catch (err) {
    console.error("Feed Error:", err);
    res.status(500).json({ error: "Failed to fetch feed" });
  }
}

async function getDashboard(req, res) {
  const { email } = req.query;
  try {
    const posts = await postService.getFeed(email, "dashboard");
    res.json({ posts });
  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
}

async function likePost(req, res) {
  const { email, postID } = req.body;
  try {
    await postService.addInteraction(email, postID, "like");
    res.json({ success: true });
  } catch (err) {
    // handle duplicates
    if (err.message && err.message.includes("ORA-00001")) {
      return res.json({ success: true });
    }
    res.status(500).json({ error: err.message });
  }
}

async function unlikePost(req, res) {
  const { email, postID } = req.body;
  try {
    await postService.removeLike(email, postID);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function addComment(req, res) {
  const { email, postID, content } = req.body;
  try {
    await postService.addInteraction(email, postID, "comment", content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getComments(req, res) {
  const { postID } = req.params;
  try {
    const comments = await postService.getComments(postID);
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deletePost(req, res) {
  const { email, postID } = req.body;
  try {
    await postService.deletePost(postID, email);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getLeaderboard(req, res) {
  try {
    const rows = await postService.getLeaderboard();
    res.json({ rows: rows });
  } catch (err) {
    console.error("Get leaderboard error:", err);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
}

module.exports = {
  createPost,
  getGlobalFeed,
  getDashboard,
  likePost,
  unlikePost,
  addComment,
  getComments,
  deletePost,
  getLeaderboard,
};
