import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider.jsx";

const demoAccounts = {
  customer: { email: "customer@quickbite.com", password: "customer123" },
  admin: { email: "admin@quickbite.com", password: "admin123" },
};

export function LoginPage() {
  const { login, register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: demoAccounts.customer.email,
    password: demoAccounts.customer.password,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const user =
        mode === "login"
          ? await login({ email: form.email, password: form.password })
          : await register(form);

      navigate(user.role === "admin" ? "/admin" : "/restaurants");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (role) => {
    setMode("login");
    setForm((current) => ({
      ...current,
      email: demoAccounts[role].email,
      password: demoAccounts[role].password,
    }));
  };

  const handleGoogleLogin = async () => {
    setBusy(true);
    setError("");

    try {
      const user = await googleLogin({
        name: "Aarav Google",
        email: "google.user@quickbite.com",
        picture: "https://ui-avatars.com/api/?name=Aarav+Google&background=f97316&color=fff",
      });
      navigate(user.role === "admin" ? "/admin" : "/restaurants");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="hero-panel">
        <span className="eyebrow">QuickBite</span>
        <h1>Order from nearby restaurants without the clutter.</h1>
        <p>Browse menus, save delivery addresses, pay your way, and track each order in one place.</p>

        <div className="feature-list">
          <div>
            <strong>Customer</strong>
            <p>Browse restaurants, add items to cart, and place orders in minutes.</p>
          </div>
          <div>
            <strong>Restaurant</strong>
            <p>Menus, availability, and incoming orders stay organized in one flow.</p>
          </div>
          <div>
            <strong>Admin</strong>
            <p>Manage users, restaurants, and orders from a single dashboard.</p>
          </div>
        </div>
      </section>

      <section className="auth-card">
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
            type="button"
          >
            Login
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => setMode("register")}
            type="button"
          >
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>

          {mode === "register" ? (
            <label>
              Full name
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Enter your name"
                required
              />
            </label>
          ) : null}

          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Enter your password"
              required
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-button" disabled={busy} type="submit">
            {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
          <button className="social-button" disabled={busy} onClick={handleGoogleLogin} type="button">
            Continue with Google
          </button>
        </form>

        <div className="demo-box">
          <p>Quick access</p>
          <div className="demo-actions">
            <button onClick={() => fillDemo("customer")} type="button">
              Customer
            </button>
            <button onClick={() => fillDemo("admin")} type="button">
              Admin
            </button>
          </div>
          <small>Use these sample accounts to explore the app quickly.</small>
        </div>
      </section>
    </div>
  );
}
