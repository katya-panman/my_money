import React, { useState, useEffect } from 'react';

const ExpensesList = () => {
  // 1. State: holds the array of expenses
  const [expenses, setExpenses] = useState([]);

  // 2. Side‑effect: fetch data when component mounts
  useEffect(() => {
    // fetch from /api/expenses/ (proxy forwards to Django)
    fetch('/api/expenses/')
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();       // parse JSON response
      })
      .then(data => setExpenses(data))  // update state
      .catch(err => console.error('Fetch error:', err));
  }, []);  // empty array = run once on mount

  // 3. Render: show a loading message until we have data
  if (!expenses.length) {
    return <p>Loading expenses…</p>;
  }
  // Sum up all amounts in the array
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);


  return (
    <div>
      <h2>Expenses</h2>
      <p><strong>Total:</strong> ${total.toFixed(2)}</p>
      <ul>
        {expenses.map(exp => (
          <li key={exp.id}>
            {/* exp.date is already an ISO string */}
            {exp.date} — <strong>{exp.category}</strong>: ${exp.amount.toFixed(2)}
            {exp.description && ` (${exp.description})`}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ExpensesList;
