import React, { useState, useEffect } from "react";
import "./App.css";
import { jsPDF } from "jspdf";
import { saveAs } from "file-saver";

function App({ onLogout }) {
  // 🧠 Get the currently logged-in username
  const loggedInUser = localStorage.getItem("loggedInUser");

  // ✅ State variables
  const [expenses, setExpenses] = useState([]);
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [editingId, setEditingId] = useState(null);

  const categories = ["Food", "Travel", "Shopping", "Bills", "Others"];

  // ✅ Fetch expenses from backend (MongoDB)
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/expenses/${loggedInUser}`);
        const data = await res.json();
        setExpenses(data);
      } catch (err) {
        console.error("❌ Error fetching expenses:", err);
      }
    };

    if (loggedInUser) fetchExpenses();
  }, [loggedInUser]);

  // ✅ Add or Update Expense
  const handleAddExpense = async (e) => {
    e.preventDefault();

    if (!item || !amount || !category || !date) {
      alert("Please fill all fields!");
      return;
    }

    const newExpense = {
      username: loggedInUser,
      item,
      amount: parseFloat(amount),
      category,
      date,
    };

    try {
      const response = await fetch("http://localhost:5000/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExpense),
      });

      if (!response.ok) throw new Error("Failed to save expense");

      const savedExpense = await response.json();
      setExpenses((prev) => [...prev, savedExpense]);

      // Reset form
      setItem("");
      setAmount("");
      setCategory("");
      setDate("");
      setEditingId(null);
    } catch (error) {
      console.error("❌ Error saving expense:", error);
      alert("Failed to save expense. Check console for details.");
    }
  };

  // ✅ Delete Expense
  const handleDelete = (id) => {
    const updated = expenses.filter((exp) => exp._id !== id);
    setExpenses(updated);
  };

  // ✅ Edit Expense (local UI)
  const handleEdit = (exp) => {
    setItem(exp.item);
    setAmount(exp.amount);
    setCategory(exp.category);
    setDate(exp.date);
    setEditingId(exp._id);
  };

  // ✅ Filter by Date
  const filteredExpenses = filterDate
    ? expenses.filter((exp) => exp.date === filterDate)
    : expenses;

  // ✅ Group by Category + Total
  const groupedExpenses = categories.map((cat) => {
    const items = filteredExpenses.filter((e) => e.category === cat);
    const total = items.reduce((sum, e) => sum + e.amount, 0);
    return { category: cat, items, total };
  });

  // ✅ Overall Total
  const overallTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  // ✅ Export to CSV
  const exportToCSV = () => {
    const headers = ["Item,Amount,Category,Date"];
    const rows = filteredExpenses.map(
      (e) => `${e.item},${e.amount},${e.category},${e.date}`
    );
    const csvContent = [headers, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `${loggedInUser}_Expense_Report.csv`);
  };

  // ✅ Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(`${loggedInUser}'s Expense Report`, 14, 20);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    let y = 40;
    groupedExpenses.forEach((group) => {
      if (group.items.length > 0) {
        doc.setFontSize(14);
        doc.text(`${group.category} — Total ₹${group.total.toFixed(2)}`, 14, y);
        y += 6;
        doc.setFontSize(11);
        group.items.forEach((e) => {
          doc.text(`${e.item} - ₹${e.amount} (${e.date})`, 20, y);
          y += 5;
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
        });
        y += 8;
      }
    });

    doc.setFontSize(14);
    doc.text(`Overall Total: ₹${overallTotal.toFixed(2)}`, 14, y);
    doc.save(`${loggedInUser}_Expense_Report.pdf`);
  };

  return (
    <div className="App">
      {/* 🔒 Logout + Welcome */}
      <div className="logout-section">
        <p className="welcome-text">👋 Welcome, {loggedInUser}</p>
        <button className="logout-btn" onClick={onLogout}>
          🚪 Logout
        </button>
      </div>

      <h1>💰 Personal Expense Tracker</h1>

      {/* ➕ Add Expense Form */}
      <form onSubmit={handleAddExpense} className="expense-form">
        <input
          type="text"
          placeholder="Enter item name"
          value={item}
          onChange={(e) => setItem(e.target.value)}
        />
        <input
          type="number"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="submit">
          {editingId ? "Update Expense" : "Add Expense"}
        </button>
      </form>

      {/* 📅 Filter Section */}
      <div className="filter-section">
        <label>Filter by Date: </label>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
        />
        <button onClick={() => setFilterDate("")}>Clear</button>
      </div>

      {/* 📦 Category Blocks */}
      {groupedExpenses.map((group) => (
        <div key={group.category} className="category-block">
          <h2>
            {group.category}{" "}
            <span className="total">— Total: ₹{group.total.toFixed(2)}</span>
          </h2>
          {group.items.length > 0 ? (
            <ul>
              {group.items.map((e) => (
                <li key={e._id}>
                  <div>
                    <strong>{e.item}</strong> — ₹{e.amount} —{" "}
                    <em>{e.date}</em>
                  </div>
                  <div className="actions">
                    <button onClick={() => handleEdit(e)}>✏️ Edit</button>
                    <button onClick={() => handleDelete(e._id)}>🗑️ Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>No expenses in this category</p>
          )}
        </div>
      ))}

      {/* 💵 Overall Total */}
      <div className="overall-total">
        <h3>💵 Overall Total: ₹{overallTotal.toFixed(2)}</h3>
      </div>

      {/* 📁 Export Buttons */}
      <div className="export-buttons">
        <button onClick={exportToCSV}>📄 Export CSV</button>
        <button onClick={exportToPDF}>📘 Export PDF</button>
      </div>
    </div>
  );
}

export default App;
