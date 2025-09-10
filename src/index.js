import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
// import { SocketProvider } from './contexts/SocketContext';
import {socket} from './Socket'
import { SocketContext } from './contexts/SocketContext';
import { CartProvider } from './contexts/CartContext';

// Suppress ResizeObserver warnings (common with Material-UI)
const originalError = console.error;
console.error = (...args) => {
  // Check if any of the arguments contain ResizeObserver error messages
  const hasResizeObserverError = args.some(arg => 
    typeof arg === 'string' && 
    (arg.includes('ResizeObserver loop completed with undelivered notifications') ||
     arg.includes('ResizeObserver loop'))
  );
  
  if (hasResizeObserverError) {
    return; // Suppress ResizeObserver errors
  }
  
  originalError.apply(console, args);
};

// Also suppress unhandled promise rejections for ResizeObserver
window.addEventListener('unhandledrejection', function(event) {
  if (event.reason && typeof event.reason === 'string' && 
      event.reason.includes('ResizeObserver')) {
    event.preventDefault();
    return false;
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SocketContext.Provider value={socket}>
      <CartProvider>
        <App />
      </CartProvider>
    </SocketContext.Provider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
