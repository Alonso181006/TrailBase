// Lightweight compatibility shim so modules that expect `../config/db`
// (with an `execute` function returning [rows, ...]) work with the
// project's existing Oracle connection pool (db/oraclePool.js).

const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

module.exports = {
  // Execute SQL with binds. Returns a Promise that resolves to [rows, result]
  // to match the original project's expected interface.
  execute: async function (sql, binds = {}) {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(sql, binds, {
        outFormat: oracledb.OUT_FORMAT_OBJECT,
      });
      return [result.rows || [], result];
    });
  },
};
