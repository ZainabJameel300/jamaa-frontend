import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { signIn } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import "../../style/SigninPage.css";

function SignInPage() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const signedInUser = await signIn(formData);
      setUser(signedInUser);
      if(signedInUser.role === "user"){

        navigate("/");
      }
      else{
        navigate(`/profile/${signedInUser._id}`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong. Try again.");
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
        <p className="auth-eyebrow">Welcome back</p>
        <h1 className="auth-title">Sign in to Jamaa</h1>

        <form onSubmit={handleSubmit} className="auth-form">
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
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />


          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"} <span aria-hidden="true">→</span>
          </button>
        </form>

        <hr className="auth-divider" />

        <p className="auth-switch">
          New here? <Link to="/sign-up">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default SignInPage;