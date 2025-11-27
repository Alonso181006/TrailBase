// Get all users with their post counts
async function getAllUsersWithPostCounts(req, res) {
  try {
    const users = await userService.getAllUsersWithPostCounts();
    res.json({ success: true, users });
  } catch (err) {
    console.error('Error fetching all users with post counts:', err);
    res.status(500).json({ success: false, error: err.message });
  }
}
const userService = require("../services/userService");

async function authUser(req, res) {
  const { identifier, password } = req.body;
  const rows = await userService.authUser(identifier, password);

  res.json({
    success: rows.length > 0,
    info: rows[0] ?? null,
  });
}

async function createUser(req, res) {
  const { email, username, password } = req.body;
  const rows = await userService.createUser(email, username, password);

  res.json({
    success: rows.length > 0,
    info: rows[0] ?? null,
  });
}

async function getUser(req, res) {
  const { email } = req.body;
  const rows = await userService.getUser(email);

  res.json({
    success: rows.length > 0,
    info: rows[0] ?? null,
  });
}

async function updateUser(req, res) {
  const { email, username, name, password, pfpURL } = req.body;
  const updateResult = await appService.updateUser(
    username,
    name,
    password,
    pfpURL,
    email
  );
  if (updateResult) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
}

async function getPowerUsers(req, res) {
  try {
    const { minPosts } = req.body || {};
    const users = await userService.getPowerUsers(minPosts);
    res.json({ success: true, users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
}

async function getAllUsers(req, res) {
  try {
    const users = await userService.getAllUsers();
    res.json({ success: true, users });
  } catch (err) {
    console.error('Error fetching all users:', err);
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
