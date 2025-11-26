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
  // db.execute returns [rows, result]
  return result[0] || [];
};

exports.getAllHikes = async () => {
  const sql = `
    SELECT hikeID, startTime, endTime, distanceCovered, elevationGain, name, location
    FROM Hike
    ORDER BY hikeID
  `;
  const result = await db.execute(sql, {});
  return result[0] || [];
};
