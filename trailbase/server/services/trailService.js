// services/trailService.js
const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

//
// SELECTION QUERY — dynamic AND/OR search
//
async function searchTrails(filters) {
  return await withOracleDB(async (connection) => {
    let query = `
      SELECT t.trailID AS "trailID",
             t.name AS "name",
             t.location AS "location",
             t.lengthKm AS "lengthKm",
             d.difficulty_name AS "difficulty"
      FROM Trail t
      JOIN Difficulty d ON t.difficultyID = d.difficultyID
      WHERE 1 = 1
    `;

    const params = {};

    filters.forEach((f, index) => {
      const key = `param${index}`;
      query += ` ${f.logic} ${f.attribute} ${f.operator} :${key}`;
      params[key] = f.value;
    });

    console.log("QUERY:", query);
    console.log("PARAMS:", params);

    const result = await connection.execute(query, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return result.rows;
  }).catch((err) => {
    console.error("searchTrails ERROR:", err);
    return [];
  });
}

//
// AGGREGATION HAVING QUERY — popular trails
//
async function getPopularTrails(minCount) {
  return await withOracleDB(async (connection) => {
    const sql = `
      SELECT t.name AS "name",
             t.location AS "location",
             COUNT(h.hikeID) AS "hikeCount"
      FROM Trail t
      JOIN Hike h ON t.trailID = h.trailID
      GROUP BY t.name, t.location
      HAVING COUNT(h.hikeID) > :minCount
      ORDER BY hikeCount DESC
    `;

    const result = await connection.execute(
      sql,
      { minCount },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    return result.rows;
  }).catch((err) => {
    console.error("getPopularTrails ERROR:", err);
    return [];
  });
}

module.exports = {
  searchTrails,
  getPopularTrails,
};
