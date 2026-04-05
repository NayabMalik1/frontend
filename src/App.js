import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import AnalysisPage from './pages/Analysis';
// ...


// Placeholder components for other routes
const About = () => <div style={{ padding: 40, textAlign: 'center' }}>About Page (Coming Soon)</div>;
const Contact = () => <div style={{ padding: 40, textAlign: 'center' }}>Contact Page (Coming Soon)</div>;
const Login = () => <div style={{ padding: 40, textAlign: 'center' }}>Login Page (Coming Soon)</div>;
const Signup = () => <div style={{ padding: 40, textAlign: 'center' }}>Sign Up Page (Coming Soon)</div>;

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
