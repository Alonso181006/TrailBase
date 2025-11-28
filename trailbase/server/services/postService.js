const { autoCommit } = require("oracledb");
const { withOracleDB } = require("../db/oraclePool");

//Insert
async function createPost(
  mail,
  title,
  content,
  visibility,
  trailName,
  trailLocation,
  date,
  startTime,
  endTime
) {
  return await withOracleDB(async (connection) => {
    const startTimestamp = `${date} ${startTime}`;
    const endTimestamp = `${date} ${endTime}`;

    const startObj = new Date(startTimestamp);
    const endObj = new Date(endTimestamp);
    const durationHours = (endObj - startObj) / 36e5;

    if (durationHours < 0)
      throw new Error("End time cannot be before start time.");

    const idRes = await connection.execute(`
      SELECT 
        (SELECT NVL(MAX(postID), 0) + 1 FROM Post) as newPostID,
        (SELECT NVL(MAX(hikeID), 0) + 1 FROM Hike) as newHikeID,
        (SELECT NVL(MAX(photoAlbumID), 0) + 1 FROM PhotoAlbums) as newAlbumID
      FROM DUAL
    `);
    const { NEWPOSTID, NEWHIKEID, NEWALBUMID } = idRes.rows[0];

    await connection.execute(
      `INSERT INTO HikeTime (startTime, endTime, duration)
       VALUES (
         TO_TIMESTAMP(:startTs, 'YYYY-MM-DD HH24:MI'), 
         TO_TIMESTAMP(:endTs, 'YYYY-MM-DD HH24:MI'), 
         :dur
       )`,
      [startTimestamp, endTimestamp, durationHours]
    );

    await connection.execute(
      `INSERT INTO PhotoAlbums (photoAlbumID, title, timestamp) 
       VALUES (:id, :title, SYSDATE)`,
      [NEWALBUMID, `Album for ${title}`]
    );

    await connection.execute(
      `INSERT INTO Post (postID, title, content, visibility, photoAlbumID)
       VALUES (:id, :title, :content, :vis, :albumId)`,
      [NEWPOSTID, title, content, visibility, NEWALBUMID]
    );

    await connection.execute(
      `INSERT INTO Hike (hikeID, startTime, endTime, name, location, distanceCovered)
       VALUES (
         :id, 
         TO_TIMESTAMP(:startTs, 'YYYY-MM-DD HH24:MI'), 
         TO_TIMESTAMP(:endTs, 'YYYY-MM-DD HH24:MI'), 
         :name, :loc, :dist
       )`,
      {
        id: NEWHIKEID,
        startTs: startTimestamp,
        endTs: endTimestamp,
        name: trailName,
        loc: trailLocation,
        dist: 0,
      }
    );

    await connection.execute(
      `INSERT INTO PostForHike (email, hikeID, postID)
       VALUES (:email, :hikeId, :postId)`,
      [email, NEWHIKEID, NEWPOSTID]
    );

    await connection.commit();
  }).catch((err) => {
    console.error("Oracle select error:", err);
    throw err;
  });
}

module.exports = {
  createPost,
};
