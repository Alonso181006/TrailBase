import React, { useState, useEffect } from "react";
import Notification from "../components/Notification";

export default function InsertPost({ userData }) {
    const [postID, setPostID] = useState("");
    const [postTitle, setPostTitle] = useState("");
    const [postContent, setPostContent] = useState("");
    const [visibility, setVisibility] = useState("public");
    const [photoAlbumID, setPhotoAlbumID] = useState("");
    const [hikeID, setHikeID] = useState("")
    const [albums, setAlbums] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    const [notification, setNotification] = useState({ message: "", type: "" });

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
        setNotification({ message: "", type: "" });

        if (!userData) {
            setNotification({ message: "Log in required to post!", type: "error" });
            return;
        }

        if (!postID || !photoAlbumID || !hikeID) {
            setNotification({ message: "PostID, PhotoAlbumID, and hikeID are all required", type: "error" });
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
                setNotification({ message: data.error || "Request failed", type: "error" });
                return;
            }

        } catch (err) {
            setNotification({ message: String(err), type: "error" });
            return;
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
                setNotification({ message: data.error || "Request failed", type: "error" });
                return;
            }
        } catch (err) {
            setNotification({ message: String(err), type: "error" });
            return;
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
                    setNotification({ message: "PostID already exists. Choose another PostID.", type: "error" });
                } else {
                    setNotification({ message: "Error: " + msg, type: "error" });
                }
                return;
            }
            // Insert succeeded
            setNotification({ message: "Post created successfully!", type: "success" });
            setPostID("");
            setPostTitle("");
            setPostContent("");
            setVisibility("public");
            setPhotoAlbumID("");
            setHikeID("");
            loadLeaderBoard(); // Refresh leaderboard to show updated counts
        } catch (err) {
            setNotification({ message: String(err), type: "error" });
        }
    }

    return (
        <div className="p-6">
            <Notification 
                message={notification.message}
                type={notification.type}
                onClose={() => setNotification({ message: "", type: "" })}
            />
            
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

            {albums.length === 0 && (
                <div className="text-gray-600 mt-3">No PhotoAlbums found.</div>
            )}

        </div>
    );
}
