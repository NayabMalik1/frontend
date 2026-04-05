import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const API_BASE = 'http://127.0.0.1:8000';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API_BASE}/api/dashboard-stats`);
      if (response.data.success) {
        setStats(response.data);
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} onRetry={fetchDashboardData} />;

  const { raw_apks, image_splits, split_totals, embedding_count, training_history, evaluation } = stats;
  const families = Object.keys(raw_apks || {});

  // Prepare data for charts
  const rawApkData = families.map(family => ({ family, count: raw_apks[family] || 0 }));
  const splitBarData = families.map(family => ({
    family,
    train: image_splits?.train_images?.[family] || 0,
    test: image_splits?.test_images?.[family] || 0,
    support: image_splits?.support_set?.[family] || 0
  }));
  const familyAccuracyData = evaluation?.family_accuracy
    ? Object.entries(evaluation.family_accuracy).map(([family, acc]) => ({ family, accuracy: acc }))
    : [];

  // Total raw APKs
  const totalRaw = Object.values(raw_apks).reduce((a, b) => a + b, 0);
  const totalTrain = split_totals?.train_images || 0;
  const totalTest = split_totals?.test_images || 0;
  const totalSupport = split_totals?.support_set || 0;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Real‑time dataset & model performance overview</p>
        </div>

        {/* Metric Cards (4 cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard title="Raw APK Files" value={totalRaw} icon="📦" trend="+49%" positive />
          <MetricCard title="Training Images" value={totalTrain} icon="🏋️" trend="+18%" positive />
          <MetricCard title="Test Images" value={totalTest} icon="🧪" trend="+29%" positive />
          <MetricCard title="Support Embeddings" value={embedding_count || 0} icon="🧠" trend="+12%" positive />
        </div>

        {/* Row 1: Two charts side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Raw APKs per Family */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Raw APK Files by Family</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={rawApkData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="family" tick={{ fill: '#6b7280' }} />
                <YAxis tick={{ fill: '#6b7280' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Dataset Split (Train/Test/Support) */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Dataset Split (Train / Test / Support)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={splitBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="family" tick={{ fill: '#6b7280' }} />
                <YAxis tick={{ fill: '#6b7280' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Legend />
                <Bar dataKey="train" fill="#3b82f6" name="Training" radius={[4,4,0,0]} />
                <Bar dataKey="test" fill="#ef4444" name="Test" radius={[4,4,0,0]} />
                <Bar dataKey="support" fill="#10b981" name="Support" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2: Training Loss Line Chart (if exists) */}
        {training_history && training_history.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Training Loss Over Epochs</h2>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={training_history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="epoch" tick={{ fill: '#6b7280' }} />
                <YAxis tick={{ fill: '#6b7280' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Legend />
                <Line type="monotone" dataKey="loss" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Row 3: Performance Metrics (cards + table) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left: Metric cards for accuracy */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 lg:col-span-1">
            <h2 className="text-lg font-semibold text-white mb-4">Model Performance</h2>
            <div className="space-y-4">
              <MetricRow label="Overall Accuracy" value={evaluation?.overall_accuracy} unit="%" />
              <MetricRow label="Seen Families Accuracy" value={evaluation?.seen_accuracy} unit="%" />
              <MetricRow label="Unseen Families Accuracy" value={evaluation?.unseen_accuracy} unit="%" />
              <MetricRow label="Final Loss" value={evaluation?.final_loss} />
            </div>
          </div>

          {/* Right: Table for per‑family accuracy */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Per‑Family Accuracy</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Family</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Accuracy (%)</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {familyAccuracyData.map((item) => (
                    <tr key={item.family} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm capitalize font-medium text-gray-800">{item.family}</td>
                      <td className="py-3 px-4 text-sm text-right font-mono">{item.accuracy}%</td>
                      <td className="py-3 px-4">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${item.accuracy}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Support Embeddings Info (like a footer card) */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">Support Embeddings</h2>
          <p className="text-gray-500 text-sm">
            Total stored embeddings: <strong>{embedding_count}</strong> – generated from support set images (and up to 5 training images per seen family). Used for few‑shot similarity comparison.
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600">Loading dashboard data...</p>
    </div>
  </div>
);

const ErrorDisplay = ({ error, onRetry }) => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg">
      <strong>Error:</strong> {error}
      <button onClick={onRetry} className="ml-4 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700">
        Retry
      </button>
    </div>
  </div>
);

const MetricCard = ({ title, value, icon, trend, positive }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 flex items-center justify-between">
    <div>
      <p className="text-gray-500 text-sm">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
      {trend && (
        <p className={`text-sm mt-2 ${positive ? 'text-green-600' : 'text-red-600'}`}>
          {trend}
        </p>
      )}
    </div>
    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-2xl">
      {icon}
    </div>
  </div>
);

const MetricRow = ({ label, value, unit = '' }) => (
  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
    <span className="text-gray-600 text-sm">{label}</span>
    <span className="font-semibold text-gray-900">
      {value !== undefined && value !== null ? value.toFixed(2) : '—'} {unit}
    </span>
  </div>
);

export default Dashboard;