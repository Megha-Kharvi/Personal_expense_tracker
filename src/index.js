import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import Login from "./login";   // 👈 lowercase import
import "./index.css";

function Root() {
  const [loggedIn, setLoggedIn] = useState(false);

  // ✅ Check login state on app load
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("loggedIn");
    if (isLoggedIn === "true") {
      setLoggedIn(true);
    }
  }, []);

  // ✅ Handle Login success
  const handleLogin = (status) => {
    if (status) {
      setLoggedIn(true);
    }
  };

  // ✅ Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("loggedIn");
    setLoggedIn(false);
  };

  return (
    <>
      {loggedIn ? (
        <App onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<Root />);
