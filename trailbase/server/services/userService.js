const { withOracleDB } = require("../db/oraclePool");
const oracledb = require("oracledb");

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

module.exports = {
  authUser,
  getUser,
  createUser,
  updateUser,
};
