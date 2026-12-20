import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { useAuth } from "../../context/AuthContext";
import { signIn, signUp } from "../../services/authService";
import "../../style/SigninPage.css";

function SignupPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    let accountCreated = false;

    try {
      await signUp(formData);
      accountCreated = true;

      const user = await signIn({
        email: formData.email,
        password: formData.password,
      });

      setUser(user);
      navigate("/personality-test", { replace: true });
    } catch (err) {
      setError(
        accountCreated
          ? "Your account was created. Use the Sign in link below to continue."
          : err?.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-art">
        <h2 className="auth-tagline">
          Good things
          <br />
          happen together.
        </h2>
      </section>

      <section className="auth-card">
        <p className="auth-eyebrow">Join us</p>
        <h1 className="auth-title">Create your account</h1>

        <form onSubmit={handleSubmit} className="auth-form auth-form--signup">
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            name="fullName"
            placeholder="Zainab Jameel"
            value={formData.fullName}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            placeholder="zainabjameel300"
            value={formData.username}
            onChange={handleChange}
            autoComplete="username"
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="At least 6 characters"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={6}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Creating account…" : "Create account"} <span aria-hidden="true">→</span>
          </button>
        </form>

        <hr className="auth-divider" />

        <p className="auth-switch">
          Already have an account? <Link to="/sign-in">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

export default SignupPage;
