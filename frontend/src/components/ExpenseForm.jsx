import React, { useState } from 'react';

const ExpenseForm = ({ onAdd }) => {
  // Controlled inputs
  const [amount, setAmount]       = useState('');
  const [date, setDate]           = useState(new Date().toISOString().substr(0,10));
  const [category, setCategory]   = useState('');
  const [description, setDescription] = useState('');
  const [error, setError]         = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();  // stop full‑page reload
    setError(null);

    const payload = { amount, date, category, description };
    try {
      const res = await fetch('/api/expenses/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const newExp = await res.json();
      onAdd(newExp);         // inform parent to update its list
      // clear form
      setAmount('');  
      setCategory('');  
      setDescription('');
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <input 
        type="date" 
        value={date} 
        onChange={e => setDate(e.target.value)} 
        required 
      />
      <input
        type="number" step="0.01" placeholder="Amount"
        value={amount} onChange={e => setAmount(e.target.value)}
        required
      />
      <input
        type="text" placeholder="Category"
        value={category} onChange={e => setCategory(e.target.value)}
        required
      />
      <input
        type="text" placeholder="Description (optional)"
        value={description} onChange={e => setDescription(e.target.value)}
      />
      <button type="submit">Add</button>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </form>
  );
};

export default ExpenseForm;
