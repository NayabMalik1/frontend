// src/pages/Analysis.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import StudentAnalysis from './student/StudentAnalysis';
import AnalystAnalysis from './analyst/AnalystAnalysis';

export default function Analysis() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

 if (!token) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-8 max-w-md text-center">
        <div className="flex justify-center mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-blue-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">Access Restricted</h2>
        <p className="text-gray-300 mb-6">You need to log in or create an account.</p>
        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/login')} className="px-6 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition">Login</button>
          <button onClick={() => navigate('/signup')} className="px-6 py-2 bg-green-600 rounded-lg hover:bg-green-700 transition">Sign Up</button>
        </div>
      </div>
    </div>
  );
}

  // ✅ Render correct component based on role
  return <>{role === 'student' ? <StudentAnalysis /> : <AnalystAnalysis />}</>;
}