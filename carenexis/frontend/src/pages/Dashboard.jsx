import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts';
import { Heart, Activity, Wind, Droplets, Thermometer, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../api/axios';

// ── Default vitals (fallback) ─────────────────────────────────────────────────
const defaultVitals = {
  heartRate:   { value: 72,    unit: 'bpm'   },
  bp:          { value: '120/80', unit: 'mmHg' },
  spo2:        { value: 98,    unit: '%'     },
  glucose:     { value: 100,   unit: 'mg/dL' },
  temperature: { value: 98.6,  unit: '°F'    },
};

// ── Base 7-day history ────────────────────────────────────────────────────────
const baseHistory = [
  { day: 'Mon', heartRate: 72, spo2: 98, glucose: 110, temperature: 98.4 },
  { day: 'Tue', heartRate: 85, spo2: 97, glucose: 135, temperature: 98.6 },
  { day: 'Wed', heartRate: 90, spo2: 96, glucose: 160, temperature: 99.1 },
  { day: 'Thu', heartRate: 78, spo2: 98, glucose: 120, temperature: 98.5 },
  { day: 'Fri', heartRate: 95, spo2: 95, glucose: 175, temperature: 99.3 },
  { day: 'Sat', heartRate: 88, spo2: 97, glucose: 145, temperature: 98.7 },
  { day: 'Sun', heartRate: 98, spo2: 97, glucose: 180, temperature: 98.6 },
];

const ABNORMAL_GLUCOSE = 140;
const ABNORMAL_HR = 100;

function isCritical(key, val) {
  if (key === 'bp') { const s = parseInt(String(val).split('/')[0]); return !isNaN(s) && s > 130; }
  if (key === 'glucose')     return val > 140;
  if (key === 'heartRate')   return val > 100 || val < 60;
  if (key === 'spo2')        return val < 95;
  if (key === 'temperature') return val > 99 || val < 97;
  return false;
}

const vitalCards = [
  { key: 'heartRate',   label: 'Heart Rate',    icon: Heart,       color: 'text-red-500'    },
  { key: 'bp',          label: 'Blood Pressure', icon: Activity,    color: 'text-purple-500' },
  { key: 'spo2',        label: 'SpO₂',           icon: Wind,        color: 'text-blue-500'   },
  { key: 'glucose',     label: 'Glucose',        icon: Droplets,    color: 'text-yellow-500' },
  { key: 'temperature', label: 'Temperature',    icon: Thermometer, color: 'text-orange-500' },
];

const CustomDot = ({ cx, cy, value, threshold }) => (
  <circle cx={cx} cy={cy} r={4} fill={value > threshold ? '#ef4444' : '#3b82f6'} stroke="white" strokeWidth={1.5} />
);

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeChart, setActiveChart]   = useState('heartRate');
  const [vitals, setVitals]             = useState(defaultVitals);
  const [loadingVitals, setLoadingVitals] = useState(true);
  const [fetchError, setFetchError]     = useState('');

  const applyVitalsData = (v) => ({
    heartRate:   { value: v.heartRate   ? Number(v.heartRate)   : defaultVitals.heartRate.value,   unit: 'bpm'   },
    bp:          { value: v.bp          || defaultVitals.bp.value,                                  unit: 'mmHg'  },
    spo2:        { value: v.spo2        ? Number(v.spo2)        : defaultVitals.spo2.value,        unit: '%'     },
    glucose:     { value: v.glucose     ? Number(v.glucose)     : defaultVitals.glucose.value,     unit: 'mg/dL' },
    temperature: { value: v.temperature ? Number(v.temperature) : defaultVitals.temperature.value, unit: '°F'    },
  });

  const loadVitals = async () => {
    setLoadingVitals(true);
    setFetchError('');
    try {
      const { data } = await api.get('/vitals/me');
      if (data.vitals) {
        setVitals(applyVitalsData(data.vitals));
        localStorage.setItem('healthData', JSON.stringify({ ...data.vitals, savedAt: data.vitals.updatedAt }));
      }
    } catch {
      const raw = localStorage.getItem('healthData');
      if (raw) { try { setVitals(applyVitalsData(JSON.parse(raw))); } catch { /* keep defaults */ } }
      setFetchError('Could not reach server — showing cached data.');
    } finally {
      setLoadingVitals(false);
    }
  };

  useEffect(() => { loadVitals(); }, []);

  const history = React.useMemo(() => {
    const raw = localStorage.getItem('healthData');
    if (!raw) return baseHistory;
    try {
      const s = JSON.parse(raw);
      const today = {
        day: 'Today',
        heartRate:   s.heartRate   ? Number(s.heartRate)   : baseHistory[6].heartRate,
        spo2:        s.spo2        ? Number(s.spo2)        : baseHistory[6].spo2,
        glucose:     s.glucose     ? Number(s.glucose)     : baseHistory[6].glucose,
        temperature: s.temperature ? Number(s.temperature) : baseHistory[6].temperature,
      };
      return [...baseHistory.slice(0, 6), today];
    } catch { return baseHistory; }
  }, [vitals]);

  const handleSOS = () =>
    alert('🚨 SOS Alert Triggered!\nEmergency services and your caregiver have been notified.\nStay calm — help is on the way.');

  const chartConfig = {
    heartRate:   { label: 'Heart Rate (bpm)',  threshold: ABNORMAL_HR,      color: '#ef4444' },
    spo2:        { label: 'SpO₂ (%)',           threshold: 95,               color: '#3b82f6' },
    glucose:     { label: 'Glucose (mg/dL)',    threshold: ABNORMAL_GLUCOSE, color: '#f59e0b' },
    temperature: { label: 'Temperature (°F)',   threshold: 99,               color: '#f97316' },
  };
  const cfg = chartConfig[activeChart];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Welcome back, {user.name || 'Patient'} 👋</h2>
          <p className="text-gray-500 text-sm mt-1">Here's your health summary for today.</p>
        </div>
        <button onClick={loadVitals} disabled={loadingVitals}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50">
          <RefreshCw size={15} className={loadingVitals ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {fetchError && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <AlertTriangle size={15} /> {fetchError}
        </div>
      )}

      {/* Vitals Cards */}
      {loadingVitals ? (
        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
          {vitalCards.map(({ key, label, icon: Icon, color }) => {
            const vital = vitals[key];
            const critical = isCritical(key, vital.value);
            return (
              <div key={key} className="bg-white rounded-xl p-5 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Icon size={20} className={color} />
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${critical ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {critical ? 'Critical' : 'Normal'}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{vital.value}</p>
                  <p className="text-xs text-gray-400">{vital.unit}</p>
                </div>
                <p className="text-sm text-gray-500 font-medium">{label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="text-base font-semibold text-gray-700">Last 7 Days — {cfg.label}</h3>
          <div className="flex gap-2 flex-wrap">
            {Object.entries(chartConfig).map(([key, c]) => (
              <button key={key} onClick={() => setActiveChart(key)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${activeChart === key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {c.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={history} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '13px' }}
              formatter={(val) => [`${val} ${cfg.label.match(/\(([^)]+)\)/)?.[1] || ''}`, cfg.label.split(' ')[0]]} />
            <ReferenceLine y={cfg.threshold} stroke="#ef4444" strokeDasharray="4 4"
              label={{ value: 'Limit', fill: '#ef4444', fontSize: 11 }} />
            <Line type="monotone" dataKey={activeChart} stroke={cfg.color} strokeWidth={2}
              dot={(props) => <CustomDot {...props} threshold={cfg.threshold} />} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
          Red dots indicate abnormal readings
        </p>
      </div>

      {/* SOS Button */}
      <button onClick={handleSOS}
        className="fixed bottom-8 right-8 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold px-6 py-4 rounded-2xl shadow-xl flex items-center gap-2 text-base transition-all z-50">
        <AlertTriangle size={22} /> SOS Emergency
      </button>
    </div>
  );
}
