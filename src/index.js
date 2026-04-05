import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import theme from './theme';
import './index.css';
import './styles/globals.css';   // or './styles/globals.css'

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

{features.map((feature, idx) => (
  <div key={idx} className="glass-card p-6 text-center hover:shadow-xl transition-all duration-300 hover:bg-blue-50">
    <div className="flex justify-center mb-4">{feature.icon}</div>
    <h3 className="text-2xl font-bold text-gray-800 mb-3">{feature.title}</h3>
    <p className="text-lg text-gray-600 leading-relaxed">{feature.desc}</p>
  </div>
))}