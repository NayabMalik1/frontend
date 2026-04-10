// src/pages/analyst/AnalystAnalysis.jsx
import React, { useState, useEffect } from 'react';
import { scanApk, saveScanHistory, fetchHistory } from '../../lib/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 break-words">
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
    <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mt-6 transition-all duration-300">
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
              <span className="capitalize text-gray-300 text-base break-words">{family}</span>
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
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-white">Scan Result</h2>
          <p className="text-base text-gray-400 break-words">File: {result.file_name}</p>
        </div>
        <span className={`px-4 py-2 rounded-full text-sm font-bold ${isBenign ? 'bg-green-900 text-green-200 border border-green-700' : 'bg-red-900 text-red-200 border border-red-700'}`}>
          {result.predicted_label.toUpperCase()}
        </span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow transition-all duration-300 hover:shadow-md hover:scale-[1.02]">
          <div className="text-gray-400 text-base">Predicted Family</div>
          <div className="text-2xl font-bold text-white capitalize break-words">{result.predicted_family}</div>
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
    </div>
  );
};

function getBehaviorPatterns(permissions) {
  const patterns = [];
  if (permissions.some(p => p.includes('SEND_SMS'))) patterns.push('Sends SMS');
  if (permissions.some(p => p.includes('READ_SMS'))) patterns.push('Reads SMS');
  if (permissions.some(p => p.includes('READ_CONTACTS'))) patterns.push('Reads Contacts');
  if (permissions.some(p => p.includes('ACCESS_FINE_LOCATION'))) patterns.push('Accesses Location');
  if (permissions.some(p => p.includes('CAMERA'))) patterns.push('Uses Camera');
  if (permissions.some(p => p.includes('RECORD_AUDIO'))) patterns.push('Records Audio');
  if (permissions.some(p => p.includes('INTERNET'))) patterns.push('Internet Access');
  return patterns;
}

// ===================== Individual PDF Generation =====================
async function generateSinglePDF(result) {
  const loadingToast = setTimeout(() => alert("Generating report, please wait..."), 500);
  try {
    const aiResponse = await fetch('http://127.0.0.1:8000/local-report/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ result: result })
    });
    if (!aiResponse.ok) throw new Error(`HTTP ${aiResponse.status}`);
    const aiData = await aiResponse.json();

    const doc = new jsPDF();
    const addHeaderFooter = (data) => {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Android Malware Analysis Report', 15, 20);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 27);
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.text(`Page ${data.pageNumber} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      doc.setTextColor(0, 0, 0);
    };

    // Title page
    doc.setFontSize(20);
    doc.text('Malware Analysis Report', 105, 80, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`File: ${result.file_name}`, 105, 100, { align: 'center' });
    doc.text(`Analysis Date: ${new Date().toLocaleString()}`, 105, 110, { align: 'center' });
    doc.addPage();
    addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber });

    let yPos = 30;
    const addHeading = (text) => {
      if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text(text, 15, yPos);
      yPos += 8;
    };
    const addText = (text, maxWidth = 180) => {
      if (!text) text = 'Not available.';
      if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, 20, yPos);
      yPos += lines.length * 5 + 5;
    };
    const addTable = (headers, rows, startY) => {
      autoTable(doc, {
        startY: startY,
        head: [headers],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 11, fontStyle: 'bold' },
        bodyStyles: { fontSize: 10, textColor: [0, 0, 0] },
        margin: { left: 15, right: 15 }
      });
      return doc.lastAutoTable.finalY + 10;
    };

    addHeading('File Metadata');
    doc.setFontSize(12);
    doc.text(`File Name: ${result.file_name}`, 20, yPos);
    doc.text(`Model Used: ${result.model_name}`, 20, yPos + 6);
    yPos += 20;

    addHeading('Risk Assessment');
    addText(aiData.risk_assessment);
    const dangerScore = result.danger_score || 0;
    const barWidth = 150;
    const barHeight = 8;
    const startX = 20;
    const fillWidth = (dangerScore / 100) * barWidth;
    doc.setFillColor(200, 0, 0);
    doc.rect(startX, yPos, fillWidth, barHeight, 'F');
    doc.setFillColor(200, 200, 200);
    doc.rect(startX + fillWidth, yPos, barWidth - fillWidth, barHeight, 'F');
    doc.setDrawColor(0);
    doc.rect(startX, yPos, barWidth, barHeight);
    doc.text(`Danger Score: ${dangerScore.toFixed(2)}%`, startX + barWidth + 5, yPos + 6);
    yPos += barHeight + 10;

    addHeading('Malware Classification');
    addText(aiData.malware_classification);

    addHeading('Family Match Percentages');
    const matches = result.family_matches || {};
    const entries = Object.entries(matches).sort((a, b) => b[1] - a[1]);
    for (const [family, value] of entries) {
      if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
      doc.setFontSize(10);
      doc.text(family, 20, yPos);
      const barLen = (value / 100) * 120;
      doc.setFillColor(59, 130, 246);
      doc.rect(80, yPos - 4, barLen, 6, 'F');
      doc.text(`${value.toFixed(2)}%`, 80 + barLen + 5, yPos);
      yPos += 10;
    }
    yPos += 5;

    addHeading('Requested Permissions');
    if (result.permissions?.length) {
      yPos = addTable(['Permission'], result.permissions.map(p => [p]), yPos);
    } else {
      addText('No permissions extracted.');
    }

    addHeading('Suspicious API Calls');
    if (result.api_calls?.length) {
      yPos = addTable(['API Call'], result.api_calls.map(a => [a]), yPos);
    } else {
      addText('No suspicious API calls detected.');
    }

    addHeading('Permissions Analysis (AI)');
    addText(aiData.permissions_analysis);
    addHeading('API Call Analysis (AI)');
    addText(aiData.api_call_analysis);
    addHeading('Behaviour Patterns');
    addText(aiData.code_behavior_analysis);
    addHeading('Network Activity');
    addText(aiData.network_activity);
    addHeading('Permission-Behaviour Correlation');
    addText(aiData.permission_behavior_correlation);
    addHeading('Data Leakage Analysis');
    addText(aiData.data_leakage_analysis);
    addHeading('Security Vulnerabilities');
    addText(aiData.security_vulnerabilities);
    addHeading('Behaviour Timeline');
    addText(aiData.behavior_timeline);
    addHeading('Indicators of Compromise');
    addText(aiData.indicators_of_compromise);
    addHeading('Final Verdict');
    addText(aiData.final_verdict);
    addHeading('Raw Technical Data');
    doc.setFontSize(8);
    const rawData = doc.splitTextToSize(JSON.stringify(result, null, 2), 180);
    doc.text(rawData, 20, yPos);

    doc.save(`malware_report_${result.file_name.replace(/\.apk$/, '')}.pdf`);
  } catch (error) {
    console.error('PDF generation failed:', error);
    alert('Failed to generate report. Error: ' + error.message);
  } finally {
    clearTimeout(loadingToast);
  }
}

// ===================== Combined PDF Generation =====================
async function generateCombinedPDF(results) {
  if (!results.length) {
    alert('No results to generate combined PDF.');
    return;
  }
  const loadingToast = setTimeout(() => alert("Generating combined report, please wait..."), 500);
  try {
    const doc = new jsPDF();
    const addHeaderFooter = (data) => {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Android Malware Analysis Report (Combined)', 15, 20);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 15, 27);
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.text(`Page ${data.pageNumber} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      doc.setTextColor(0, 0, 0);
    };

    // Title page
    doc.setFontSize(20);
    doc.text('Combined Malware Analysis Report', 105, 80, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Total Files: ${results.length}`, 105, 100, { align: 'center' });
    doc.text(`Analysis Date: ${new Date().toLocaleString()}`, 105, 110, { align: 'center' });
    doc.addPage();
    addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber });

    for (let idx = 0; idx < results.length; idx++) {
      const result = results[idx].result;
      const aiResponse = await fetch('http://127.0.0.1:8000/local-report/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result: result })
      });
      const aiData = await aiResponse.json();

      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text(`File ${idx + 1}: ${result.file_name}`, 15, 30);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      let yPos = 45;

      const addHeading = (text) => {
        if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text(text, 15, yPos);
        yPos += 8;
      };
      const addText = (text, maxWidth = 180) => {
        if (!text) text = 'Not available.';
        if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(text, maxWidth);
        doc.text(lines, 20, yPos);
        yPos += lines.length * 5 + 5;
      };
      const addTable = (headers, rows, startY) => {
        autoTable(doc, {
          startY: startY,
          head: [headers],
          body: rows,
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185], textColor: 255, fontSize: 11, fontStyle: 'bold' },
          bodyStyles: { fontSize: 10, textColor: [0, 0, 0] },
          margin: { left: 15, right: 15 }
        });
        return doc.lastAutoTable.finalY + 10;
      };

      addHeading('Risk Assessment & Danger Meter');
      addText(aiData.risk_assessment);
      const dangerScore = result.danger_score || 0;
      const barWidth = 150;
      const barHeight = 8;
      const startX = 20;
      const fillWidth = (dangerScore / 100) * barWidth;
      doc.setFillColor(200, 0, 0);
      doc.rect(startX, yPos, fillWidth, barHeight, 'F');
      doc.setFillColor(200, 200, 200);
      doc.rect(startX + fillWidth, yPos, barWidth - fillWidth, barHeight, 'F');
      doc.setDrawColor(0);
      doc.rect(startX, yPos, barWidth, barHeight);
      doc.text(`Danger Score: ${dangerScore.toFixed(2)}%`, startX + barWidth + 5, yPos + 6);
      yPos += barHeight + 10;

      addHeading('Malware Classification');
      addText(aiData.malware_classification);

      addHeading('Family Match Percentages');
      const matches = result.family_matches || {};
      const entries = Object.entries(matches).sort((a, b) => b[1] - a[1]);
      for (const [family, value] of entries) {
        if (yPos > 270) { doc.addPage(); addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber }); yPos = 30; }
        doc.setFontSize(10);
        doc.text(family, 20, yPos);
        const barLen = (value / 100) * 120;
        doc.setFillColor(59, 130, 246);
        doc.rect(80, yPos - 4, barLen, 6, 'F');
        doc.text(`${value.toFixed(2)}%`, 80 + barLen + 5, yPos);
        yPos += 10;
      }
      yPos += 5;

      addHeading('Requested Permissions');
      if (result.permissions?.length) {
        yPos = addTable(['Permission'], result.permissions.map(p => [p]), yPos);
      } else {
        addText('No permissions extracted.');
      }

      addHeading('Suspicious API Calls');
      if (result.api_calls?.length) {
        yPos = addTable(['API Call'], result.api_calls.map(a => [a]), yPos);
      } else {
        addText('No suspicious API calls detected.');
      }

      addHeading('Permissions Analysis (AI)');
      addText(aiData.permissions_analysis);
      addHeading('API Call Analysis (AI)');
      addText(aiData.api_call_analysis);
      addHeading('Behaviour Patterns');
      addText(aiData.code_behavior_analysis);
      addHeading('Network Activity');
      addText(aiData.network_activity);
      addHeading('Permission-Behaviour Correlation');
      addText(aiData.permission_behavior_correlation);
      addHeading('Data Leakage Analysis');
      addText(aiData.data_leakage_analysis);
      addHeading('Security Vulnerabilities');
      addText(aiData.security_vulnerabilities);
      addHeading('Behaviour Timeline');
      addText(aiData.behavior_timeline);
      addHeading('Indicators of Compromise');
      addText(aiData.indicators_of_compromise);
      addHeading('Final Verdict');
      addText(aiData.final_verdict);

      doc.setFontSize(8);
      const rawData = doc.splitTextToSize(JSON.stringify(result, null, 2), 180);
      doc.text(rawData, 20, yPos);
      yPos += rawData.length * 4 + 20;

      if (idx < results.length - 1) {
        doc.addPage();
        addHeaderFooter({ pageNumber: doc.internal.getCurrentPageInfo().pageNumber });
      }
    }
    doc.save(`combined_malware_report_${new Date().toISOString().slice(0, 19)}.pdf`);
  } catch (error) {
    console.error('Combined PDF generation failed:', error);
    alert('Failed to generate combined report.');
  } finally {
    clearTimeout(loadingToast);
  }
}

// ===================== Main Component =====================
export default function AnalystAnalysis() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');
  const [historyThreatType, setHistoryThreatType] = useState('');
  const [historyLimit, setHistoryLimit] = useState(5);

  useEffect(() => {
    loadHistory();
  }, [historySearch, historyThreatType]);

  const loadHistory = async () => {
    const data = await fetchHistory({ search: historySearch, threatType: historyThreatType });
    setHistory(data);
  };

  const handleBatchUpload = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
  };

  const handleSingleFileChange = (file) => {
    setFiles(file ? [file] : []);
  };

  const handleScanAll = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError('');
    setResults([]);
    const scanResults = [];
    for (const file of files) {
      try {
        const res = await scanApk(file);
        scanResults.push({ file: file.name, result: res });
        await saveScanHistory(res);
      } catch (err) {
        setError(`Failed to scan ${file.name}: ${err.message}`);
      }
    }
    setResults(scanResults);
    setLoading(false);
    loadHistory();
  };

  const exportResults = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_results_${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadHistoryResult = (fullResponse) => {
    setResults([{ file: fullResponse.file_name, result: fullResponse }]);
  };

  const displayedHistory = history.slice(0, historyLimit);
  const hasMore = history.length > historyLimit;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <h1 className="text-4xl font-bold mb-2 text-center text-white">Malware Analysis (Analyst Mode)</h1>
        <p className="text-center text-gray-400 mb-8">
          Advanced static analysis, batch upload, raw data export, and history.
        </p>

        <div className="flex flex-col lg:flex-row gap-8 justify-center">
          {/* Left column */}
          <div className="flex-1 max-w-3xl">
            {/* Batch upload section */}
            <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4 text-white">Batch Upload (Multiple APKs)</h2>
              <input
                type="file"
                multiple
                accept=".apk"
                onChange={handleBatchUpload}
                className="block w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
              />
              {files.length > 0 && (
                <div className="mt-4">
                  <p className="text-gray-300">Selected ({files.length}):</p>
                  <div className="max-h-32 overflow-y-auto space-y-1 mt-1">
                    {files.map((f, idx) => (
                      <div key={idx} className="text-xs text-gray-400 break-words">• {f.name}</div>
                    ))}
                  </div>
                  <button
                    onClick={handleScanAll}
                    disabled={loading}
                    className="mt-3 px-6 py-2 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'Scanning...' : `Scan ${files.length} APK(s)`}
                  </button>
                </div>
              )}
            </div>

            {/* Single upload card */}
            <UploadCard
              file={files[0] || null}
              onFileChange={handleSingleFileChange}
              onScan={handleScanAll}
              disabled={loading}
            />

            {loading && <Loader />}

            {error && (
              <div className="bg-red-900 border border-red-700 rounded-2xl shadow-xl p-6 mt-6">
                <h2 className="text-xl font-semibold text-red-200">Error</h2>
                <p className="text-red-300 mt-2">{error}</p>
              </div>
            )}

            {/* Results area */}
            {results.length > 0 && (
              <div className="mt-8">
                <h2 className="text-2xl font-bold text-white mb-4">Results ({results.length})</h2>
                <div className="space-y-6">
                  {results.map((item, idx) => {
                    const patterns = getBehaviorPatterns(item.result.permissions || []);
                    return (
                      <div key={idx} className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6">
                        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                          <h3 className="text-xl font-semibold text-white break-words flex-1">File: {item.file}</h3>
                          <button
                            onClick={() => generateSinglePDF(item.result)}
                            className="px-3 py-1 bg-purple-600 rounded hover:bg-purple-700 text-sm whitespace-nowrap"
                          >
                            📄 Generate PDF Report
                          </button>
                        </div>
                        <ResultCard result={item.result} />
                        {patterns.length > 0 && (
                          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 mt-3">
                            <h4 className="font-bold text-yellow-300">⚠️ Behaviour Patterns</h4>
                            <ul className="list-disc list-inside text-gray-300">
                              {patterns.map((p, i) => <li key={i}>{p}</li>)}
                            </ul>
                          </div>
                        )}
                        <details className="mt-3 cursor-pointer">
                          <summary className="text-sm text-blue-400">🔍 View Raw JSON</summary>
                          <pre className="bg-gray-800 p-3 rounded text-xs overflow-auto mt-2">
                            {JSON.stringify(item.result, null, 2)}
                          </pre>
                        </details>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right column – fixed width */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 sticky top-24">
              <h2 className="text-2xl font-bold mb-4 text-white">Actions</h2>
              <div className="space-y-3 mb-6">
                <button
                  onClick={() => generateCombinedPDF(results)}
                  disabled={results.length === 0}
                  className="w-full px-4 py-2 bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  📄 Generate Combined PDF
                </button>
                <button
                  onClick={exportResults}
                  disabled={results.length === 0}
                  className="w-full px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  📥 Export All JSON
                </button>
              </div>

              <h2 className="text-2xl font-bold mb-4 text-white">Scan History</h2>
              <div className="flex gap-2 mb-4">
  <input
    type="text"
    placeholder="Search"
    value={historySearch}
    onChange={(e) => setHistorySearch(e.target.value)}
    className="w-36 px-2 py-0.5 rounded bg-gray-800 text-white border border-gray-700 focus:border-blue-500 text-xs"
  />
  <select
    value={historyThreatType}
    onChange={(e) => setHistoryThreatType(e.target.value)}
    className="w-25 px-2 py-0.5 rounded bg-gray-800 text-white border border-gray-700 focus:border-blue-500 text-xs"
  >
    <option value="">All</option>
    <option value="malware">Malware</option>
    <option value="benign">Benign</option>
  </select>
</div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {displayedHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700 transition-all duration-300"
                    onClick={() => loadHistoryResult(item.full_response)}
                  >
                    <div className="font-mono text-sm text-white break-words">{item.file_name}</div>
                    <div className="text-xs text-gray-400">
                      {item.predicted_family} | {item.predicted_label} | {new Date(item.scanned_at).toLocaleString()}
                    </div>
                  </div>
                ))}
                {history.length === 0 && <div className="text-gray-400 text-center">No scans yet.</div>}
                {hasMore && (
                  <button
                    onClick={() => setHistoryLimit(prev => prev + 5)}
                    className="w-full mt-2 text-sm text-blue-400 hover:text-blue-300 py-1"
                  >
                    Show more ({history.length - historyLimit} remaining)
                  </button>
                )}
                {historyLimit > 5 && history.length > 0 && (
                  <button
                    onClick={() => setHistoryLimit(5)}
                    className="w-full mt-1 text-sm text-gray-400 hover:text-gray-300 py-1"
                  >
                    Show less
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}