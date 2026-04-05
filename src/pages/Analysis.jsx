// src/pages/Analysis.jsx
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const BACKEND_URL = 'http://127.0.0.1:8000';

// ===================== API Helper =====================
async function scanApk(file) {
  const formData = new FormData();
  formData.append('apk', file);
  const response = await fetch(`${BACKEND_URL}/scan`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    let message = 'Scan failed';
    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {}
    throw new Error(message);
  }
  const result = await response.json();
  if (result.grayscale_image_url?.startsWith('/')) {
    result.grayscale_image_url = `${BACKEND_URL}${result.grayscale_image_url}`;
  }
  return result;
}

// ===================== Subcomponents =====================
const UploadCard = ({ file, onFileChange, onScan, disabled }) => {
  const handleInput = (e) => {
    onFileChange(e.target.files?.[0] || null);
  };
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 transition-all hover:shadow-2xl">
      <h2 className="text-3xl font-bold text-white mb-2">Upload APK</h2>
      <p className="text-lg text-gray-300 mb-6">
        Select any Android APK file to analyze malware family similarity.
      </p>
      <label className="block border-2 border-dashed border-blue-500 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 transition-colors bg-gray-800/50">
        <input type="file" onChange={handleInput} disabled={disabled} className="hidden" />
        <div className="text-5xl mb-3 flex justify-center">
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-blue-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
  </svg>
</div>
        <div className="font-semibold text-white text-lg">Click here to select APK</div>
        <div className="text-base text-gray-400 mt-1">Supports valid APKs even without .apk extension</div>
      </label>
      {file && (
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
          <p className="text-gray-300 text-base"><strong className="text-white">File:</strong> {file.name}</p>
          <p className="text-gray-300 text-base"><strong className="text-white">Size:</strong> {(file.size / 1024 / 1024).toFixed(2)} MB</p>
          <p className="text-gray-300 text-base"><strong className="text-white">Status:</strong> Ready to scan</p>
        </div>
      )}
      <button onClick={onScan} disabled={!file || disabled} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg text-lg">
        {disabled ? 'Scanning...' : 'Scan Now'}
      </button>
    </div>
  );
};


const Loader = () => {
  const steps = [
    { text: 'Uploading APK...', icon: '📤' },
    { text: 'Extracting classes.dex...', icon: '🔧' },
    { text: 'Generating grayscale image...', icon: '🖼️' },
    { text: 'Generating embedding...', icon: '🧠' },
    { text: 'Comparing with support families...', icon: '🔍' },
    { text: 'Preparing final prediction...', icon: '📊' },
  ];
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mt-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <h2 className="text-2xl font-semibold text-white">Processing APK</h2>
      </div>
      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-3 text-gray-300 text-base">
            <span className="text-xl w-6 text-blue-400 flex justify-center">
              {/* SVG icon based on step text */}
              {step.text.includes('Uploading') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              )}
              {step.text.includes('Extracting') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {step.text.includes('Generating grayscale') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              )}
              {step.text.includes('Generating embedding') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 19.5c-1.344 0-2.55-.44-3.5-1.16" />
                </svg>
              )}
              {step.text.includes('Comparing') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              )}
              {step.text.includes('Preparing') && (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
              )}
            </span>
            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span>{step.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SimilarityBars = ({ familyMatches }) => {
  const entries = Object.entries(familyMatches).sort((a, b) => b[1] - a[1]);
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md">
      <h3 className="text-xl font-semibold text-white mb-4">Family Match Percentages</h3>
      <div className="space-y-4">
        {entries.map(([family, value], i) => (
          <div key={family} className="animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex justify-between mb-1">
              <span className="capitalize text-gray-300 text-base">{family}</span>
              <span className="text-gray-300 text-base">{value.toFixed(2)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};



const ResultCard = ({ result }) => {
  const isBenign = result.predicted_label === 'benign';
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mt-6 space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white">Scan Result</h2>
          <p className="text-base text-gray-400">File: {result.file_name}</p>
        </div>
        <span className={`px-4 py-2 rounded-full text-sm font-bold ${isBenign ? 'bg-green-900 text-green-200 border border-green-700' : 'bg-red-900 text-red-200 border border-red-700'}`}>
          {result.predicted_label.toUpperCase()}
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-base">Predicted Family</div>
          <div className="text-2xl font-bold text-white capitalize">{result.predicted_family}</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-base">Confidence</div>
          <div className="text-2xl font-bold text-white">{result.confidence.toFixed(2)}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-base">Danger Score</div>
          <div className="text-2xl font-bold text-white">{result.danger_score.toFixed(2)}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-base">Model</div>
          <div className="text-lg font-medium text-white">{result.model_name}</div>
        </div>
      </div>
      <div>
        <div className="flex justify-between mb-1">
          <span className="text-gray-300 font-medium text-base">Danger Meter</span>
          <span className="text-gray-300 text-base">{result.danger_score.toFixed(2)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full transition-all duration-700" style={{ width: `${result.danger_score}%` }} />
        </div>
      </div>
      <SimilarityBars familyMatches={result.family_matches} />
      
      
    </div>
  );
};

const ModelPerformance = () => {
  const [history, setHistory] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [histRes, metricsRes] = await Promise.all([
          fetch(`${BACKEND_URL}/api/train-history`),
          fetch(`${BACKEND_URL}/api/evaluation-metrics`),
        ]);
        const hist = await histRes.json();
        const metricsData = await metricsRes.json();
        setHistory(hist);
        setMetrics(metricsData);
      } catch (error) {
        console.error('Failed to load performance data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 text-center animate-pulse text-white">Loading performance data...</div>;
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mt-8">
      <h2 className="text-3xl font-bold text-white mb-6">Model Performance</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-sm">Final Loss</div>
          <div className="text-2xl font-bold text-white">{metrics?.final_loss ?? '—'}</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-sm">Overall Accuracy</div>
          <div className="text-2xl font-bold text-white">{metrics?.overall_accuracy ?? '—'}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-sm">Seen Families Accuracy</div>
          <div className="text-2xl font-bold text-white">{metrics?.seen_accuracy ?? '—'}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow">
          <div className="text-gray-400 text-sm">Unseen Families Accuracy</div>
          <div className="text-2xl font-bold text-white">{metrics?.unseen_accuracy ?? '—'}%</div>
        </div>
      </div>
      {history && history.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4">Training Loss Over Epochs</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="epoch" label={{ value: 'Epoch', position: 'insideBottomRight', offset: -5 }} stroke="#9CA3AF" />
                <YAxis label={{ value: 'Loss', angle: -90, position: 'insideLeft' }} stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #4B5563', borderRadius: '8px', color: '#F9FAFB' }} />
                <Legend wrapperStyle={{ color: '#F9FAFB' }} />
                <Line type="monotone" dataKey="loss" stroke="#60A5FA" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      {metrics?.family_accuracy && (
        <div>
          <h3 className="text-xl font-semibold text-white mb-4">Per‑Family Accuracy</h3>
          <div className="space-y-3">
            {Object.entries(metrics.family_accuracy).map(([family, acc]) => (
              <div key={family} className="animate-fadeIn">
                <div className="flex justify-between mb-1">
                  <span className="capitalize text-gray-300">{family}</span>
                  <span className="text-gray-300">{acc}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-700" style={{ width: `${acc}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ===================== Main Page Export =====================
export default function AnalysisPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await scanApk(file);
      setResult(res);
    } catch (err) {
      setError(err?.message || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <title>Analysis | Android Malware Detection</title>
      <div className="min-h-screen bg-black text-white">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <h1 className="text-4xl font-bold mb-2 text-center text-white">Malware Analysis</h1>
          <p className="text-center text-gray-400 mb-8">
            Upload an APK file to classify its malware family and get detailed similarity scores.
          </p>

          <UploadCard file={file} onFileChange={setFile} onScan={handleScan} disabled={loading} />

          {loading && <Loader />}

          {error && (
            <div className="bg-red-900 border border-red-700 rounded-2xl shadow-xl p-6 mt-6">
              <h2 className="text-xl font-semibold text-red-200">Error</h2>
              <p className="text-red-300 mt-2">{error}</p>
            </div>
          )}

          {result && <ResultCard result={result} />}

          <ModelPerformance />
        </div>
      </div>
    </>
  );
}