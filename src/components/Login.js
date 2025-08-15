import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const BACKEND_URL = "https://certy-backend-i7dk.onrender.com";

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.msg || "Login failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);

      const to = location.state?.from?.pathname || "/dashboard";
      navigate(to, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-wrap">
      <form className="card" onSubmit={onSubmit}>
        <h2>Log in to Certy</h2>

        <label>Email</label>
        <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={onChange} required />

        <label>Password</label>
        <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={onChange} required />

        {error && <div className="alert error">{error}</div>}

        <button className="btn primary" disabled={busy}>{busy ? "Signing in..." : "Login"}</button>

        <p className="muted">New here? <Link to="/signup">Create an account</Link></p>
      </form>
    </div>
  );
}
