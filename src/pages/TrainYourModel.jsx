import React, { useState, useRef, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function TrainYourModel() {
  const [batchSize, setBatchSize] = useState(4);
  const [learningRate, setLearningRate] = useState(0.0005);
  const [epochs, setEpochs] = useState(10);
  const [lossMargin, setLossMargin] = useState(1.5);
  const [training, setTraining] = useState(false);
  const [history, setHistory] = useState([]);
  const [valAccuracy, setValAccuracy] = useState(null);
  const [message, setMessage] = useState('');
  const eventSourceRef = useRef(null);

  const stopTraining = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setTraining(false);
      setMessage('Training stopped by user.');
    }
  };

  const startTraining = () => {
    setTraining(true);
    setHistory([]);
    setValAccuracy(null);
    setMessage('Training started...');

    const url = `http://127.0.0.1:8000/sandbox/train-stream?batch_size=${batchSize}&learning_rate=${learningRate}&epochs=${epochs}&loss_margin=${lossMargin}`;
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.epoch) {
        setHistory(prev => [...prev, { epoch: data.epoch, loss: data.loss, accuracy: data.accuracy }]);
        setMessage(`Training epoch ${data.epoch}/${epochs} - Loss: ${data.loss}, Accuracy: ${data.accuracy}%`);
      } else if (data.done) {
        setValAccuracy(data.val_accuracy);
        setMessage(`Training completed! Validation accuracy: ${data.val_accuracy}%`);
        setTraining(false);
        eventSource.close();
        eventSourceRef.current = null;
      } else if (data.stopped) {
        setMessage(data.message);
        setTraining(false);
        eventSource.close();
        eventSourceRef.current = null;
      }
    };

    eventSource.onerror = (err) => {
      console.error('EventSource error:', err);
      setMessage('Connection lost. Training may have stopped.');
      setTraining(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="container mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold mb-2 text-center">Train Your Model (Learning Sandbox)</h1>
        <p className="text-center text-gray-400 mb-8">
          Experiment with hyperparameters and see how they affect training on a tiny dataset.
          Your changes will not affect the main malware detection model.
        </p>

        <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Hyperparameters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Batch Size</label>
              <input
                type="number"
                value={batchSize}
                onChange={(e) => setBatchSize(parseInt(e.target.value))}
                min={1}
                max={32}
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                disabled={training}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Learning Rate</label>
              <input
                type="number"
                step="0.0001"
                value={learningRate}
                onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                disabled={training}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Epochs</label>
              <input
                type="number"
                value={epochs}
                onChange={(e) => setEpochs(parseInt(e.target.value))}
                min={1}
                max={50}
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                disabled={training}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Loss Margin</label>
              <input
                type="number"
                step="0.1"
                value={lossMargin}
                onChange={(e) => setLossMargin(parseFloat(e.target.value))}
                className="w-full px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                disabled={training}
              />
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <button
              onClick={startTraining}
              disabled={training}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition disabled:opacity-50"
            >
              {training ? 'Training...' : 'Start Training'}
            </button>
            {training && (
              <button
                onClick={stopTraining}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition"
              >
                Stop Training
              </button>
            )}
          </div>
          {message && (
            <div className="mt-4 p-3 rounded bg-gray-800 text-gray-300 text-sm">
              {message}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-xl p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4">Training Progress</h2>
            <div className="h-80 w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis dataKey="epoch" stroke="#aaa" />
                  <YAxis yAxisId="left" stroke="#aaa" />
                  <YAxis yAxisId="right" orientation="right" stroke="#aaa" />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none' }} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="loss" stroke="#f97316" name="Loss" />
                  <Line yAxisId="right" type="monotone" dataKey="accuracy" stroke="#3b82f6" name="Accuracy (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {valAccuracy !== null && (
              <div className="mt-4 p-3 rounded bg-gray-800 text-center">
                <span className="text-lg font-semibold">Validation Accuracy: </span>
                <span className="text-2xl font-bold text-green-400">{valAccuracy}%</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}