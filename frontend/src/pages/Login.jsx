import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import api from "../api";

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (localStorage.getItem("access")) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login/", { username, password });
      localStorage.setItem("access", data.access);
      localStorage.setItem("refresh", data.refresh);
      const profile = await api.get("/auth/me/");
      localStorage.setItem("role", profile.data.role);
      localStorage.setItem("username", profile.data.username);
      navigate("/", { replace: true });
    } catch (requestError) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      setError(
        requestError.response?.status === 401
          ? "Those login details were not recognized."
          : "Could not reach the server. Check that the backend is running.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand"><span className="brand-mark">E</span> Enterprise<span className="brand-light">Hub</span></div>
        <p className="eyebrow">BUSINESS MANAGEMENT PLATFORM</p>
        <h1>Welcome back</h1>
        <p className="login-subtitle">Sign in to continue to your workspace.</p>
        <form className="login-form" onSubmit={submit}>
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="primary-button login-submit" type="submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="login-note">User accounts are managed by your administrator.</p>
      </section>
      <div className="login-decoration"><span>Clarity for your business.</span><p>Your people, customers, and inventory — all in one place.</p></div>
    </main>
  );
}
