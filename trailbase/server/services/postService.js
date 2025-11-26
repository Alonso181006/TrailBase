const { withOracleDB } = require("../db/oraclePool");

//Insert
async function insertPost(postID, postTitle, postContent, visibility, photoAlbumID) {
    return await withOracleDB(async (connection) => {
      const result = await connection.execute(
        `INSERT INTO Post (postID, title, content, visibility, photoAlbumID) 
        VALUES (:postID, :postTitle, :postContent, :visibility, :photoAlbumID)`,
        {postID, postTitle, postContent, visibility, photoAlbumID},
        { autoCommit: true }
      );
  
      return result.rowsAffected && result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Oracle insert error:", err);
        throw err;

    });
}

async function isAlbumUnique(photoAlbumID) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT photoAlbumID 
            FROM POST
            WHERE photoAlbumID = :photoAlbumID`, 
            {photoAlbumID} 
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
            {photoAlbumID} 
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

module.exports = { insertPost, isAlbumUnique, isAlbumCreated, getAlbums}