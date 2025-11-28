// Get all users with their post counts
async function getAllUsersWithPostCounts() {
  return await withOracleDB(async (connection) => {
    const sql = `
      SELECT U.email AS "email",
             U.username AS "username",
             COUNT(PFH.postID) AS "postCount"
      FROM Users U
      LEFT JOIN PostForHike PFH ON U.email = PFH.email
      GROUP BY U.email, U.username
      ORDER BY U.username
    `;
    const result = await connection.execute(
      sql,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch((err) => {
    console.error("getAllUsersWithPostCounts ERROR:", err);
    return [];
  });
}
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
    const checkResult = await connection.execute(
      `SELECT email, username FROM Users WHERE email = :email OR username = :username`,
      { email, username },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (checkResult.rows.length > 0) {
      const found = checkResult.rows[0];
      if (found.EMAIL === email) {
        throw new Error("Email is already in use.");
      }
      if (found.USERNAME === username) {
        throw new Error("Username is already taken.");
      }
      throw new Error("Account already exists.");
    }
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
    const checkResult = await connection.execute(
      `SELECT username FROM Users WHERE username = :newUsername AND email != :email`,
      { newUsername, email },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );

    if (checkResult.rows.length > 0) {
      throw new Error("Username is already taken.");
    }

    let sql = `UPDATE Users SET username = :newUsername, name = :newName, pfpURL = :newpfpURL`;
    const params = { newUsername, newName, newpfpURL, email };

    if (newPassword && newPassword.trim() !== "") {
      sql += `, passwordHash = :newPassword`;
      params.newPassword = newPassword;
    }

    sql += ` WHERE email = :email`;

    const result = await connection.execute(sql, params, { autoCommit: true });

    return result.rowsAffected && result.rowsAffected > 0;
  });
}

// -------------------------------------------------------------
// NESTED AGGREGATION QUERY — "Power Users"
// Find users who have ABOVE-AVERAGE number of posts
// -------------------------------------------------------------

async function getPowerUsers(minPosts) {
  return await withOracleDB(async (connection) => {
    // validate input, error handling
    if (minPosts !== undefined && minPosts !== null && minPosts !== "") {
      if (isNaN(minPosts)) {
        throw { userMessage: "minimum posts must be a number" };
      }
      const min = Number(minPosts);
      if (min < 0) {
        throw { userMessage: "post count cannot be negative" };
      }
    }

    let result;

    // EXTRA FEATURE - minimum post count.
    if (minPosts && Number(minPosts) > 0) {
      // If caller provided a minimum post count, use a simple HAVING filter
      result = await connection.execute(
        `
        SELECT U.email AS "email",
               U.username AS "username",
               COUNT(pfh.postID) AS "postCount"
        FROM Users U
        LEFT JOIN PostForHike pfh ON U.email = pfh.email
        GROUP BY U.email, U.username
        HAVING COUNT(pfh.postID) >= :minPosts
        ORDER BY "postCount" DESC
        `,
        { minPosts: Number(minPosts) },
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
    } else {
      // ACTUAL FEATURE: nested query.
      // Default: users with above-average number of posts (based on PostForHike)
      result = await connection.execute(
        `
        SELECT U.email AS "email",
               U.username AS "username",
               COUNT(pfh.postID) AS "postCount"
        FROM Users U
        LEFT JOIN PostForHike pfh ON U.email = pfh.email
        GROUP BY U.email, U.username
        HAVING COUNT(pfh.postID) >
          (
            SELECT AVG(cnt)
            FROM (
              SELECT COUNT(postID) AS cnt
              FROM PostForHike
              GROUP BY email
            )
          )
        ORDER BY "postCount" DESC
        `,
        {},
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      );
    }

    return result.rows;
  }).catch((err) => {
    console.error("Error in getPowerUsers:", err);
    return [];
  });
}

// Return all users
async function getAllUsers() {
  return await withOracleDB(async (connection) => {
    const sql = `SELECT email AS "email", username AS "username", name AS "name", joinDate AS "joinDate" FROM Users ORDER BY username`;
    const result = await connection.execute(
      sql,
      {},
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    return result.rows;
  }).catch((err) => {
    console.error("getAllUsers ERROR:", err);
    return [];
  });
}

module.exports = {
  authUser,
  getUser,
  createUser,
  updateUser,
  getPowerUsers,
  getAllUsersWithPostCounts,
  getAllUsers,
};
