import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../api/axios';

const defaultForm = { heartRate: '', systolic: '', diastolic: '', spo2: '', glucose: '', temperature: '' };

// ── Voice parsing ─────────────────────────────────────────────────────────────
// Handles: "heart rate 72, BP 120 over 80, SpO2 98, glucose 100, temperature 37"
function parseVoiceInput(text) {
  const t = text.toLowerCase();
  const result = {};

  // Heart rate: "heart rate 72" | "pulse 72"
  const hr = t.match(/(?:heart rate|pulse)[^\d]*(\d+)/);
  if (hr) result.heartRate = hr[1];

  // BP: "bp 120 over 80" | "blood pressure 120/80" | "120 over 80"
  const bp =
    t.match(/(?:bp|blood pressure)[^\d]*(\d+)\s*(?:over|\/)\s*(\d+)/) ||
    t.match(/(\d{2,3})\s*over\s*(\d{2,3})/);
  if (bp) { result.systolic = bp[1]; result.diastolic = bp[2]; }

  // SpO2: "oxygen 98" | "spo2 98" | "saturation 98" | "spo 98"
  const o2 = t.match(/(?:spo\s*2?|oxygen|saturation)[^\d]*(\d+)/);
  if (o2) result.spo2 = o2[1];

  // Glucose: "glucose 110" | "sugar 110" | "blood sugar 110"
  const gl = t.match(/(?:glucose|blood sugar|sugar)[^\d]*(\d+)/);
  if (gl) result.glucose = gl[1];

  // Temperature: "temperature 98.6" | "temp 37"
  const temp = t.match(/(?:temperature|temp)[^\d]*(\d+\.?\d*)/);
  if (temp) result.temperature = temp[1];

  return result;
}

function StatusBadge({ value, min, max }) {
  if (!value) return null;
  const num = parseFloat(value);
  const ok = num >= min && num <= max;
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ml-2 ${ok ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
      {ok ? 'Normal' : 'Abnormal'}
    </span>
  );
}

export default function HealthInput() {
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultForm);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  // Keep a ref in sync with form so the recognition callback always sees latest state
  const formRef = useRef(form);
  formRef.current = form;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setSubmitted(false);
  };

  // ── Voice Input ──────────────────────────────────────────────────────────────
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Speech recognition is not supported in this browser. Try Chrome.');
      return;
    }

    setVoiceError('');
    setTranscript('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      const parsed = parseVoiceInput(text);
      // Merge parsed values into current form using ref to avoid stale closure
      const updated = { ...formRef.current, ...parsed };
      setForm(updated);
      formRef.current = updated;
    };

    recognition.onerror = (e) => {
      setVoiceError(`Voice error: ${e.error}. Please try again.`);
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognition.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const healthData = {
      heartRate:   form.heartRate   || '',
      bp:          form.systolic && form.diastolic ? `${form.systolic}/${form.diastolic}` : '',
      spo2:        form.spo2        || '',
      glucose:     form.glucose     || '',
      temperature: form.temperature || '',
      savedAt:     new Date().toISOString(),
    };
    setLoading(true);
    try {
      // Persist to backend
      await api.post('/vitals', healthData);
      // Also cache locally for offline/caregiver reads
      localStorage.setItem('healthData', JSON.stringify(healthData));
      setSubmitted(true);
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (err) {
      // If backend fails, still save locally so dashboard works
      localStorage.setItem('healthData', JSON.stringify(healthData));
      setSubmitted(true);
      setTimeout(() => navigate('/dashboard'), 800);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(defaultForm);
    formRef.current = defaultForm;
    setTranscript('');
    setSubmitted(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Health Input</h2>
        <p className="text-gray-500 text-sm mt-1">Enter your vitals manually or use voice input.</p>
      </div>

      {/* Voice Input Card */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-700 mb-3">🎤 Voice Input</h3>
        <p className="text-sm text-gray-400 mb-4">
          Say something like: <span className="italic text-gray-500">"BP 120 over 80, heart rate 72, oxygen 98, glucose 110, temperature 98.6"</span>
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
              listening
                ? 'bg-red-100 text-red-600 animate-pulse'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
            {listening ? 'Listening... (click to stop)' : 'Start Voice Input'}
          </button>
        </div>

        {transcript && (
          <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-700">
            <span className="font-medium">Heard:</span> "{transcript}"
          </div>
        )}

        {voiceError && (
          <div className="mt-3 bg-red-50 border border-red-100 rounded-lg px-4 py-3 text-sm text-red-600 flex items-center gap-2">
            <AlertTriangle size={15} /> {voiceError}
          </div>
        )}
      </div>

      {/* Manual Input Form */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-700 mb-5">📝 Manual Input</h3>

        {submitted && (
          <div className="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle size={16} /> Vitals saved successfully.
          </div>
        )}

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <AlertTriangle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Heart Rate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Heart Rate (bpm)
              <StatusBadge value={form.heartRate} min={60} max={100} />
            </label>
            <input
              type="number"
              name="heartRate"
              value={form.heartRate}
              onChange={handleChange}
              placeholder="e.g. 72"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Blood Pressure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Blood Pressure (mmHg)</label>
            <div className="flex gap-3 items-center">
              <input
                type="number"
                name="systolic"
                value={form.systolic}
                onChange={handleChange}
                placeholder="Systolic (e.g. 120)"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <span className="text-gray-400 font-bold">/</span>
              <input
                type="number"
                name="diastolic"
                value={form.diastolic}
                onChange={handleChange}
                placeholder="Diastolic (e.g. 80)"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            {form.systolic && (
              <p className={`text-xs mt-1 font-medium ${parseInt(form.systolic) > 130 ? 'text-red-500' : 'text-green-600'}`}>
                {parseInt(form.systolic) > 130 ? '⚠ High BP detected' : '✓ BP looks normal'}
              </p>
            )}
          </div>

          {/* SpO2 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SpO₂ (%)
              <StatusBadge value={form.spo2} min={95} max={100} />
            </label>
            <input
              type="number"
              name="spo2"
              value={form.spo2}
              onChange={handleChange}
              placeholder="e.g. 98"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Glucose */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Glucose (mg/dL)
              <StatusBadge value={form.glucose} min={70} max={140} />
            </label>
            <input
              type="number"
              name="glucose"
              value={form.glucose}
              onChange={handleChange}
              placeholder="e.g. 110"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Temperature */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temperature (°F)
              <StatusBadge value={form.temperature} min={97} max={99} />
            </label>
            <input
              type="number"
              step="0.1"
              name="temperature"
              value={form.temperature}
              onChange={handleChange}
              placeholder="e.g. 98.6"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition text-sm disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Save Vitals'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 text-sm transition"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
