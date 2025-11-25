import React, { useState } from "react";

export default function InsertPost() {
  const [postID, setPostID] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [photoAlbumID, setPhotoAlbumID] = useState("");
//   const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function onSubmit(e) {
    e && e.preventDefault();
    setError(null);
    if (!postID || !photoAlbumID) {
      setError("PostID and PhotoAlbumID required");
      return;
    }

    try {
      const res = await fetch("/api/post/check-album-avail", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                photoAlbumID: Number(photoAlbumID)
            }),
      });
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Request failed");
        return;
      }

    } catch (err) {
        setError(String(err));
    }

    try {
      const res = await fetch("/api/post/insert-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            postID: Number(postID),
            postTitle: postTitle, 
            postContent: postContent, 
            visibility: visibility,
            photoAlbumID: Number(photoAlbumID)
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || "";
        
        if (msg.includes("ORA-00001")) {
          setError("PostID already exists. Choose another PostID.");
        } else {
          setError("Unexpected error: " + msg || "Request failed");
        }
        return;
      }
      // Insert succeeded
      setSuccess("Post created successfully!");
      setPostID("");
      setPostTitle("");
      setPostContent("");
      setVisibility("public");
      setPhotoAlbumID("");
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-xl mb-4">Create New Post</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="block text-sm">PostID</label>
          <input value={postID} onChange={(e) => setPostID(e.target.value)} type="number" step="1" className="border p-1 w-full" />
        </div>

        <div>
          <label className="block text-sm">Title</label>
          <input value={postTitle} onChange={(e) => setPostTitle(e.target.value)} className="border p-1 w-full" />
        </div>

        <div>
          <label className="block text-sm">Content</label>
          <input value={postContent} onChange={(e) => setPostContent(e.target.value)} className="border p-1 w-full" />
        </div>

        <div>
          <label className="block text-sm">Visibility</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            className="border p-1 w-full"
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        <div>
          <label className="block text-sm">PhotoAlbumID</label>
          <input value={photoAlbumID} onChange={(e) => setPhotoAlbumID(e.target.value)} type="number" step="1" className="border p-1 w-full" />
        </div>

        <div>
          <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded">Submit</button>
        </div>
      </form>

      {error && <div className="text-red-600 mt-3">{error}</div>}
      {success && <div className="text-green-600 mt-3">{success}</div>}

      {/* <h3 className="mt-6">Users</h3>
      <ul className="list-disc pl-6">
        {users.map((u, i) => (
          <li key={i}>{typeof u === "string" ? u : u[0] || JSON.stringify(u)}</li>
        ))}
      </ul> */}
    </div>
  );
}
