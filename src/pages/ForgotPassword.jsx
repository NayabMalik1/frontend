// src/pages/ForgotPassword.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(data.message || 'Password reset link sent to your email.');
      } else {
        setError(data.detail || 'Something went wrong.');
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
          <h1 className="text-3xl font-bold text-white text-center mb-6">Forgot Password</h1>
          <p className="text-gray-300 text-center mb-6">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-blue-600 py-2 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            {message && <p className="mt-4 text-green-400 text-center">{message}</p>}
            {error && <p className="mt-4 text-red-400 text-center">{error}</p>}
          </form>
          <p className="mt-6 text-center text-gray-400">
            Remember your password? <Link to="/login" className="text-blue-400 hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </section>
  );
}