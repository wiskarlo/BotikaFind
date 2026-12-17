import { useEffect, useState } from "react";
import logo from "./assets/logo-text.png";
import logoFull from "./assets/logo-full.png";
import SignIn from "./pages/SignIn";
import RxQueue from "./pages/RxQueue";
import MedicineManager from "./pages/MedicineManager";
import Analytics from "./pages/Analytics";
import Profile from "./pages/Profile";
import { initialQueue, initialInventory } from "./data";

const SYNC_URL = import.meta.env.VITE_LOCAL_SYNC_URL || "http://localhost:3001";

const pages = [
  ["queue", "Rx Queue", RxQueue],
  ["medicines", "Medicine Management", MedicineManager],
  ["analytics", "Analytics", Analytics],
  ["profile", "Profile", Profile],
];

const Burger = () => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

const User = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 4a3.2 3.2 0 110 6.4A3.2 3.2 0 0112 6zm0 13a8 8 0 01-6-2.7c.1-2 4-3.1 6-3.1s5.9 1.1 6 3.1A8 8 0 0112 19z" />
  </svg>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [splash, setSplash] = useState(null); 
  const [tab, setTab] = useState("queue");
  const [menuOpen, setMenuOpen] = useState(false);
  const [queue, setQueue] = useState(initialQueue);
  const [inv, setInv] = useState(initialInventory);

  useEffect(() => {
    fetch(`${SYNC_URL}/api/medicines`)
      .then((r) => (r.ok ? r.json() : null))
      .then((saved) => {
        if (Array.isArray(saved) && saved.length > 0) setInv(saved);
      })
      .catch(() => {});
  }, []);

  const handleSignIn = (loggedInUser) => {
    setUser(loggedInUser);
    setSplash({ mode: "login", name: loggedInUser?.name || "" });
    setTimeout(() => setSplash(null), 3000);
  };

  const handleLogout = () => {
    setSplash({ mode: "logout", name: "" });
    setMenuOpen(false);
    setTimeout(() => {
      setUser(null);
      setTab("queue");
    }, 350);
    setTimeout(() => setSplash(null), 3000);
  };

  const Page = pages.find((p) => p[0] === tab)?.[2] || RxQueue;

  return (
    <>
      {splash && (
        <div className="bf-splash">
          <img src={logoFull} alt="BotikaFind" className="bf-splash-logo" />
          <div className="bf-splash-text">
            {splash.mode === "login" && (
              <>
                <h2>Welcome, RPh {splash.name}</h2>
                <p>Pharmacist Verification &amp; Pharmacy Portal (RA 10918)</p>
              </>
            )}
            <div className="bf-splash-bar">
              <span />
            </div>
          </div>
        </div>
      )}

      {!user ? (
        <SignIn onSignIn={handleSignIn} />
      ) : (
        <div className="bf-dashboard-enter">
          <header>
            <div className="l">
              <button
                className="ic"
                aria-label="Menu"
                onClick={() => setMenuOpen((o) => !o)}
              >
                <Burger />
              </button>
              <img src={logo} alt="botikafind" />
            </div>
            <button
              className="ic"
              aria-label="Profile"
              title="Pharmacist Profile"
              onClick={() => {
                setTab("profile");
                setMenuOpen(false);
              }}
            >
              <User />
            </button>
          </header>

          {menuOpen && (
            <div className="panel menu">
              {pages.map(([k, l]) => (
                <button
                  key={k}
                  className={tab === k ? "on" : ""}
                  onClick={() => {
                    setTab(k);
                    setMenuOpen(false);
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          )}

          <main onClick={() => menuOpen && setMenuOpen(false)}>
            <Page
              queue={queue}
              setQueue={setQueue}
              inv={inv}
              setInv={setInv}
              user={user}
              setUser={setUser}
              onLogout={handleLogout}
            />
          </main>
        </div>
      )}
    </>
  );
}
