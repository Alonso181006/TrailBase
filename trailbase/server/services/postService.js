const { withOracleDB } = require("../db/oraclePool");

function mapPostRows(rows) {
  return rows.map((row) => ({
    postID: row[0],
    title: row[1],
    content: row[2],
    username: row[3],
    pfpURL: row[4],
    trailName: row[5],
    hikeDate: row[6],
    likeCount: row[7],
    commentCount: row[8],
    isLiked: row[9] === 1,
    currentUserEmail: row[10],
  }));
}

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

async function deletePost(postID, userEmail) {
  return await withOracleDB(async (connection) => {
    try {
      const checkRes = await connection.execute(
        `SELECT pfh.hikeID, p.photoAlbumID
                 FROM Post p
                 JOIN PostForHike pfh ON p.postID = pfh.postID
                 WHERE p.postID = :pid AND pfh.email = :email`,
        [postID, userEmail]
      );

      if (checkRes.rows.length === 0) {
        throw new Error("Post not found or unauthorized");
      }

      const hikeID = checkRes.rows[0][0];
      const albumID = checkRes.rows[0][1];

      if (hikeID) {
        await connection.execute(`DELETE FROM Hike WHERE hikeID = :id`, [
          hikeID,
        ]);
      }

      if (albumID) {
        await connection.execute(
          `DELETE FROM PhotoAlbums WHERE photoAlbumID = :id`,
          [albumID]
        );
      }

      await connection.commit();
      return { success: true };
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

async function getFeed(currentUserEmail, type) {
  return await withOracleDB(async (connection) => {
    let sql = `
        SELECT 
            p.postID, p.title, p.content, 
            u.username, u.pfpURL, 
            h.name as trailName, 
            TO_CHAR(h.endTime, 'YYYY-MM-DD') as hikeDate,
            (SELECT COUNT(*) FROM Interactions i WHERE i.postID = p.postID AND i.type = 'like') as likeCount,
            (SELECT COUNT(*) FROM Interactions i WHERE i.postID = p.postID AND i.type = 'comment') as commentCount,
            (SELECT COUNT(*) FROM Interactions i WHERE i.postID = p.postID AND i.type = 'like' AND i.email = :email) as isLiked,
            pfh.email as authorEmail
        FROM Post p
        JOIN PostForHike pfh ON p.postID = pfh.postID
        JOIN Users u ON pfh.email = u.email
        JOIN Hike h ON pfh.hikeID = h.hikeID
    `;

    if (type === "dashboard") {
      sql += ` WHERE pfh.email = :email`;
    } else {
      sql += ` WHERE p.visibility = 'public' OR pfh.email = :email`;
    }

    sql += ` ORDER BY p.postID DESC`;

    const result = await connection.execute(sql, { email: currentUserEmail });
    return mapPostRows(result.rows);
  });
}

async function getComments(postID) {
  return await withOracleDB(async (connection) => {
    const sql = `
            SELECT i.content, u.username, u.pfpURL
            FROM Interactions i
            JOIN Users u ON i.email = u.email
            WHERE i.postID = :pid AND i.type = 'comment'
            ORDER BY i.timestamp ASC
        `;
    const result = await connection.execute(sql, [postID]);
    return result.rows.map((r) => ({
      content: r[0],
      username: r[1],
      pfpURL: r[2],
    }));
  });
}

async function addInteraction(email, postID, type, content = null) {
  return await withOracleDB(async (connection) => {
    const idRes = await connection.execute(
      `SELECT NVL(MAX(interactionID), 0) + 1 FROM Interactions WHERE postID = :pid`,
      [postID]
    );
    const newID = idRes.rows[0][0];

    await connection.execute(
      `INSERT INTO Interactions (postID, interactionID, type, content, timestamp, email)
             VALUES (:pid, :iid, :type, :content, SYSDATE, :email)`,
      { pid: postID, iid: newID, type, content, email }
    );

    await connection.commit();
    return { success: true };
  });
}

async function removeLike(email, postID) {
  return await withOracleDB(async (connection) => {
    await connection.execute(
      `DELETE FROM Interactions WHERE postID = :pid AND type = 'like' AND email = :email`,
      { pid: postID, email }
    );
    await connection.commit();
    return { success: true };
  });
}

async function getLeaderboard() {
  return await withOracleDB(async (connection) => {
    const result = await connection.execute(`
      SELECT u.username, COUNT(pfh.postID) as post_count
      FROM Users u
      JOIN PostForHike pfh ON u.email = pfh.email
      JOIN Post p ON pfh.postID = p.postID
      WHERE p.visibility = 'public'
      GROUP BY u.username
      ORDER BY post_count DESC
      FETCH FIRST 5 ROWS ONLY
    `);
    return result.rows;
  }).catch((err) => {
    console.error("Oracle select error:", err);
    throw err;
  });
}

module.exports = {
  createPost,
  deletePost,
  getFeed,
  getComments,
  addInteraction,
  removeLike,
  getLeaderboard,
};
