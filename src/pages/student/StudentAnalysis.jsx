// src/pages/student/StudentAnalysis.jsx
import React, { useState } from 'react';
import { scanApk } from '../../lib/api';

// ===================== Local Components =====================
const UploadCard = ({ file, onFileChange, onScan, disabled }) => {
  const handleInput = (e) => {
    onFileChange(e.target.files?.[0] || null);
  };
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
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
      <button onClick={onScan} disabled={!file || disabled} className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg hover:scale-[1.02] text-lg">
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
              {/* Add other SVGs as needed – for brevity, they are omitted; you can copy from AnalystAnalysis */}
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
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md transition-all duration-300 hover:shadow-lg hover:scale-[1.01]">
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
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mt-6 space-y-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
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
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
          <div className="text-gray-400 text-base">Predicted Family</div>
          <div className="text-2xl font-bold text-white capitalize">{result.predicted_family}</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
          <div className="text-gray-400 text-base">Confidence</div>
          <div className="text-2xl font-bold text-white">{result.confidence.toFixed(2)}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
          <div className="text-gray-400 text-base">Danger Score</div>
          <div className="text-2xl font-bold text-white">{result.danger_score.toFixed(2)}%</div>
        </div>
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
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
      {/* Learning tip for student */}
      <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-4 mt-4">
        <h4 className="font-bold text-blue-300">📚 Learning Tip</h4>
        <p className="text-gray-300 text-sm">
          {result.predicted_label === 'malware'
            ? `This APK is classified as ${result.predicted_family}. Look at the “Family Match Percentages” – the highest percentage indicates the most similar malware family.`
            : 'This APK appears benign (safe). Compare its permissions and behaviour with known malware families.'}
        </p>
      </div>
    </div>
  );
};

// ===================== Main Component =====================
export default function StudentAnalysis() {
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
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-4xl font-bold mb-2 text-center text-white">Malware Analysis (Student Mode)</h1>
        <p className="text-center text-gray-400 mb-8">
          Upload an APK file to classify its malware family with learning tips and simplified explanations.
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
      </div>
    </div>
  );
}