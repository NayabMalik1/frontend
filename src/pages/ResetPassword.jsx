// src/pages/ResetPassword.jsx
import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!token) {
      setError('Invalid reset token');
      return;
    }
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: password }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Password reset successful! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.detail || 'Invalid or expired token');
      }
    } catch (err) {
      setError('Network error – is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-10">
      <div className="container h-full px-6 py-24 mx-auto max-w-md">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-white text-center mb-6">Reset Password</h1>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <input
                type="password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-6">
              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-blue-600 py-2 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
            {message && <p className="mt-4 text-green-400 text-center">{message}</p>}
            {error && <p className="mt-4 text-red-400 text-center">{error}</p>}
          </form>
          <p className="mt-6 text-center text-gray-400">
            <Link to="/login" className="text-blue-400 hover:underline">Back to Login</Link>
          </p>
        </div>
      </div>
    </section>
  );
}