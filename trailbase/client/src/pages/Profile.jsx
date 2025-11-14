import React, { useEffect, useState } from "react";

function Profile({ userData }) {
  const [preview, setPreview] = useState("");
  const [formData, setFormData] = useState({
    email: userData?.email || "",
    username: userData?.username || "",
    name: "",
    password: "",
    pfpURL: userData?.pfpURL || "",
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userData?.email) return;

      try {
        const res = await fetch("/api/get-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: userData.email }),
        });

        const data = await res.json();
        if (data.success && data.info) {
          setFormData((prev) => ({
            ...prev,
            ...data.info,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
      }
    };

    fetchUser();
  }, [userData]);

  const handleImageChange = (e) => {
    const newFile = e.target.files[0];
    if (!newFile) return;

    const previewURL = URL.createObjectURL(newFile);
    setPreview(previewURL);
    setFile(newFile);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const uploadToCloudinary = async () => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "trailbase_images");

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/df9ba8tv5/image/upload`,
      { method: "POST", body: data }
    );

    const result = await res.json();
    if (!result.secure_url) {
      alert("Image upload failed.");
      return;
    }

    return result.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalPfpURL = formData.pfpURL;

    if (file) {
      try {
        finalPfpURL = await uploadToCloudinary();
      } catch (err) {
        alert("Failed to upload profile picture.", err);
        return;
      }
    }

    const payload = {
      ...formData,
      pfpURL: finalPfpURL,
    };

    try {
      const res = await fetch("/api/update-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        alert("Profile updated successfully!");
      } else {
        alert("Failed to update profile.");
      }
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  const displayedImage = preview || formData.pfpURL || "/default-pfp.png";

  return (
    <div className="max-w-lg mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-6">Edit Profile</h2>

      <div className="flex flex-col items-center mb-6">
        <img
          src={displayedImage}
          alt="Profile"
          className="w-32 h-32 rounded-full object-cover border cursor-pointer hover:opacity-80 transition"
          onClick={() => document.getElementById("pfp-input").click()}
        />

        <input
          id="pfp-input"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          readOnly
          className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
        />

        <input
          name="username"
          type="text"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg"
        />

        <input
          name="name"
          type="text"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg"
        />

        <input
          name="password"
          type="password"
          placeholder="New Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-3 border border-gray-300 rounded-lg"
        />

        <button
          type="submit"
          className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default Profile;
