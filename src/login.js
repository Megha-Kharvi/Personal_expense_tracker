import React, { useState } from "react";
import "./login.css";

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // 🔐 Handle Login
  const handleLogin = (e) => {
    e.preventDefault();

    if (!username || !password) {
      alert("Please enter both username and password!");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() &&
        u.password === password
    );

    if (user) {
      localStorage.setItem("loggedInUser", username);
      localStorage.setItem("loggedIn", "true");
      onLogin(true);
    } else {
      alert("Invalid username or password!");
    }
  };

  // 📝 Handle Registration
  const handleRegister = (e) => {
    e.preventDefault();

    if (!username || !password || !confirmPassword) {
      alert("Please fill in all fields!");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find((u) => u.username.toLowerCase() === username.toLowerCase())) {
      alert("Username already exists! Please login instead.");
      return;
    }

    const newUser = { username, password };
    localStorage.setItem("users", JSON.stringify([...users, newUser]));
    alert("Registration successful! You can now log in.");

    setIsRegistering(false);
    setUsername("");
    setPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>💰 Personal Expense Tracker</h2>
        <p>{isRegistering ? "Create a new account" : "Login to your account"}</p>

        <form onSubmit={isRegistering ? handleRegister : handleLogin}>
          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {isRegistering && (
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          )}

          <button type="submit">
            {isRegistering ? "Register" : "Login"}
          </button>
        </form>

        <p className="toggle-text">
          {isRegistering ? "Already have an account?" : "Don't have an account?"}{" "}
          <span
            className="toggle-link"
            onClick={() => setIsRegistering(!isRegistering)}
          >
            {isRegistering ? "Login here" : "Register here"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;
