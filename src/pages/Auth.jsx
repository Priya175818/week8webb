import React from "react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CheckSquare, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try { if (isSignup) await signup(form); else await login({ email: form.email, password: form.password }); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Unable to connect. Please try again."); }
    finally { setBusy(false); }
  };
  return <main className="auth-page"><section className="auth-card">
    <div className="brand auth-brand"><span className="brand-icon"><CheckSquare size={22}/></span> TaskFlow</div>
    <p className="eyebrow">YOUR DAY, ORGANIZED</p><h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
    <p className="muted">{isSignup ? "Start organizing your work, one task at a time." : "Sign in to pick up where you left off."}</p>
    {error && <div className="notice error" role="alert">{error}</div>}
    <form onSubmit={submit} className="auth-form">
      {isSignup && <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="60"/></label>}
      <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required autoComplete="email"/></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={change} placeholder="At least 8 characters" required minLength="8" autoComplete={isSignup ? "new-password" : "current-password"}/></label>
      <button className="primary full" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={17}/> Please wait…</> : isSignup ? "Create account" : "Sign in"}</button>
    </form>
    <p className="auth-switch">{isSignup ? "Already have an account?" : "New to TaskFlow?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
  </section><p className="auth-foot">Simple planning. Meaningful progress.</p></main>;
}
