// File: frontend/src/components/ExpensesList.jsx
import React, { useState, useEffect } from 'react';
import ExpenseForm from './ExpenseForm';

import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';

const ExpensesList = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch expenses from the API
  const fetchExpenses = () => {
    setLoading(true);
    fetch('/api/expenses/')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setExpenses(data))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchExpenses, []);

  // Soft-delete an expense by ID
  const deleteExpense = async (id) => {
    try {
      const res = await fetch(`/api/expenses/${id}/`, { method: 'DELETE' });
      if (res.ok || res.status === 204) {
        setExpenses((prev) => prev.filter((exp) => exp.id !== id));
      } else {
        throw new Error(`Delete failed: ${res.status}`);
      }
    } catch (err) {
      console.error(err);
      setError(err);
    }
  };

  const addExpense = (exp) => setExpenses((prev) => [...prev, exp]);

  // Currency formatter for NIS
  const formatter = new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
  });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  if (loading) {
    return <Typography>Loading expenses…</Typography>;
  }

  if (error) {
    return <Typography color="error">Error: {error.message}</Typography>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Expenses
      </Typography>

      <ExpenseForm onAdd={addExpense} />

      <Typography variant="subtitle1" align="right" gutterBottom>
        <strong>Total:</strong> {formatter.format(total)}
      </Typography>

      {expenses.length === 0 ? (
        <Typography>No expenses yet. Add one above!</Typography>
      ) : (
        <Paper elevation={1}>
          <List>
            {expenses.map((exp, idx) => (
              <React.Fragment key={exp.id}>
                {idx > 0 && <Divider component="li" />}
                <ListItem
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => deleteExpense(exp.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={`${exp.date} — ${exp.category}`}
                    secondary={exp.description || null}
                  />
                  <Typography>
                    {formatter.format(exp.amount)}
                  </Typography>
                </ListItem>
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}
    </Box>
  );
};

export default ExpensesList;
