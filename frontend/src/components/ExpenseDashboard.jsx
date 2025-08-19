import React, { useState, useEffect } from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Chip from '@mui/material/Chip';

const ExpenseDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Get current month data
      const now = new Date();
      const currentMonth = now.toISOString().slice(0, 7);
      const startOfMonth = `${currentMonth}-01`;
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
      
      // Get last month data for comparison
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const startOfLastMonth = lastMonth.toISOString().slice(0, 10);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);
      
      // Get this year data
      const startOfYear = `${now.getFullYear()}-01-01`;
      
      // Fetch all data in parallel
      const [currentMonthRes, lastMonthRes, yearRes, allTimeRes] = await Promise.all([
        fetch(`/api/expenses/breakdown/?start_date=${startOfMonth}&end_date=${endOfMonth}`),
        fetch(`/api/expenses/breakdown/?start_date=${startOfLastMonth}&end_date=${endOfLastMonth}`),
        fetch(`/api/expenses/breakdown/?start_date=${startOfYear}`),
        fetch(`/api/expenses/breakdown/`)
      ]);

      if (!currentMonthRes.ok || !lastMonthRes.ok || !yearRes.ok || !allTimeRes.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const [currentMonthData, lastMonthData, yearData, allTimeData] = await Promise.all([
        currentMonthRes.json(),
        lastMonthRes.json(),
        yearRes.json(),
        allTimeRes.json()
      ]);

      setDashboardData({
        currentMonth: currentMonthData,
        lastMonth: lastMonthData,
        year: yearData,
        allTime: allTimeData
      });
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatter = new Intl.NumberFormat('he-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: 2,
  });

  const getTopCategories = (data, limit = 5) => {
    if (!data?.expenses) return [];
    
    const categoryTotals = {};
    data.expenses.forEach(expense => {
      const category = expense.category;
      if (!categoryTotals[category]) {
        categoryTotals[category] = 0;
      }
      categoryTotals[category] += parseFloat(expense.amount);
    });

    return Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([category, total]) => ({
        category,
        total,
        percentage: data.total > 0 ? (total / data.total * 100).toFixed(1) : 0
      }));
  };

  const getMonthlyTrend = () => {
    if (!dashboardData?.currentMonth || !dashboardData?.lastMonth) return null;
    
    const current = dashboardData.currentMonth.total;
    const last = dashboardData.lastMonth.total;
    
    if (last === 0) return null;
    
    const change = ((current - last) / last * 100).toFixed(1);
    const isIncrease = current > last;
    
    return {
      change: Math.abs(change),
      isIncrease,
      difference: current - last
    };
  };

  if (loading) {
    return <Typography>Loading dashboard...</Typography>;
  }

  if (error) {
    return <Typography color="error">Error: {error.message}</Typography>;
  }

  const topCategories = getTopCategories(dashboardData?.allTime);
  const monthlyTrend = getMonthlyTrend();

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Expense Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Current Month */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                This Month
              </Typography>
              <Typography variant="h4">
                {formatter.format(dashboardData?.currentMonth?.total || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.currentMonth?.count || 0} expenses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Last Month */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Last Month
              </Typography>
              <Typography variant="h4">
                {formatter.format(dashboardData?.lastMonth?.total || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.lastMonth?.count || 0} expenses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* This Year */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                This Year
              </Typography>
              <Typography variant="h4">
                {formatter.format(dashboardData?.year?.total || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.year?.count || 0} expenses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* All Time */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                All Time
              </Typography>
              <Typography variant="h4">
                {formatter.format(dashboardData?.allTime?.total || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.allTime?.count || 0} expenses
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly Trend */}
        {monthlyTrend && (
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Monthly Trend
              </Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip 
                  label={`${monthlyTrend.isIncrease ? '+' : '-'}${monthlyTrend.change}%`}
                  color={monthlyTrend.isIncrease ? 'error' : 'success'}
                  variant="outlined"
                />
                <Typography variant="body2">
                  {monthlyTrend.isIncrease ? 'increase' : 'decrease'} from last month
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ mt: 1 }}>
                {formatter.format(Math.abs(monthlyTrend.difference))} 
                {monthlyTrend.isIncrease ? ' more' : ' less'} than last month
              </Typography>
            </Paper>
          </Grid>
        )}

        {/* Top Categories */}
        <Grid item xs={12} md={monthlyTrend ? 6 : 12}>
          <Paper elevation={1} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Top Spending Categories (All Time)
            </Typography>
            {topCategories.length === 0 ? (
              <Typography>No spending data available.</Typography>
            ) : (
              <Box>
                {topCategories.map((item, index) => (
                  <Box key={item.category} sx={{ mb: 2 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                      <Typography variant="body1">
                        {index + 1}. {item.category}
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        {formatter.format(item.total)}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <LinearProgress
                        variant="determinate"
                        value={parseFloat(item.percentage)}
                        sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                      />
                      <Typography variant="body2" color="text.secondary" minWidth="40px">
                        {item.percentage}%
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Average Daily Spending */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Average Daily (This Month)
              </Typography>
              <Typography variant="h4">
                {formatter.format(
                  dashboardData?.currentMonth?.count > 0 
                    ? (dashboardData.currentMonth.total / new Date().getDate())
                    : 0
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Based on {new Date().getDate()} days
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Average per Expense */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary">
                Average per Expense
              </Typography>
              <Typography variant="h4">
                {formatter.format(
                  dashboardData?.allTime?.count > 0 
                    ? (dashboardData.allTime.total / dashboardData.allTime.count)
                    : 0
                )}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                All time average
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExpenseDashboard;