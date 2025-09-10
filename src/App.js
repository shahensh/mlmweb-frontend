import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeContextProvider } from './context/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import AppRoutes from './routes';
import {socket} from './Socket'
import { SocketContext } from './contexts/SocketContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketContext.Provider value={socket}>
          <ThemeContextProvider>
            <AppRoutes />
          </ThemeContextProvider>
        </SocketContext.Provider>
      </AuthProvider>
    </Router>
  );
}

export default App;
