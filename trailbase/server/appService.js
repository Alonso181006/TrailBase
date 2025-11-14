const fs = require("fs/promises");
const oracledb = require("oracledb");
const loadEnvFile = require("./utils/envUtil");

const envVariables = loadEnvFile("./.env");

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
  user: envVariables.ORACLE_USER,
  password: envVariables.ORACLE_PASS,
  connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
  poolMin: 1,
  poolMax: 3,
  poolIncrement: 1,
  poolTimeout: 60,
};

// initialize connection pool
async function initializeConnectionPool() {
  try {
    await oracledb.createPool(dbConfig);
    console.log("Connection pool started");
  } catch (err) {
    console.error("Initialization error: " + err.message);
  }
}

async function closePoolAndExit() {
  console.log("\nTerminating");
  try {
    await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
    console.log("Pool closed");
    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

initializeConnectionPool();

process.once("SIGTERM", closePoolAndExit).once("SIGINT", closePoolAndExit);

// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
  let connection;
  try {
    connection = await oracledb.getConnection(); // Gets a connection from the default pool
    return await action(connection);
  } catch (err) {
    console.error(err);
    throw err;
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
}

// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
  return await withOracleDB(async (connection) => {
    return true;
  }).catch(() => {
    return false;
  });
}

async function fetchDemotableFromDb() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute("SELECT * FROM DEMOTABLE");
    return result.rows;
  }).catch(() => {
    return [];
  });
}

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

async function initiateDemotable() {
  return await withOracleDB(async (connection) => {
    try {
      await connection.execute(`DROP TABLE DEMOTABLE`);
    } catch (err) {
      console.log("Table might not exist, proceeding to create...");
    }

    const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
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

async function insertDemotable(id, name) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
      [id, name],
      { autoCommit: true }
    );

    return result.rowsAffected && result.rowsAffected > 0;
  }).catch(() => {
    return false;
  });
}

async function updateNameDemotable(oldName, newName) {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(
      `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
      [newName, oldName],
      { autoCommit: true }
    );

    return result.rowsAffected && result.rowsAffected > 0;
  }).catch(() => {
    return false;
  });
}

async function countDemotable() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute("SELECT Count(*) FROM DEMOTABLE");
    return result.rows[0][0];
  }).catch(() => {
    return -1;
  });
}

module.exports = {
  testOracleConnection,
  fetchDemotableFromDb,
  initiateDemotable,
  insertDemotable,
  updateNameDemotable,
  countDemotable,
  initiateTrailbase,
  authUser,
  createUser,
  getUser,
  updateUser,
};
