import React, { useEffect, useState, useRef } from "react";

export default function Dashboard() {
  const username = localStorage.getItem("username") || "user";
  const token = localStorage.getItem("token");
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [reorderMode, setReorderMode] = useState(false);
  const dragItem = useRef();
  const dragNode = useRef();
  const [message, setMessage] = useState("");

  const BACKEND_URL = "https://certy-backend-i7dk.onrender.com";

  useEffect(() => {
    fetchCertificates();
    // eslint-disable-next-line
  }, []);

  async function fetchCertificates() {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/cert/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCerts(data);
      } else {
        console.error("Fetch certs error", data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    try {
      const form = new FormData();
      form.append("title", title);
      form.append("description", description);
      if (imageFile) form.append("image", imageFile);
      const res = await fetch(`${BACKEND_URL}/api/cert/add`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.msg || "Add failed");
      setTitle(""); setDescription(""); setImageFile(null); setShowAdd(false);
      fetchCertificates();
    } catch (err) {
      alert(err.message);
    }
  }

  const handleDragStart = (e, index) => {
    dragItem.current = index;
    dragNode.current = e.target;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "");
    e.target.classList.add("dragging");
  };

  const handleDragEnter = (e, index) => {
    const currentItemIndex = dragItem.current;
    if (e.target === dragNode.current) return;
    setCerts(oldList => {
      const newList = JSON.parse(JSON.stringify(oldList));
      const item = newList.splice(currentItemIndex, 1)[0];
      newList.splice(index, 0, item);
      dragItem.current = index;
      return newList;
    });
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove("dragging");
    dragItem.current = null;
    dragNode.current = null;
  };

  const saveReorder = async () => {
    const orderedIds = certs.map(c => c._id);
    try {
      const res = await fetch(`${BACKEND_URL}/api/cert/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderedIds })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.msg || "Reorder failed");
      setReorderMode(false);
      fetchCertificates();
    } catch (err) {
      alert(err.message);
    }
  };

  const copyProfileLink = async () => {
    const link = `${window.location.origin}/u/${username}`;
    try {
      await navigator.clipboard.writeText(link);
      setMessage("Profile link copied to clipboard");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      alert("Copy failed");
    }
  };

  return (
    <div className="center-wrap">
      <div className="card" style={{ maxWidth: 840 }}>
        <h2>Dashboard</h2>
        <p className="muted">Welcome back, <b>{username}</b>!</p>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="btn" onClick={() => setShowAdd(true)}>+ Add Certificate</button>
          <button className="btn" onClick={() => setReorderMode(!reorderMode)}>
            {reorderMode ? "Cancel Reorder" : "Reorder Certificates"}
          </button>
          <button className="btn" onClick={copyProfileLink}>Share your profile</button>
        </div>

        {message && <p className="muted" style={{ marginTop: 8 }}>{message}</p>}

        {reorderMode && (
          <div className="reorder-bar">
            <button className="btn" onClick={saveReorder}>Done</button>
          </div>
        )}

        {loading ? <p className="muted">Loading certificates...</p> : (
          <div className="cert-list">
            {certs.length === 0 && <p className="muted">No certificates yet.</p>}
            {certs.map((c, idx) => (
              <div
                key={c._id}
                className={`cert-item${reorderMode ? " draggable" : ""}`}
                draggable={reorderMode}
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragEnter={(e) => reorderMode && handleDragEnter(e, idx)}
                onDragEnd={handleDragEnd}
              >
                <div className="cert-meta">
                  <div>
                    <div className="cert-title">{c.title}</div>
                    <div className="cert-desc">{c.description}</div>
                  </div>
                </div>
                {c.image && <img src={c.image} alt={c.title} />}
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <div style={{
          position: "fixed", inset: 0, display: "grid", placeItems: "center",
          background: "rgba(0,0,0,0.4)", zIndex: 2000
        }}>
          <form className="card" style={{ width: 520 }} onSubmit={handleAdd}>
            <h2>Add Certificate</h2>
            <label>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
            <label>Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button className="btn" type="submit">Upload</button>
              <button type="button" className="btn" onClick={() => setShowAdd(false)} style={{ background: "#999" }}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
