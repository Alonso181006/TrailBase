// services/trailService.js
const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

//
// SELECTION QUERY — dynamic AND/OR search
//
async function searchTrails(filters) {
  // Expect filters to be an array of objects: { attribute: 'name'|'location'|'difficulty'|'length', operator, value, logic }
  return await withOracleDB(async (connection) => {
    let query = `
      SELECT t.trailID AS "trailID",
             t.name AS "name",
             t.location AS "location",
             t.length AS "length",
             t.elevationGain AS "elevationGain",
             ld.difficulty AS "difficulty"
      FROM Trail t
      LEFT JOIN LocationDifficulty ld ON t.location = ld.location
      WHERE 1 = 1
    `;

    const params = {};

    filters.forEach((f, index) => {
      const key = `p${index}`;
      let column;
      switch ((f.attribute || '').toLowerCase()) {
        case 'name':
          column = 't.name';
          break;
        case 'location':
          column = 't.location';
          break;
        case 'difficulty':
          column = 'ld.difficulty';
          break;
        case 'length':
        case 'minlength':
          column = 't.length';
          break;
        default:
          column = f.attribute; // fallback (in case caller used full column name)
      }

      // If operator is LIKE and value is a JS string without % already, allow caller to pass %...%
      query += ` ${index === 0 ? 'AND' : (f.logic || 'AND')} ${column} ${f.operator} :${key}`;
      params[key] = f.value;
    });

    console.log('searchTrails QUERY:', query);
    console.log('searchTrails PARAMS:', params);

    const result = await connection.execute(query, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return result.rows || [];
  }).catch((err) => {
    console.error('searchTrails ERROR:', err);
    return [];
  });
}

//
// AGGREGATION HAVING QUERY — popular trails
//
async function getPopularTrails(minCount) {
  return await withOracleDB(async (connection) => {
    // Ensure minCount is a number (default 0). Use LEFT JOIN so trails with zero hikes
    // are included when minCount is 0. Use >= so "minimum of the given number" is inclusive.
    const min = Number(minCount) || 0;
    const sql = `
        SELECT t.name AS "name",
               t.location AS "location",
               COUNT(h.hikeID) AS "hikeCount"
        FROM Trail t
        LEFT JOIN Hike h ON t.name = h.name AND t.location = h.location
        GROUP BY t.name, t.location
        HAVING COUNT(h.hikeID) >= :min
        ORDER BY "hikeCount" DESC
      `;

      console.debug('getPopularTrails SQL:', sql);
      console.debug('getPopularTrails params:', { min });

      const result = await connection.execute(
        sql,
        { min: min },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );

      console.debug('getPopularTrails result rows:', result.rows);
      return result.rows || [];
  }).catch((err) => {
    console.error("getPopularTrails ERROR:", err);
    throw err;
  });
}

// Retrieve all trails (simple select) - used by frontend to list everything
async function getAllTrails() {
  return await withOracleDB(async (connection) => {
    const sql = `
      SELECT t.trailID AS "trailID",
             t.name AS "name",
             t.location AS "location",
             t.length AS "length",
             t.elevationGain AS "elevationGain",
             ld.difficulty AS "difficulty"
      FROM Trail t
      LEFT JOIN LocationDifficulty ld ON t.location = ld.location
      ORDER BY t.name
    `;

    const result = await connection.execute(sql, {}, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    return result.rows;
  }).catch((err) => {
    console.error('getAllTrails ERROR:', err);
    return [];
  });
}

// Return all trails with their hike counts (for frontend listing)
async function getAllTrailsWithHikeCounts() {
  return await withOracleDB(async (connection) => {
    const sql = `
      SELECT t.name AS "name",
             t.location AS "location",
             COUNT(h.hikeID) AS "hikeCount"
      FROM Trail t
      LEFT JOIN Hike h ON t.name = h.name AND t.location = h.location
      GROUP BY t.name, t.location
      ORDER BY t.name
    `;

    const result = await connection.execute(sql, {}, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    return result.rows || [];
  }).catch((err) => {
    console.error('getAllTrailsWithHikeCounts ERROR:', err);
    return [];
  });
}

// Retrive all completionists (division query)
async function getCompletionists() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT u.email, u.name, u.username
             FROM Users u
             WHERE NOT EXISTS (
                 SELECT st.name, st.location
                 FROM ScenicTrail st
                 MINUS
                 SELECT h.name, h.location
                 FROM Hike h
                 JOIN PostForHike pfh ON h.hikeID = pfh.hikeID
                 WHERE pfh.email = u.email
             )`
        );
        return result.rows;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

// expose it
module.exports = {
    searchTrails,
    getPopularTrails,
  getAllTrails,
  getAllTrailsWithHikeCounts,
    getCompletionists
  };
