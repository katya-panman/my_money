import React, { useState, useEffect } from 'react';
import ExpenseForm from './ExpenseForm';

const ExpensesList = () => {
  // state
  const [expenses, setExpenses] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  // fetch on mount
  useEffect(() => {
    fetch('/api/expenses/')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => setExpenses(data))
      .catch(err => setError(err))
      .finally(() => setLoading(false));
  }, []);

  // helper to append
  const addExpense = exp => setExpenses(prev => [...prev, exp]);

  // currency formatter (NIS)
  const formatter = new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
  });

  // total calculation
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // 1) Loading state
  if (loading) {
    return <p>Loading expenses…</p>;
  }

  // 2) Error state
  if (error) {
    return <p style={{ color: 'red' }}>Error: {error.message}</p>;
  }

  // 3) Main render: always show form, then either “no data” or the list
  return (
    <div>
      <h2>Expenses</h2>

      {/* Always render your form */}
      <ExpenseForm onAdd={addExpense} />

      {/* Show total even if zero */}
      <p>
        <strong>Total:</strong> {formatter.format(total)}
      </p>

      {expenses.length === 0
        ? <p>No expenses yet. Add one above!</p>
        : (
          <ul>
            {expenses.map(exp => (
              <li key={exp.id}>
                {exp.date} — <strong>{exp.category}</strong>:{' '}
                {formatter.format(exp.amount)}
                {exp.description && ` (${exp.description})`}
              </li>
            ))}
          </ul>
        )
      }
    </div>
  );
};

export default ExpensesList;
