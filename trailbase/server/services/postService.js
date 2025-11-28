const oracledb = require("oracledb");
const { withOracleDB } = require("../db/oraclePool");

async function createPost(data) {
  const {
    email,
    title,
    content,
    visibility,
    trailName,
    trailLocation,
    date,
    startTime,
    endTime,
  } = data;

  return await withOracleDB(async (connection) => {
    try {
      const startTimestamp = `${date} ${startTime}`;
      const endTimestamp = `${date} ${endTime}`;
      const startObj = new Date(startTimestamp);
      const endObj = new Date(endTimestamp);
      const durationHours = (endObj - startObj) / 36e5;

      const idRes = await connection.execute(`
        SELECT 
            (SELECT NVL(MAX(postID), 0) + 1 FROM Post),
            (SELECT NVL(MAX(hikeID), 0) + 1 FROM Hike),
            (SELECT NVL(MAX(photoAlbumID), 0) + 1 FROM PhotoAlbums)
        FROM DUAL`);

      const newPostID = idRes.rows[0][0];
      const newHikeID = idRes.rows[0][1];
      const newAlbumID = idRes.rows[0][2];

      console.log("Generated IDs:", { newPostID, newHikeID, newAlbumID });

      await connection.execute(
        `INSERT INTO HikeTime (startTime, endTime, duration) 
                 VALUES (TO_TIMESTAMP(:s, 'YYYY-MM-DD HH24:MI'), TO_TIMESTAMP(:e, 'YYYY-MM-DD HH24:MI'), :d)`,
        [startTimestamp, endTimestamp, durationHours]
      );

      await connection.execute(
        `INSERT INTO PhotoAlbums (photoAlbumID, title, timestamp) 
                 VALUES (:id, :title, SYSDATE)`,
        [newAlbumID, `Album for ${title}`]
      );

      await connection.execute(
        `INSERT INTO Post (postID, title, content, visibility, photoAlbumID)
                 VALUES (:id, :title, :content, :vis, :aid)`,
        [newPostID, title, content, visibility, newAlbumID]
      );

      await connection.execute(
        `INSERT INTO Hike (hikeID, startTime, endTime, name, location, distanceCovered)
                 VALUES (:id, TO_TIMESTAMP(:s, 'YYYY-MM-DD HH24:MI'), TO_TIMESTAMP(:e, 'YYYY-MM-DD HH24:MI'), :name, :loc, 0)`,
        [newHikeID, startTimestamp, endTimestamp, trailName, trailLocation]
      );

      await connection.execute(
        `INSERT INTO PostForHike (email, hikeID, postID) 
                 VALUES (:email, :hid, :pid)`,
        [email, newHikeID, newPostID]
      );

      await connection.commit();

      return { success: true, postID: newPostID };
    } catch (err) {
      if (connection) {
        try {
          await connection.rollback();
        } catch (e) {
          console.error("Rollback failed", e);
        }
      }
      throw err;
    }
  });
}

module.exports = { createPost };
