// services/trailService.js
const db = require("../config/db");

// Has a base query.
// Dynamic Query Building: uses the filters array to build query. 
// Params prevent SQL Injection (?)
// Executes query using DB module, returns rows to controller. 
exports.searchTrails = async (filters) => {
  let query = `
    SELECT t.trail_id, t.name, t.location, t.length_km, d.difficulty_name
    FROM Trails t
    JOIN Difficulty d ON t.difficulty_id = d.difficulty_id
    WHERE 1=1
  `;

  const params = [];

  filters.forEach((f) => {
    const { attribute, operator, value, logic } = f;

    query += ` ${logic} ${attribute} ${operator} ?`;
    params.push(value);
  });

  console.log("SQL QUERY:", query);
  console.log("PARAMS:", params);

  const [rows] = await db.execute(query, params);
  return rows;
};


const db = require("./dbService");

async function getPopularTrails(minCount) {
  const sql = `
    SELECT t.name, t.location, COUNT(h.hikeID) AS hikeCount
    FROM Trail t
    JOIN Hike h ON t.name = h.name AND t.location = h.location
    GROUP BY t.name, t.location
    HAVING COUNT(h.hikeID) > :minCount
  `;

  const result = await db.execute(sql, { minCount });
  return result.rows;
}

module.exports = {
  getPopularTrails,
};

