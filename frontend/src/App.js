import React, { useState } from 'react';
import ExpensesList from './components/ExpensesList';
import ExpenseBreakdown from './components/ExpenseBreakdown';
import ExpenseDashboard from './components/ExpenseDashboard';
import { Tabs, Tab, Box, Container } from '@mui/material';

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

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Container maxWidth="lg" className="App">
      <Box sx={{ py: 2 }}>
        <h1>My Money</h1>
        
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
  );
}

export default App;
