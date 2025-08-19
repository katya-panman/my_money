import React, { useState, useEffect } from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import ExpenseFilters from './ExpenseFilters';

const ExpenseBreakdown = () => {
  const [breakdownData, setBreakdownData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    start_date: '',
    end_date: ''
  });

  const fetchBreakdown = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);

      const url = `/api/expenses/breakdown/${params.toString() ? `?${params}` : ''}`;
      const res = await fetch(url);
      
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      
      const data = await res.json();
      setBreakdownData(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBreakdown();
  }, [filters]);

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

  const formatter = new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
  });

  const getCategoryBreakdown = () => {
    if (!breakdownData?.expenses) return [];
    
    const categoryTotals = {};
    breakdownData.expenses.forEach(expense => {
      const category = expense.category;
      if (!categoryTotals[category]) {
        categoryTotals[category] = { total: 0, count: 0 };
      }
      categoryTotals[category].total += parseFloat(expense.amount);
      categoryTotals[category].count += 1;
    });

    return Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b.total - a.total)
      .map(([category, data]) => ({
        category,
        total: data.total,
        count: data.count,
        average: data.total / data.count,
        percentage: (data.total / breakdownData.total * 100).toFixed(1)
      }));
  };

  if (loading) {
    return <Typography>Loading breakdown...</Typography>;
  }

  if (error) {
    return <Typography color="error">Error: {error.message}</Typography>;
  }

  const categoryBreakdown = getCategoryBreakdown();
  const averageExpense = breakdownData?.count > 0 ? breakdownData.total / breakdownData.count : 0;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Expense Breakdown
      </Typography>

      <ExpenseFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Total Amount
              </Typography>
              <Typography variant="h4">
                {formatter.format(breakdownData?.total || 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Number of Expenses
              </Typography>
              <Typography variant="h4">
                {breakdownData?.count || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Average Expense
              </Typography>
              <Typography variant="h4">
                {formatter.format(averageExpense)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={1}>
            <Box p={2}>
              <Typography variant="h6" gutterBottom>
                Breakdown by Category
              </Typography>
              
              {filters.category && (
                <Box mb={2}>
                  <Chip 
                    label={`Filtered by: ${filters.category}`} 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
              )}
              
              {filters.start_date || filters.end_date ? (
                <Box mb={2}>
                  <Typography variant="body2" color="text.secondary">
                    Date range: {filters.start_date || 'Beginning'} to {filters.end_date || 'End'}
                  </Typography>
                </Box>
              ) : null}

              {categoryBreakdown.length === 0 ? (
                <Typography>No expenses found for the selected criteria.</Typography>
              ) : (
                <List>
                  {categoryBreakdown.map((item, index) => (
                    <React.Fragment key={item.category}>
                      {index > 0 && <Divider />}
                      <ListItem>
                        <ListItemText
                          primary={
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="subtitle1">
                                {item.category}
                              </Typography>
                              <Typography variant="h6" color="primary">
                                {formatter.format(item.total)}
                              </Typography>
                            </Box>
                          }
                          secondary={
                            <Box display="flex" justifyContent="space-between" mt={1}>
                              <Typography variant="body2">
                                {item.count} expense{item.count !== 1 ? 's' : ''} • 
                                Avg: {formatter.format(item.average)}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {item.percentage}% of total
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExpenseBreakdown;