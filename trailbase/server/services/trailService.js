// services/trailService.js
const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

//
// SELECTION QUERY — dynamic AND/OR search
//
async function searchTrails(filters) {
  // Expect filters to be an array of objects: { attribute: 'name'|'location'|'difficulty'|'length', operator, value, logic }
  return await withOracleDB(async (connection) => {
    // validate filters input
    if (!Array.isArray(filters) || filters.length === 0) {
      throw { userMessage: "invalid filters provided" };
    }

    // validate each filter
    for (const f of filters) {
      if (!f.attribute || !f.operator || f.value === undefined) {
        throw {
          userMessage: "each filter must have attribute, operator, and value",
        };
      }

      // validate attribute
      const validAttributes = [
        "name",
        "location",
        "difficulty",
        "length",
        "minlength",
      ];
      if (!validAttributes.includes((f.attribute || "").toLowerCase())) {
        throw { userMessage: "invalid search field: " + f.attribute };
      }

      // validate operator
      const validOperators = ["LIKE", "=", ">=", "<=", ">", "<"];
      if (!validOperators.includes((f.operator || "").toUpperCase())) {
        throw { userMessage: "invalid operator: " + f.operator };
      }

      // for LIKE, value should be string
      if (
        (f.operator || "").toUpperCase() === "LIKE" &&
        typeof f.value !== "string"
      ) {
        throw { userMessage: "search value must be text" };
      }

      // for numeric comparisons on length, value should be numeric
      if ((f.attribute || "").toLowerCase() === "length" && isNaN(f.value)) {
        throw { userMessage: "length must be a number" };
      }
    }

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
      switch ((f.attribute || "").toLowerCase()) {
        case "name":
          column = "t.name";
          break;
        case "location":
          column = "t.location";
          break;
        case "difficulty":
          column = "ld.difficulty";
          break;
        case "length":
        case "minlength":
          column = "t.length";
          break;
        default:
          column = f.attribute;
      }

      query += ` ${index === 0 ? "AND" : f.logic || "AND"} ${column} ${
        f.operator
      } :${key}`;
      params[key] = f.value;
    });

    console.log("searchTrails QUERY:", query);
    console.log("searchTrails PARAMS:", params);

    const result = await connection.execute(query, params, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    return result.rows || [];
  }).catch((err) => {
    console.error("searchTrails ERROR:", err);
    // throw user-friendly error or return it
    if (err.userMessage) {
      throw { statusCode: 400, message: err.userMessage };
    }
    throw { statusCode: 500, message: "search failed" };
  });
}

//
// AGGREGATION HAVING QUERY — popular trails
//
async function getPopularTrails(minCount) {
  return await withOracleDB(async (connection) => {
    // validate input
    if (minCount !== undefined && minCount !== null && minCount !== "") {
      if (isNaN(minCount)) {
        throw { userMessage: "minimum hike count must be a number" };
      }
      const min = Number(minCount);
      if (min < 0) {
        throw { userMessage: "minimum count cannot be negative" };
      }
    }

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

    const result = await connection.execute(
      sql,
      { min: min },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    return result.rows || [];
  }).catch((err) => {
    console.error("getPopularTrails ERROR:", err);
    if (err.userMessage) {
      throw { statusCode: 400, message: err.userMessage };
    }
    throw { statusCode: 500, message: "failed to fetch popular trails" };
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

    const result = await connection.execute(
      sql,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch((err) => {
    console.error("getAllTrails ERROR:", err);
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

    const result = await connection.execute(
      sql,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows || [];
  }).catch((err) => {
    console.error("getAllTrailsWithHikeCounts ERROR:", err);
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
  getCompletionists,
};
