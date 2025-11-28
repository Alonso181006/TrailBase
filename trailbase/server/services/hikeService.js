const { withOracleDB } = require("../db/oraclePool");

async function getUsersByTrail(trailName, trailLocation) {
  if (!trailName || typeof trailName !== "string" || trailName.trim() === "") {
    throw {
      statusCode: 400,
      message: "Trail name is required and must be text",
    };
  }
  if (
    !trailLocation ||
    typeof trailLocation !== "string" ||
    trailLocation.trim() === ""
  ) {
    throw {
      statusCode: 400,
      message: "Trail location is required and must be text",
    };
  }

  return await withOracleDB(async (connection) => {
    try {
      const sql = `
          SELECT DISTINCT u.username, u.email, h.name, h.location
          FROM Users u
          JOIN PostForHike pfh ON u.email = pfh.email
          JOIN Hike h ON pfh.hikeID = h.hikeID
          WHERE h.name LIKE :name AND h.location LIKE :loc
      `;

      const result = await connection.execute(sql, {
        name: `%${trailName}%`,
        loc: `%${trailLocation}%`,
      });

      return result.rows;
    } catch (err) {
      console.error("getUsersByTrail ERROR:", err);
      throw new Error(err.message || "Failed to fetch users for this trail");
    }
  });
}

async function getAllHikes() {
  return await withOracleDB(async (connection) => {
    try {
      const sql = `
                SELECT hikeID, TO_CHAR(startTime, 'YYYY-MM-DD HH24:MI') as startTime, 
                       TO_CHAR(endTime, 'YYYY-MM-DD HH24:MI') as endTime, 
                       distanceCovered, elevationGain, name, location
                FROM Hike
                ORDER BY hikeID
            `;
      const result = await connection.execute(sql);
      return result.rows || [];
    } catch (err) {
      console.error("getAllHikes ERROR:", err);
      throw new Error("Failed to fetch hikes");
    }
  });
}

async function getTrailProjection(selectedAttributes) {
  const validColumns = ["name", "location", "length", "elevationGain"];

  if (!Array.isArray(selectedAttributes) || selectedAttributes.length === 0) {
    throw new Error("No attributes selected");
  }

  const safeColumns = selectedAttributes.filter((attr) =>
    validColumns.includes(attr)
  );

  if (safeColumns.length === 0) {
    throw new Error("Invalid attributes selected");
  }

  const columnsString = safeColumns.join(", ");

  return await withOracleDB(async (connection) => {
    try {
      const sql = `SELECT ${columnsString} FROM Trail`;
      const result = await connection.execute(sql);
      return result.rows;
    } catch (err) {
      console.error("getTrailProjection ERROR:", err);
      throw new Error("Failed to fetch trail data");
    }
  });
}

module.exports = { getUsersByTrail, getAllHikes, getTrailProjection };
