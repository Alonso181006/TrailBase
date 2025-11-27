import React, { useState, useEffect } from "react";

export default function InsertPost({ userData }) {
    const [postID, setPostID] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [postContent, setPostContent] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [photoAlbumID, setPhotoAlbumID] = useState("");
    const [hikeID, setHikeID] = useState("")
    const [albums, setAlbums] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    async function loadAlbums() {
        try {
            const res = await fetch("/api/post/get-albums");
            const data = await res.json();
            if (!res.ok) {
                console.error("Album fetch failed");
                return;
            }
            setAlbums(data.albums);
        } catch (err) {
            console.error("Album load error:", err);
        }
    }

    async function loadLeaderBoard() {
        try {
            const res = await fetch("/api/post/get-leaderboard");
            const data = await res.json();
            if (!res.ok) {
                console.error("Leaderboard fetch failed");
                return;
            }
            setLeaderboard(data.rows);
        } catch (err) {
            console.error("Leaderboard load error:", err);
        }
    }

    useEffect(() => {
        loadAlbums();
        loadLeaderBoard();
    }, []);

    async function onSubmit(e) {
        e && e.preventDefault();
        setError(null);

        if (!userData) {
            setError("Log in required to Post!");
            return;
        }

        if (!postID || !photoAlbumID || !hikeID) {
            setError("PostID, PhotoAlbumID, and hikeID are all required");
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
            const res = await fetch("/api/post/check-hike-avail", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: userData.email,
                    hikeID: Number(hikeID)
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
                    photoAlbumID: Number(photoAlbumID),
                    email: userData.email,
                    hikeID: Number(hikeID)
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
            <h2 className="text-xl font-semibold mb-3">All-time Posters</h2>

            <table className="table-auto border text-sm w-full">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border px-3 py-2 text-left">User</th>
                        <th className="border px-3 py-2 text-left">Count</th>
                    </tr>
                </thead>


                <tbody>
                    {leaderboard.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                            <td className="border px-3 py-2">{row.USERNAME || row[0]}</td>
                            <td className="border px-3 py-2">{row.POST_COUNT || row[1]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={loadLeaderBoard}>
                Refresh Leaderboard
            </button>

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
                    <label className="block text-sm">HikeID</label>
                    <input value={hikeID} onChange={(e) => setHikeID(e.target.value)} type="number" step="1" className="border p-1 w-full" />
                </div>

                <div>
                    <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded">Submit</button>
                </div>
            </form>

            {error && <div className="text-red-600 mt-3">{error}</div>}
            {success && <div className="text-green-600 mt-3">{success}</div>}

            <h2 className="text-lg font-semibold mb-2">Available Photo Albums</h2>

            <table className="table-auto border text-sm w-full">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border px-2 py-1">Album ID</th>
                        <th className="border px-2 py-1">Title</th>
                        <th className="border px-2 py-1">Description</th>
                        <th className="border px-2 py-1">Created At</th>
                    </tr>
                </thead>
                <tbody>
                    {albums.map((a) => (
                        <tr key={a.PHOTOALBUMID}>
                            <td className="border px-2 py-1">{a.PHOTOALBUMID || a[0]}</td>
                            <td className="border px-2 py-1">{a.TITLE || a[1]}</td>
                            <td className="border px-2 py-1">{a.DESCRIPTION || a[2]}</td>
                            <td className="border px-2 py-1">{a.TIMESTAMP || a[3]}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {albums.length === 0 && (
                <div className="text-gray-600 mt-3">No PhotoAlbums found.</div>
            )}

        </div>
    );
}
