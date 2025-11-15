const { withOracleDB } = require("../db/oraclePool");
const fs = require("fs/promises");

async function testOracleConnection() {
  return await withOracleDB(async (connection) => {
    return true;
  }).catch(() => {
    return false;
  });
}

async function initiateTrailbase() {
  return await withOracleDB(async (connection) => {
    try {
      const sql = await fs.readFile("./initiateTables.sql", "utf8");

      const statements = sql
        .split(";")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      for (const statement of statements) {
        try {
          await connection.execute(statement);
        } catch (err) {
          console.error(`Error executing statement:\n${statement}\n`, err);
        }
      }
      return true;
    } catch (err) {
      console.error("Error initializing schema:", err);
      return false;
    }
  });
}

module.exports = {
  testOracleConnection,
  initiateTrailbase,
};
