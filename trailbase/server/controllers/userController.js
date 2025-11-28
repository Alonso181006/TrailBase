// Get all users with their post counts
async function getAllUsersWithPostCounts(req, res) {
  try {
    const users = await userService.getAllUsersWithPostCounts();
    res.json({ success: true, users });
  } catch (err) {
    console.error("Error fetching all users with post counts:", err);
    res.status(500).json({ success: false, error: err.message });
  }
}
const userService = require("../services/userService");

// authenticate user
async function authUser(req, res) {
  const { identifier, password } = req.body;
  const rows = await userService.authUser(identifier, password);

  res.json({
    success: rows.length > 0,
    info: rows[0] ?? null,
  });
}

// create new user
async function createUser(req, res) {
  try {
    const { email, username, password } = req.body;
    const rows = await userService.createUser(email, username, password);

    res.status(200).json({
      success: true,
      info: rows[0],
    });
  } catch (err) {
    if (
      err.message.includes("already in use") ||
      err.message.includes("already taken")
    ) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }

    console.error("Create User Error:", err);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
    });
  }
}

// get user by email
async function getUser(req, res) {
  const { email } = req.body;
  const rows = await userService.getUser(email);

  res.json({
    success: rows.length > 0,
    info: rows[0] ?? null,
  });
}

async function updateUser(req, res) {
  try {
    const { email, username, name, password, pfpURL } = req.body;

    const updateResult = await userService.updateUser(
      username,
      name,
      password,
      pfpURL,
      email
    );

    if (updateResult) {
      res.status(200).json({ success: true });
    } else {
      res.status(500).json({ success: false, error: "Update failed" });
    }
  } catch (err) {
    if (
      err.message.includes("already in use") ||
      err.message.includes("already taken")
    ) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }

    console.error("Update User Error:", err);
    res.status(500).json({
      success: false,
      error: "Internal Server Error",
    });
  }
}

// get power users
async function getPowerUsers(req, res) {
  try {
    const { minPosts } = req.body || {};
    const users = await userService.getPowerUsers(minPosts);
    res.json({ success: true, users });
  } catch (err) {
    console.error("error fetching power users:", err);
    // error handling
    if (err.statusCode) {
      return res
        .status(err.statusCode)
        .json({ success: false, error: err.message });
    }
    res
      .status(500)
      .json({ success: false, error: "failed to fetch power users" });
  }
}

// get all users
async function getAllUsers(req, res) {
  try {
    const users = await userService.getAllUsers();
    res.json({ success: true, users });
  } catch (err) {
    console.error("Error fetching all users:", err);
    res.status(500).json({ success: false, error: err.message });
  }
}

module.exports = {
  authUser,
  createUser,
  getUser,
  updateUser,
  getPowerUsers,
  getAllUsers,
  getAllUsersWithPostCounts,
};
