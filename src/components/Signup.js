import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const BASE_URL = "https://certy-backend-i7dk.onrender.com";

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.msg || "Signup failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      navigate("/profile-setup", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-wrap">
      <form className="card" onSubmit={onSubmit}>
        <h2>Create your account</h2>

        <label>Username</label>
        <input name="username" placeholder="e.g. leo" value={form.username} onChange={onChange} required />

        <label>Email</label>
        <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />

        <label>Password</label>
        <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={onChange} required minLength={6} />

        {error && <div className="alert error">{error}</div>}

        <button className="btn primary" disabled={busy}>{busy ? "Creating..." : "Sign up"}</button>

        <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
