// services/hikeService.js
const db = require("../config/db"); // your Oracle DB connection

// join query - get users who hiked a specific trail
exports.getUsersByTrail = async (trailName, trailLocation) => {
  // validate inputs
  if (!trailName || typeof trailName !== 'string' || trailName.trim() === '') {
    throw { statusCode: 400, message: "trail name is required and must be text" };
  }
  if (!trailLocation || typeof trailLocation !== 'string' || trailLocation.trim() === '') {
    throw { statusCode: 400, message: "trail location is required and must be text" };
  }

  // try catch to do error handling...
  try {
    const sql = `
      SELECT DISTINCT u.name
      FROM Users u
      JOIN PostForHike pfh ON u.email = pfh.email
      JOIN Hike h ON pfh.hikeID = h.hikeID
      WHERE h.name = :trailName AND h.location = :trailLocation
    `;
    const result = await db.execute(sql, { 
      trailName: trailName.trim(), 
      trailLocation: trailLocation.trim() 
    });
    return result[0] || [];
  } catch (err) {
    console.error("getUsersByTrail ERROR:", err);
    if (err.code === 'ORA-00904') {
      throw { statusCode: 400, message: "invalid trail information" };
    }
    throw { statusCode: 500, message: "failed to fetch users for this trail" };
  }
};

exports.getAllHikes = async () => {
  try {
    const sql = `
      SELECT hikeID, startTime, endTime, distanceCovered, elevationGain, name, location
      FROM Hike
      ORDER BY hikeID
    `;
    const result = await db.execute(sql, {});
    return result[0] || [];
  } catch (err) {
    console.error("getAllHikes ERROR:", err);
    throw { statusCode: 500, message: "failed to fetch hikes" };
  }
};
