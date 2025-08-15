import React, { useState, useEffect } from "react";

export default function ProfileSetup() {
  const username = localStorage.getItem("username") || "";
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [message, setMessage] = useState("");

  const BASE_URL = "https://certy-backend-i7dk.onrender.com";

  useEffect(() => {
    // fetch current profile if available
    (async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${BASE_URL}/api/profile/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        setFullName(data.fullname || "");
        setBio(data.bio || "");
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BASE_URL}/api/profile/me`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fullname: fullName, bio })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.msg || "Save failed");
      setMessage("Profile saved");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="center-wrap">
      <form className="card" onSubmit={save}>
        <h2>Welcome, {username}! Let’s set up your profile.</h2>

        <label>Full name</label>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" required />

        <label>Bio</label>
        <textarea rows="3" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell something about yourself" required />

        <button className="btn primary" type="submit">Save profile</button>
        {message && <p className="muted">{message}</p>}
      </form>
    </div>
  );
}
