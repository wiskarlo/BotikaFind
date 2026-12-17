import { useState } from "react";
import logo from "../assets/logo-full.png";
import pharmacyBg from "../assets/pharmacy-bg.png";

const SYNC_URL = import.meta.env.VITE_LOCAL_SYNC_URL || "http://localhost:3001";

export default function SignIn({ onSignIn }) {
  const [f, setF] = useState({ email: "", password: "", prc: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\d{6,8}$/.test(f.prc.trim())) {
      return setErr("Enter your 6 to 8 digit PRC license number.");
    }

    setBusy(true);
    setErr("");
    try {
      const res = await fetch(`${SYNC_URL}/api/pharmacists/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: f.email.trim(),
          password: f.password,
          prc: f.prc.trim().padStart(7, "0"),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed.");
      onSignIn(data);
    } catch (error) {
      setErr(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <section
        className="hero"
        style={{
          backgroundColor: "var(--g)",
          backgroundImage: `radial-gradient(circle at 20% 10%, rgba(42, 82, 66, 0.84), rgba(30, 59, 47, 0.92) 60%), url(${pharmacyBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <img src={logo} alt="botikafind" />
        <h2>Gamot na abot-kaya, sigurado sa botika.</h2>
        <p>
          Only licensed pharmacists and registered drugstore staff can sign in.
          Every approval is logged with your PRC number (RA 10918).
        </p>
      </section>
      <form className="form" onSubmit={submit}>
        <h1 style={{ fontSize: 30, marginBottom: 6 }}>Pharmacist sign in</h1>
        <p className="mut" style={{ marginBottom: 22 }}>
          Gamot na abot-kaya, sigurado sa botika.
        </p>
        <label htmlFor="e">Email</label>
        <input
          id="e"
          type="email"
          required
          value={f.email}
          onChange={set("email")}
          autoComplete="username"
        />
        <label htmlFor="p">Password</label>
        <input
          id="p"
          type="password"
          required
          value={f.password}
          onChange={set("password")}
          autoComplete="current-password"
        />
        <label htmlFor="l">PRC license number</label>
        <input
          id="l"
          inputMode="numeric"
          required
          value={f.prc}
          onChange={set("prc")}
          placeholder="0089412"
        />
        <div className="err" role="alert">
          {err}
        </div>
        <button className="btn" style={{ padding: 14 }} disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
