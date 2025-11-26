const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

const db = require("./dbService");


// -----------------------------
// AUTHENTICATE USER
// -----------------------------
async function authUser(login, password) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT email AS "email", username AS "username", pfpURL AS "pfpURL" FROM Users WHERE (email = :login OR username = :login) AND passwordHash = :password`,
      { login, password },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch(() => {
    return [];
  });
}

// -----------------------------
// CREATE USER
// -----------------------------
async function createUser(email, username, password) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `INSERT INTO Users (email, username, passwordHash) VALUES (:email, :username, :password)`,
      [email, username, password],
      { autoCommit: true }
    );
    const result = await connection.execute(
      `
      SELECT email AS "email", username AS "username", pfpURL AS "pfpURL"
      FROM Users
      WHERE email = :email
      `,
      { email },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch(() => {
    return [];
  });
}

// -----------------------------
// GET ONE USER
// -----------------------------
async function getUser(email) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `SELECT email AS "email", username AS "username", pfpURL AS "pfpURL", name AS "name", passwordHash as "password" FROM Users WHERE email = :email`,
      { email },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch(() => {
    return [];
  });
}

// -----------------------------
// UPDATE USER
// -----------------------------
async function updateUser(newUsername, newName, newPassword, newpfpURL, email) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `UPDATE Users SET username = :newUsername, name = :newName, passwordHash = :newPassword, pfpURL = :newpfpURL WHERE email = :email`,
      { newUsername, newName, newPassword, newpfpURL, email },
      { autoCommit: true }
    );
    return result.rowsAffected && result.rowsAffected > 0;
  }).catch(() => {
    return [];
  });
}

// -------------------------------------------------------------
// NESTED AGGREGATION QUERY — "Power Users"
// Find users who have ABOVE-AVERAGE number of posts
// -------------------------------------------------------------

async function getPowerUsers() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `
      SELECT U.email AS "email",
             U.username AS "username",
             COUNT(P.postId) AS "postCount"
      FROM Users U
      LEFT JOIN Posts P ON U.email = P.userEmail
      GROUP BY U.email, U.username
      HAVING COUNT(P.postId) >
        (
          SELECT AVG(postCount)
          FROM (
            SELECT COUNT(*) AS postCount
            FROM Posts
            GROUP BY userEmail
          )
        )
      ORDER BY "postCount" DESC
      `,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    return result.rows;
  }).catch((err) => {
    console.error("Error in getPowerUsers:", err);
    return [];
  });
}

module.exports = {
  authUser,
  getUser,
  createUser,
  updateUser,
  getPowerUsers,
};

// Return all users
async function getAllUsers() {
  return await withOracleDB(async (connection) => {
    const sql = `SELECT email AS "email", username AS "username", name AS "name", joinDate AS "joinDate" FROM Users ORDER BY username`;
    const result = await connection.execute(sql, {}, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    return result.rows;
  }).catch((err) => {
    console.error('getAllUsers ERROR:', err);
    return [];
  });
}

module.exports.getAllUsers = getAllUsers;
