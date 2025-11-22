// services/hikeService.js
const db = require("../config/db"); // your Oracle DB connection

exports.getUsersByTrail = async (trailName, trailLocation) => {
  const sql = `
    SELECT DISTINCT u.name
    FROM Users u
    JOIN PostForHike pfh ON u.email = pfh.email
    JOIN Hike h ON pfh.hikeID = h.hikeID
    WHERE h.name = :trailName AND h.location = :trailLocation
  `;

  const result = await db.execute(sql, { trailName, trailLocation });
  return result.rows;
};
