// File: frontend/src/components/ExpensesList.jsx
import React, { useState, useEffect } from 'react';
import ExpenseForm from './ExpenseForm';
import ExpenseFilters from './ExpenseFilters';

import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

const ExpensesList = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [filters, setFilters] = useState({
    category: '',
    start_date: '',
    end_date: ''
  });
  const [breakdownData, setBreakdownData] = useState(null);

  const categories = [
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Education',
    'Travel',
    'Personal Care',
    'Gifts & Donations',
    'Home & Garden',
    'Insurance',
    'Taxes',
    'Savings & Investments',
    'Other'
  ];

  // Fetch expenses from the API
  const fetchExpenses = () => {
    setLoading(true);
    
    // Check if any filters are applied
    const hasFilters = filters.category || filters.start_date || filters.end_date;
    
    if (hasFilters) {
      // Use breakdown endpoint when filters are applied
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);
      
      fetch(`/api/expenses/breakdown/?${params}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          setExpenses(data.expenses || []);
          setBreakdownData(data);
        })
        .catch((err) => setError(err))
        .finally(() => setLoading(false));
    } else {
      // Use regular endpoint when no filters
      fetch('/api/expenses/')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          setExpenses(data);
          setBreakdownData(null);
        })
        .catch((err) => setError(err))
        .finally(() => setLoading(false));
    }
  };

  useEffect(fetchExpenses, [filters]);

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

  // Start editing an expense
  const startEdit = (expense) => {
    setEditingId(expense.id);
    setEditData({
      amount: expense.amount,
      date: expense.date,
      category: expense.category,
      description: expense.description
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  // Save edited expense
  const saveEdit = async () => {
    try {
      const res = await fetch(`/api/expenses/${editingId}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editData,
          amount: parseFloat(editData.amount)
        }),
      });
      if (!res.ok) {
        throw new Error(`Save failed: ${res.status}`);
      }
      const updatedExpense = await res.json();
      setExpenses((prev) => 
        prev.map((exp) => exp.id === editingId ? updatedExpense : exp)
      );
      setEditingId(null);
      setEditData({});
    } catch (err) {
      console.error(err);
      setError(err);
    }
  };

  // Handle edit form field changes
  const handleEditChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Currency formatter for NIS
  const formatter = new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
  });

  // Use breakdown total if available, otherwise calculate from expenses
  const total = breakdownData?.total || expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  
  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };
  
  const handleClearFilters = () => {
    setFilters({
      category: '',
      start_date: '',
      end_date: ''
    });
  };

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
      
      <ExpenseFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      <Typography variant="subtitle1" align="right" gutterBottom>
        <strong>Total:</strong> {formatter.format(total)}
        {breakdownData && (
          <Typography variant="body2" color="text.secondary">
            {breakdownData.count} expense{breakdownData.count !== 1 ? 's' : ''}
            {breakdownData.category && ` in ${breakdownData.category}`}
            {(breakdownData.start_date || breakdownData.end_date) && 
              ` (${breakdownData.start_date || 'Beginning'} to ${breakdownData.end_date || 'End'})`
            }
          </Typography>
        )}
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
                  sx={{ paddingRight: '140px' }}
                  secondaryAction={
                    editingId === exp.id ? (
                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Save changes">
                          <IconButton
                            edge="end"
                            aria-label="save"
                            onClick={saveEdit}
                            color="primary"
                          >
                            <SaveIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Cancel editing">
                          <IconButton
                            edge="end"
                            aria-label="cancel"
                            onClick={cancelEdit}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    ) : (
                      <Stack direction="row" spacing={1}>
                        <Typography sx={{ mr: 2, minWidth: '80px', textAlign: 'right' }}>
                          {formatter.format(exp.amount)}
                        </Typography>
                        <Tooltip title="Edit expense">
                          <IconButton
                            edge="end"
                            aria-label="edit"
                            onClick={() => startEdit(exp)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete expense">
                          <IconButton
                            edge="end"
                            aria-label="delete"
                            onClick={() => deleteExpense(exp.id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    )
                  }
                >
                  {editingId === exp.id ? (
                    <Stack direction="column" spacing={1} sx={{ flexGrow: 1, mr: 2 }}>
                      <Stack direction="row" spacing={1}>
                        <TextField
                          label="Date"
                          type="date"
                          size="small"
                          value={editData.date}
                          onChange={(e) => handleEditChange('date', e.target.value)}
                          InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                          label="Amount"
                          type="number"
                          size="small"
                          inputProps={{ step: '0.01' }}
                          value={editData.amount}
                          onChange={(e) => handleEditChange('amount', e.target.value)}
                        />
                      </Stack>
                      <Stack direction="row" spacing={1}>
                        <FormControl size="small" sx={{ minWidth: 160 }}>
                          <InputLabel>Category</InputLabel>
                          <Select
                            value={editData.category}
                            label="Category"
                            onChange={(e) => handleEditChange('category', e.target.value)}
                          >
                            {categories.map((cat) => (
                              <MenuItem key={cat} value={cat}>
                                {cat}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <TextField
                          label="Description"
                          size="small"
                          value={editData.description}
                          onChange={(e) => handleEditChange('description', e.target.value)}
                        />
                      </Stack>
                    </Stack>
                  ) : (
                    <ListItemText
                      primary={`${exp.date} — ${exp.category}`}
                      secondary={
                        <Box>
                          {exp.description && <Typography variant="body2">{exp.description}</Typography>}
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            Added by {exp.created_by}
                          </Typography>
                        </Box>
                      }
                    />
                  )}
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
