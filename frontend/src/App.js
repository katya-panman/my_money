import React, { useState, useEffect } from 'react';
import ExpensesList from './components/ExpensesList';
import ExpenseBreakdown from './components/ExpenseBreakdown';
import ExpenseDashboard from './components/ExpenseDashboard';
import Login from './components/Login';
import { 
  Tabs, 
  Tab, 
  Box, 
  Container, 
  AppBar, 
  Toolbar, 
  Typography, 
  Button,
  CircularProgress
} from '@mui/material';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function App() {
  const [tabValue, setTabValue] = useState(0);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in on app load
    fetch('/api/auth/user/', {
      credentials: 'same-origin'
    })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setUser(data.user);
        }
      })
      .catch(err => console.error('Auth check failed:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout/', {
        method: 'POST',
        credentials: 'same-origin'
      });
      setUser(null);
      setTabValue(0);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  // Show login page if not authenticated
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Show main app if authenticated
  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Family Expenses - Welcome {user.username}!
          </Typography>
          <Button color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="lg" className="App">
        <Box sx={{ py: 2 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="expense management tabs">
              <Tab label="Dashboard" />
              <Tab label="All Expenses" />
              <Tab label="Breakdown" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <ExpenseDashboard />
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <ExpensesList />
          </TabPanel>
          
          <TabPanel value={tabValue} index={2}>
            <ExpenseBreakdown />
          </TabPanel>
        </Box>
      </Container>
    </div>
  );
}

export default App;
