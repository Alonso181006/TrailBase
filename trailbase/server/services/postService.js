const { autoCommit } = require("oracledb");
const { withOracleDB } = require("../db/oraclePool");

//Insert
async function insertPost(postID, postTitle, postContent, visibility, photoAlbumID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO Post (postID, title, content, visibility, photoAlbumID) 
        VALUES (:postID, :postTitle, :postContent, :visibility, :photoAlbumID)`,
            { postID, postTitle, postContent, visibility, photoAlbumID },
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Oracle insert error:", err);
        throw err;

    });
}

async function insertPostForHike(email, hikeID, postID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO PostForHike (email, hikeID, postID)
            VALUES (:email, :hikeID, :postID)`,
            { email, hikeID, postID },
            { autoCommit: true }
        );
        return result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Oracle insert error", err);
        throw err;
    })
}

async function insertTrailOfPost(postID, hikeID) {
    return await withOracleDB(async (connection) => {
        const hikeResult = await connection.execute(
            `SELECT name, location 
            FROM HIKE
            WHERE hikeID = :hikeID`,
            { hikeID }
        );

        if (hikeResult.rows.length === 0) {
            throw new Error(`Hike ${hikeID} not found`);
        }

        const [name, location] = hikeResult.rows[0];

        // 2. Insert into TrailOfPost
        const insertResult = await connection.execute(
            `INSERT INTO TrailOfPost (postID, name, location)
            VALUES (:postID, :name, :location)`,
            { postID, name, location },
            { autoCommit: true }
        );

        return insertResult.rowsAffected > 0;
    }).catch((err) => {
        console.error("Oracle error:", err);
        throw err;
    })
}

async function isAlbumUnique(photoAlbumID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT photoAlbumID 
            FROM POST
            WHERE photoAlbumID = :photoAlbumID`,
            { photoAlbumID }
        );

        return result.rows.length > 0;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

async function isAlbumCreated(photoAlbumID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT photoAlbumID 
            FROM PhotoAlbums
            WHERE photoAlbumID = :photoAlbumID`,
            { photoAlbumID }
        );

        return result.rows.length > 0;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

async function getAlbums() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT * 
            FROM PhotoAlbums`
        );
        return result.rows;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

async function getLeaderboard() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT u.username, COUNT(p.email) AS post_count
             FROM PostForHike p
             JOIN Users u ON p.email = u.email
             GROUP BY u.username
             ORDER BY post_count DESC
             FETCH FIRST 5 ROWS ONLY`
        );
        return result.rows;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

async function hasUserPostedHike(email, hikeID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT hikeID 
            FROM PostForHike
            WHERE hikeID = :hikeID AND email = :email`,
            { hikeID, email }
        );

        return result.rows.length > 0;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

async function isHikeCreated(hikeID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT hikeID 
            FROM Hike
            WHERE hikeID = :hikeID`,
            { hikeID }
        );

        return result.rows.length > 0;
    }).catch((err) => {
        console.error("Oracle select error:", err);
        throw err;
    });
}

module.exports = {
    insertPost, isAlbumUnique, isAlbumCreated,
    getAlbums, hasUserPostedHike, isHikeCreated, insertPostForHike,
    insertTrailOfPost, getLeaderboard
}