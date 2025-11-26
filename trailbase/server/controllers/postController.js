const postService = require("../services/postService");

async function insertPost(req, res) {
    try {
        const { postID, postTitle, postContent, visibility, photoAlbumID } = req.body;
    
        if (!postID || !photoAlbumID) {
          return res.status(400).json({ success: false, error: "PostID and PhotoAlbumID required"});
        }
        
        await postService.insertPost(postID, postTitle, postContent, visibility, photoAlbumID);

        res.json({
          success: true,
        });
      } catch (err) {
        console.error("Error inserting post into database:", err);
        res.status(500).json({ success: false, error: err.message });
    }
}


async function isAlbumAvail(req, res) {
    try {
        const {photoAlbumID } = req.body;
    
        if (!photoAlbumID) {
          return res.status(400).json({ success: false, error: "PhotoAlbumID required"});
        }

        const albumExists = await postService.isAlbumCreated(photoAlbumID);

        if (!albumExists) {
            return res.status(400).json({
                success: false,
                error: "PhotoAlbumID does not exist"
            });
        }
        
        const albumAlreadyUsed = await postService.isAlbumUnique(photoAlbumID);

        if (albumAlreadyUsed) {
            return res.status(400).json({
                success: false,
                error: "PhotoAlbumID already used"
            });
        }
      
        return res.json({
            success: true,
            message: "PhotoAlbumID is available"
        });

      } catch (err) {
        console.error("Error inserting post into database:", err);
        res.status(500).json({ success: false, error: err.message });
      }
}

async function getAlbums(req, res) {
    try {
      const albums = await postService.getAlbums();
      res.json({ albums: albums });
    } catch (err) {
      console.error("Get albums error:", err);
      res.status(500).json({ error: "Failed to fetch albums" });
    }
  }

module.exports = {insertPost, isAlbumAvail, getAlbums};
