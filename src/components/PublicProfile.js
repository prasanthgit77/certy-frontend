import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "./Navbar"; // import your main Navbar component

export default function PublicProfile() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [showSignupPopup, setShowSignupPopup] = useState(false);

  const BASE_URL = "https://certy-backend-i7dk.onrender.com";

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/profile/public/${username}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json?.msg || "Profile not found");
        setData(json);
      } catch (err) {
        console.error(err);
        setError(err.message);
      }
    })();

    const t = setTimeout(() => setShowSignupPopup(true), 10000);
    return () => clearTimeout(t);
  }, [username]);

  if (error) return <div className="center-wrap"><div className="card">{error}</div></div>;
  if (!data) return <div className="center-wrap"><div className="card">Loading...</div></div>;

  const { user, certificates } = data;

  return (
    <>
      {/* Use main Navbar */}
      <Navbar />

      {/* Add top padding so content doesn't go under navbar */}
      <div style={{ paddingTop: "80px" }}>
        <div className="center-wrap">
          <div className="card" style={{ maxWidth: 720 }}>
            <h2>{user.username} {user.fullname && `(${user.fullname})`}</h2>
            {user.bio && <p className="muted">{user.bio}</p>}

            <div className="cert-list">
              {certificates.length === 0 && <p className="muted">No certificates to show.</p>}
              {certificates.map(cert => (
                <div key={cert._id} className="cert-item">
                  <div className="cert-meta">
                    <div className="cert-title">{cert.title}</div>
                  </div>
                  <div className="cert-desc">{cert.description}</div>
                  {cert.image && <img src={cert.image} alt={cert.title} />}
                </div>
              ))}
            </div>
          </div>

          {/* Centered signup popup */}
          {showSignupPopup && (
            <div style={{
              position: "fixed",
              inset: 0,
              display: "grid",
              placeItems: "center",
              background: "rgba(0,0,0,0.4)",
              zIndex: 2000
            }}>
              <div className="card" style={{ padding: 24, maxWidth: 320, textAlign: "center" }}>
                <p style={{ margin: 0 }}>Want your own Certy profile?</p>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
                  <button className="btn" onClick={() => navigate("/signup")}>Signup</button>
                  <button className="ghost" onClick={() => setShowSignupPopup(false)}>Dismiss</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

