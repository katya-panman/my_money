import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Paper, 
  Typography, 
  Box,
  Alert,
  Stack 
} from '@mui/material';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const url = isSignup ? '/api/auth/signup/' : '/api/auth/login/';
    
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password }),
      });
      
      if (res.ok) {
        const data = await res.json();
        onLogin(data.user);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Authentication failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      display="flex" 
      justifyContent="center" 
      alignItems="center" 
      minHeight="100vh"
      sx={{ backgroundColor: '#f5f5f5', p: 2 }}
    >
      <Paper elevation={3} sx={{ p: 4, maxWidth: 400, width: '100%' }}>
        <Typography variant="h4" align="center" gutterBottom color="primary">
          Family Expenses
        </Typography>
        
        <Typography variant="h6" align="center" gutterBottom>
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <form onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
            
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
            
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 2, py: 1.5 }}
            >
              {loading ? 'Please wait...' : (isSignup ? 'Sign Up' : 'Login')}
            </Button>
            
            <Button
              fullWidth
              variant="text"
              onClick={() => {
                setIsSignup(!isSignup);
                setError('');
              }}
              disabled={loading}
            >
              {isSignup ? 'Already have an account? Login' : 'Need an account? Sign Up'}
            </Button>
          </Stack>
        </form>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3 }}>
          For family expense tracking
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;