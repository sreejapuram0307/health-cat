import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Bell, Building2, Ambulance, LogOut,
  Heart, Activity, Wind, Droplets, Thermometer,
  AlertTriangle, Phone, X, MapPin, Navigation,
  FileText, UserCircle, RefreshCw
} from 'lucide-react';
import api from '../api/axios';

// ── All hospitals (mock) ──────────────────────────────────────────────────────
const ALL_HOSPITALS = [
  { name: 'KIMS Hospitals',              distance: 6  },
  { name: 'Remedy Hospitals',            distance: 5  },
  { name: 'Aster Prime Hospital',        distance: 10 },
  { name: 'Sri Sri Holistic Hospitals',  distance: 4  },
  { name: 'Prasad Hospital',             distance: 3  },
  { name: 'SLG Hospitals',              distance: 3  },
  { name: 'Mamatha Academy',            distance: 2  },
  { name: 'Srikara Hospitals',          distance: 7  },
  { name: 'Usha Mullapudi',             distance: 6  },
  { name: 'Landmark',                   distance: 12 },
  { name: 'Yashoda Hospitals',          distance: 18 },
  { name: 'Apollo Hospitals',           distance: 20 },
  { name: "Rainbow Children's Hospital",distance: 17 },
  { name: 'Sunshine Hospitals',         distance: 16 },
];

const DEFAULT_VITALS = { heartRate: 72, bp: '120/80', spo2: 98, glucose: 110, temperature: 98.4 };

function generateAlerts(v) {
  const alerts = [];
  const sys = parseInt(String(v.bp).split('/')[0]);
  if (sys > 140)          alerts.push({ id: 'bp',  level: 'critical', title: 'High Blood Pressure', msg: `BP ${v.bp} mmHg — above safe range (>140)` });
  if (v.spo2 < 95)        alerts.push({ id: 'o2',  level: 'critical', title: 'Low Oxygen Level',    msg: `SpO₂ ${v.spo2}% — dangerously low (<95%)` });
  if (v.heartRate > 100)  alerts.push({ id: 'hr',  level: 'warning',  title: 'High Heart Rate',     msg: `Heart rate ${v.heartRate} bpm — elevated (>100)` });
  if (v.glucose > 140)    alerts.push({ id: 'gl',  level: 'warning',  title: 'High Glucose',        msg: `Glucose ${v.glucose} mg/dL — above normal (>140)` });
  if (v.temperature > 99) alerts.push({ id: 'tmp', level: 'warning',  title: 'Elevated Temperature',msg: `Temp ${v.temperature}°F — above normal (>99°F)` });
  return alerts;
}

// ── Ambulance Modal ───────────────────────────────────────────────────────────
function AmbulanceModal({ hospital, onClose }) {
  const [pos, setPos] = useState(0);
  const [arrived, setArrived] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    ref.current = setInterval(() => {
      setPos(prev => {
        if (prev >= 100) { clearInterval(ref.current); setArrived(true); return 100; }
        return prev + 4;
      });
    }, 200);
    return () => clearInterval(ref.current);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800">Ambulance Tracking</h3>
            <p className="text-sm text-gray-400">{hospital}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><X size={18} className="text-gray-500" /></button>
        </div>

        <div className={`rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2 ${arrived ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
          <Ambulance size={18} />
          {arrived ? '✅ Ambulance has arrived!' : '🚑 Ambulance is on the way...'}
        </div>

        <div className="relative h-16 bg-gray-100 rounded-xl overflow-hidden flex items-center px-3">
          <div className="absolute inset-0 flex items-center px-3">
            {Array.from({ length: 12 }).map((_, i) => <div key={i} className="flex-1 mx-0.5 h-0.5 bg-gray-300 rounded" />)}
          </div>
          <MapPin size={20} className="absolute right-3 text-red-500 z-10" />
          <div className="absolute z-10" style={{ left: `calc(${pos}% - 20px)`, top: '50%', transform: 'translateY(-50%)' }}>
            <div className="bg-blue-600 text-white rounded-lg p-1.5 shadow-md"><Ambulance size={18} /></div>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Estimated arrival</span>
          <span className="font-bold text-blue-600">{arrived ? 'Arrived' : `~${Math.max(1, Math.round(5 - pos / 25))} mins`}</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full transition-all duration-200" style={{ width: `${pos}%` }} />
        </div>

        <div className="flex gap-3 pt-1">
          <button className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-sm transition">
            <Phone size={15} /> Call Driver
          </button>
          <button onClick={onClose} className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-600 hover:bg-gray-50 font-semibold py-2.5 rounded-xl text-sm transition">
            <X size={15} /> Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
const NAV = [
  { key: 'dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { key: 'alerts',    label: 'Alerts',     icon: Bell            },
  { key: 'hospitals', label: 'Hospitals',  icon: Building2       },
  { key: 'emergency', label: 'Emergency',  icon: Ambulance       },
  { key: 'reports',   label: 'Reports',    icon: FileText        },
  { key: 'profile',   label: 'Profile',    icon: UserCircle      },
];

function Sidebar({ active, setActive }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <aside className="w-64 min-h-screen bg-white shadow-md flex flex-col shrink-0">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-blue-600">CareNexis</h1>
        <p className="text-xs text-gray-400 mt-0.5">Caregiver Portal</p>
      </div>
      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-700">{user.name || 'Caregiver'}</p>
        <p className="text-xs text-gray-400">{user.email || ''}</p>
      </div>
      <nav className="flex-1 px-4 py-5 space-y-1">
        {NAV.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActive(key)}
            className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition text-left ${
              active === key ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            <Icon size={18} />{label}
          </button>
        ))}
      </nav>
      <div className="px-4 py-5 border-t border-gray-100">
        <button onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); }}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}

// ── Dashboard Tab — linked patient vitals ─────────────────────────────────────
function DashboardTab({ patients, loading, error, onRefresh, setActive }) {
  const vitalCards = (v) => [
    { label: 'Heart Rate',    value: v.heartRate,   unit: 'bpm',   icon: Heart,       warn: Number(v.heartRate) > 100, color: 'text-red-500'    },
    { label: 'Blood Pressure',value: v.bp,          unit: 'mmHg',  icon: Activity,    warn: parseInt(v.bp) > 140,      color: 'text-purple-500' },
    { label: 'SpO₂',          value: `${v.spo2}%`,  unit: '',      icon: Wind,        warn: Number(v.spo2) < 95,       color: 'text-blue-500'   },
    { label: 'Glucose',       value: v.glucose,     unit: 'mg/dL', icon: Droplets,    warn: Number(v.glucose) > 140,   color: 'text-yellow-500' },
    { label: 'Temperature',   value: v.temperature, unit: '°F',    icon: Thermometer, warn: Number(v.temperature) > 99,color: 'text-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Patient Overview</h2>
          <p className="text-gray-500 text-sm mt-1">Monitoring your assigned patients</p>
        </div>
        <button onClick={onRefresh} disabled={loading}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <AlertTriangle size={15} /> {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <div key={i} className="bg-white rounded-xl p-6 animate-pulse h-40" />)}
        </div>
      ) : patients.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center shadow-sm">
          <p className="text-4xl mb-3">👤</p>
          <p className="font-semibold text-gray-700">No linked patients found</p>
          <p className="text-sm text-gray-400 mt-1">Patients must register with your email as their caregiver.</p>
        </div>
      ) : (
        patients.map(patient => {
          const v = patient.vitals
            ? { heartRate: patient.vitals.heartRate || '—', bp: patient.vitals.bp || '—', spo2: patient.vitals.spo2 || '—', glucose: patient.vitals.glucose || '—', temperature: patient.vitals.temperature || '—' }
            : DEFAULT_VITALS;
          const alerts = patient.vitals ? generateAlerts({ heartRate: Number(v.heartRate), bp: v.bp, spo2: Number(v.spo2), glucose: Number(v.glucose), temperature: Number(v.temperature) }) : [];

          return (
            <div key={patient._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800">{patient.name}</p>
                  <p className="text-xs text-gray-400">{patient.email}</p>
                </div>
                {alerts.length > 0
                  ? <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-100 text-red-600">{alerts.length} Alert{alerts.length > 1 ? 's' : ''}</span>
                  : <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-600">All Normal</span>
                }
              </div>
              <div className="p-5 grid grid-cols-2 xl:grid-cols-5 gap-3">
                {vitalCards(v).map(({ label, value, unit, icon: Icon, warn, color }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Icon size={16} className={color} />
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${warn ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                        {warn ? '!' : '✓'}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-gray-800">{value}</p>
                    <p className="text-xs text-gray-400">{label}{unit ? ` (${unit})` : ''}</p>
                  </div>
                ))}
              </div>
              {alerts.length > 0 && (
                <div className="px-5 pb-4 space-y-2">
                  {alerts.map(a => (
                    <div key={a.id} className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${a.level === 'critical' ? 'bg-red-50 text-red-700' : 'bg-orange-50 text-orange-700'}`}>
                      <AlertTriangle size={13} /> {a.title}: {a.msg}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Quick actions */}
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
            <Phone size={15} /> Call Patient
          </button>
          <button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
            <Building2 size={15} /> Call Hospital
          </button>
          <button onClick={() => alert('🚨 Emergency SOS triggered!\nEmergency services have been notified.')}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
            <AlertTriangle size={15} /> Emergency SOS
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Alerts Tab ────────────────────────────────────────────────────────────────
function AlertsTab({ patients }) {
  const allAlerts = patients.flatMap(p => {
    if (!p.vitals) return [];
    const v = p.vitals;
    return generateAlerts({
      heartRate: Number(v.heartRate), bp: v.bp,
      spo2: Number(v.spo2), glucose: Number(v.glucose), temperature: Number(v.temperature),
    }).map(a => ({ ...a, patientName: p.name }));
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Alerts</h2>
        <p className="text-gray-500 text-sm mt-1">Real-time health alerts from all linked patients</p>
      </div>
      {allAlerts.length === 0 ? (
        <div className="bg-green-50 border border-green-200 rounded-xl px-6 py-8 text-center">
          <p className="text-4xl mb-3">✅</p>
          <p className="text-green-700 font-semibold">No active alerts</p>
          <p className="text-green-600 text-sm mt-1">All patient vitals are within normal range.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {allAlerts.map((a, i) => (
            <div key={i} className={`rounded-xl p-5 border flex items-start gap-4 ${a.level === 'critical' ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'}`}>
              <div className={`p-2 rounded-lg shrink-0 ${a.level === 'critical' ? 'bg-red-100' : 'bg-orange-100'}`}>
                <AlertTriangle size={20} className={a.level === 'critical' ? 'text-red-600' : 'text-orange-500'} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className={`font-bold text-sm ${a.level === 'critical' ? 'text-red-700' : 'text-orange-700'}`}>{a.title}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${a.level === 'critical' ? 'bg-red-200 text-red-700' : 'bg-orange-200 text-orange-700'}`}>{a.level}</span>
                </div>
                <p className="text-sm text-gray-600">{a.msg}</p>
                <p className="text-xs text-gray-400 mt-1">Patient: {a.patientName}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Hospitals Tab — location-based ────────────────────────────────────────────
function HospitalsTab({ onTrack }) {
  const [hospitals, setHospitals] = useState([]);
  const [locStatus, setLocStatus] = useState('loading'); // loading | granted | denied

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocStatus('denied');
      setHospitals([...ALL_HOSPITALS].sort((a, b) => a.distance - b.distance).slice(0, 5));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        // Location granted — sort by distance (mock, real coords not used)
        setLocStatus('granted');
        setHospitals([...ALL_HOSPITALS].sort((a, b) => a.distance - b.distance).slice(0, 5));
      },
      () => {
        setLocStatus('denied');
        setHospitals([...ALL_HOSPITALS].sort((a, b) => a.distance - b.distance).slice(0, 5));
      }
    );
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Nearby Hospitals</h2>
        <p className="text-gray-500 text-sm mt-1">
          {locStatus === 'granted'
            ? '📍 Showing hospitals nearest to your location'
            : 'Showing nearest hospitals (default)'}
        </p>
      </div>

      {locStatus === 'denied' && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <MapPin size={15} /> Location access denied — showing default nearest hospitals.
        </div>
      )}

      <div className="space-y-3">
        {hospitals.map(h => (
          <div key={h.name} className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl shrink-0">
              <Building2 size={22} className="text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 truncate">{h.name}</p>
              <p className="text-sm text-gray-400 flex items-center gap-1 mt-0.5">
                <Navigation size={12} /> {h.distance} km away from your location
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => onTrack(h.name)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition">
                <Ambulance size={13} /> Call Ambulance
              </button>
              <button onClick={() => onTrack(h.name)}
                className="flex items-center gap-1.5 border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-semibold px-3 py-2 rounded-lg transition">
                <MapPin size={13} /> Track
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Emergency Tab ─────────────────────────────────────────────────────────────
function EmergencyTab({ onTrack }) {
  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Emergency</h2>
        <p className="text-gray-500 text-sm mt-1">One-tap emergency response actions</p>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <button onClick={() => alert('🚨 Emergency SOS