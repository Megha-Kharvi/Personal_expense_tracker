import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  // Initialize expenses from localStorage directly
  const [expenses, setExpenses] = useState(() => {
    const savedExpenses = localStorage.getItem("expenses");
    return savedExpenses ? JSON.parse(savedExpenses) : [];
  });

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = () => {
    if (!title.trim()) {
      alert("Please enter a valid title");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount greater than 0");
      return;
    }

    const newExpense = {
      id: Date.now(),
      title: title.trim(),
      amount: parseFloat(amount),
    };
    setExpenses((prevExpenses) => [...prevExpenses, newExpense]);
    setTitle("");
    setAmount("");
  };

  const deleteExpense = (id) => {
    setExpenses((prevExpenses) => prevExpenses.filter((expense) => expense.id !== id));
  };

  const totalAmount = expenses.reduce((total, exp) => total + exp.amount, 0);

  return (
    <div className="App">
      <h1>Personal Expense Tracker 💰</h1>

      <div className="form">
        <input
          type="text"
          placeholder="Expense Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button onClick={addExpense}>Add Expense</button>
      </div>

      <h2>Expenses</h2>
      {expenses.length === 0 ? (
        <p>No expenses added yet.</p>
      ) : (
        <ul>
          {expenses.map((expense) => (
            <li key={expense.id}>
              {expense.title} - ₹{expense.amount.toFixed(2)}
              <button className="delete-btn" onClick={() => deleteExpense(expense.id)}>
                ❌
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3>Total: ₹{totalAmount.toFixed(2)}</h3>
    </div>
  );
}

export default App;
