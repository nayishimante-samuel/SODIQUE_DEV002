import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { SiteProvider } from './context/SiteContext';
import './styles/index.css';
import './styles/admin-premium.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SiteProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </SiteProvider>
  </BrowserRouter>
);
