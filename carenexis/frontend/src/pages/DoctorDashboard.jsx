import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarDays, Building2, LogOut,
  CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, Pencil, Save
} from 'lucide-react';

// ── Mock Data ─────────────────────────────────────────────────────────────────
const mockPatients = [
  { id: 1, name: 'Alice Johnson',  age: 72, condition: 'Hypertension',  status: 'stable',   vitals: { heartRate: 78,  bp: '138/88', spo2: 97, glucose: 115, temperature: 98.4 } },
  { id: 2, name: 'Robert Smith',   age: 68, condition: 'Diabetes',      status: 'critical', vitals: { heartRate: 102, bp: '155/95', spo2: 93, glucose: 210, temperature: 99.5 } },
  { id: 3, name: 'Mary Williams',  age: 75, condition: 'Heart Disease',  status: 'stable',   vitals: { heartRate: 65,  bp: '125/80', spo2: 98, glucose: 105, temperature: 98.2 } },
  { id: 4, name: 'James Brown',    age: 80, condition: 'COPD',           status: 'warning',  vitals: { heartRate: 88,  bp: '142/90', spo2: 94, glucose: 130, temperature: 98.9 } },
  { id: 5, name: 'Patricia Davis', age: 65, condition: 'Arthritis',      status: 'stable',   vitals: { heartRate: 72,  bp: '118/76', spo2: 99, glucose: 98,  temperature: 98.1 } },
];

const mockAppointments = [
  { id: 1, patient: 'Alice Johnson',  date: '2026-04-17', time: '09:00 AM', type: 'Follow-up',    status: 'confirmed' },
  { id: 2, patient: 'Robert Smith',   date: '2026-04-17', time: '10:30 AM', type: 'Emergency',    status: 'confirmed' },
  { id: 3, patient: 'Mary Williams',  date: '2026-04-18', time: '02:00 PM', type: 'Routine Check',status: 'pending'   },
  { id: 4, patient: 'James Brown',    date: '2026-04-18', time: '03:30 PM', type: 'Consultation', status: 'pending'   },
  { id: 5, patient: 'Patricia Davis', date: '2026-04-19', time: '11:00 AM', type: 'Follow-up',    status: 'cancelled' },
];

const defaultHospital = { totalBeds: 120, availableBeds: 34, icuTotal: 20, icuAvailable: 5, opdToday: 47 };

// ── Helpers ───────────────────────────────────────────────────────────────────
const statusColors = {
  stable:    'bg-green-100 text-green-700',
  critical:  'bg-red-100 text-red-700',
  warning:   'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  pending:   'bg-blue-100 text-blue-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

const apptIcons = { confirmed: CheckCircle, pending: Clock, cancelled: XCircle };

// ── Sidebar ───────────────────────────────────────────────────────────────────
const navItems = [
  { key: 'overview',      label: 'Overview',      icon: LayoutDashboard },
  { key: 'patients',      label: 'Patients',       icon: Users },
  { key: 'appointments',  label: 'Appointments',   icon: CalendarDays },
  { key: 'hospital',      label: 'Hospital Data',  icon: Building2 },
];

function DocSidebar({ active, setActive }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-white shadow-md flex flex-col shrink-0">
      <div className="px-6 py-5 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-blue-600">CareNexis</h1>
        <p className="text-xs text-gray-400 mt-0.5">Doctor Portal</p>
      </div>
      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-700">{user.name || 'Doctor'}</p>
        <p className="text-xs text-gray-400">{user.email || ''}</p>
      </div>
      <nav className="flex-1 px-4 py-5 space-y-1">
        {navItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition text-left ${
              active === key ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>
      <div className="px-4 py-5 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition"
        >
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}

// ── Overview Tab ──────────────────────────────────────────────────────────────
function Overview({ patients, appointments, hospital }) {
  const critical = patients.filter(p => p.status === 'critical').length;
  const todayAppts = appointments.filter(a => a.date === '2026-04-17').length;
  const occupancy = Math.round(((hospital.totalBeds - hospital.availableBeds) / hospital.totalBeds) * 100);

  const stats = [
    { label: 'Total Patients',    value: patients.length,       color: 'text-blue-600',  bg: 'bg-blue-50'  },
    { label: 'Critical Cases',    value: critical,              color: 'text-red-600',   bg: 'bg-red-50'   },
    { label: "Today's Appts",     value: todayAppts,            color: 'text-purple-600',bg: 'bg-purple-50'},
    { label: 'Bed Occupancy',     value: `${occupancy}%`,       color: 'text-green-600', bg: 'bg-green-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
        <p className="text-gray-500 text-sm mt-1">Today's summary — April 17, 2026</p>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-5`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-600 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Critical patients quick view */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">Critical Patients</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              {['Patient', 'Condition', 'Heart Rate', 'BP', 'SpO₂'].map(h => (
                <th key={h} className="px-6 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {patients.filter(p => p.status === 'critical').map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 font-medium text-gray-800">{p.name}</td>
                <td className="px-6 py-3 text-gray-500">{p.condition}</td>
                <td className="px-6 py-3 text-red-600 font-semibold">{p.vitals.heartRate} bpm</td>
                <td className="px-6 py-3 text-red-600 font-semibold">{p.vitals.bp}</td>
                <td className="px-6 py-3 text-red-600 font-semibold">{p.vitals.spo2}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Patients Tab ──────────────────────────────────────────────────────────────
function Patients({ patients }) {
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Patient List</h2>
        <p className="text-gray-500 text-sm mt-1">{patients.length} patients under your care</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              {['Name', 'Age', 'Condition', 'Status', 'Vitals', ''].map(h => (
                <th key={h} className="px-6 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {patients.map(p => (
              <React.Fragment key={p.id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{p.name}</td>
                  <td className="px-6 py-4 text-gray-500">{p.age}</td>
                  <td className="px-6 py-4 text-gray-500">{p.condition}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColors[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-xs">
                    HR {p.vitals.heartRate} · BP {p.vitals.bp} · SpO₂ {p.vitals.spo2}%
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setExpanded(expanded === p.id ? null : p.id)}
                      className="flex items-center gap-1 text-blue-600 text-xs font-medium hover:underline"
                    >
                      {expanded === p.id ? <><ChevronUp size={14} /> Hide</> : <><ChevronDown size={14} /> Details</>}
                    </button>
                  </td>
                </tr>
                {expanded === p.id && (
                  <tr className="bg-blue-50">
                    <td colSpan={6} className="px-6 py-4">
                      <div className="grid grid-cols-5 gap-4 text-sm">
                        {[
                          { label: 'Heart Rate', value: `${p.vitals.heartRate} bpm`, warn: p.vitals.heartRate > 100 },
                          { label: 'Blood Pressure', value: p.vitals.bp, warn: parseInt(p.vitals.bp) > 130 },
                          { label: 'SpO₂', value: `${p.vitals.spo2}%`, warn: p.vitals.spo2 < 95 },
                          { label: 'Glucose', value: `${p.vitals.glucose} mg/dL`, warn: p.vitals.glucose > 140 },
                          { label: 'Temperature', value: `${p.vitals.temperature}°F`, warn: p.vitals.temperature > 99 },
                        ].map(v => (
                          <div key={v.label} className="bg-white rounded-lg px-4 py-3 shadow-sm">
                            <p className="text-xs text-gray-400">{v.label}</p>
                            <p className={`font-bold mt-0.5 ${v.warn ? 'text-red-600' : 'text-gray-800'}`}>{v.value}</p>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Appointments Tab ──────────────────────────────────────────────────────────
function Appointments({ appointments, setAppointments }) {
  const updateStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
        <p className="text-gray-500 text-sm mt-1">Manage upcoming patient appointments</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              {['Patient', 'Date', 'Time', 'Type', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {appointments.map(a => {
              const Icon = apptIcons[a.status];
              return (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{a.patient}</td>
                  <td className="px-6 py-4 text-gray-500">{a.date}</td>
                  <td className="px-6 py-4 text-gray-500">{a.time}</td>
                  <td className="px-6 py-4 text-gray-500">{a.type}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColors[a.status]}`}>
                      <Icon size={12} /> {a.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {a.status !== 'confirmed' && (
                        <button
                          onClick={() => updateStatus(a.id, 'confirmed')}
                          className="text-xs px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium transition"
                        >
                          Confirm
                        </button>
                      )}
                      {a.status !== 'cancelled' && (
                        <button
                          onClick={() => updateStatus(a.id, 'cancelled')}
                          className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 font-medium transition"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Hospital Data Tab ─────────────────────────────────────────────────────────
function HospitalData({ hospital, setHospital }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(hospital);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setHospital({ ...hospital, ...form });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const occupancy = Math.round(((hospital.totalBeds - hospital.availableBeds) / hospital.totalBeds) * 100);
  const icuOccupancy = Math.round(((hospital.icuTotal - hospital.icuAvailable) / hospital.icuTotal) * 100);

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Hospital Data</h2>
          <p className="text-gray-500 text-sm mt-1">Update bed availability and capacity</p>
        </div>
        <button
          onClick={() => { setEditing(!editing); setForm(hospital); setSaved(false); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
            editing ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Pencil size={15} /> {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
          <CheckCircle size={16} /> Hospital data updated successfully.
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-xs text-gray-400 mb-1">General Beds</p>
          <p className="text-3xl font-bold text-blue-600">{hospital.availableBeds}
            <span className="text-base font-normal text-gray-400"> / {hospital.totalBeds}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">Available</p>
          <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${occupancy}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{occupancy}% occupied</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-xs text-gray-400 mb-1">ICU Beds</p>
          <p className="text-3xl font-bold text-purple-600">{hospital.icuAvailable}
            <span className="text-base font-normal text-gray-400"> / {hospital.icuTotal}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">Available</p>
          <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500 rounded-full transition-all" style={{ width: `${icuOccupancy}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{icuOccupancy}% occupied</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm col-span-2">
          <p className="text-xs text-gray-400 mb-1">OPD Patients Today</p>
          <p className="text-3xl font-bold text-green-600">{hospital.opdToday}</p>
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <div className="bg-white rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">Update Hospital Data</h3>
          {[
            { key: 'totalBeds',      label: 'Total Beds' },
            { key: 'availableBeds',  label: 'Available Beds' },
            { key: 'icuTotal',       label: 'ICU Total' },
            { key: 'icuAvailable',   label: 'ICU Available' },
            { key: 'opdToday',       label: 'OPD Patients Today' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type="number"
                value={form[key]}
                onChange={e => setForm(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          ))}
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition"
          >
            <Save size={15} /> Save Changes
          </button>
        </div>
      )}
    </div>
  );
}

// ── Root Component ────────────────────────────────────────────────────────────
export default function DoctorDashboard() {
  const [active, setActive] = useState('overview');
  const [patients] = useState(mockPatients);
  const [appointments, setAppointments] = useState(mockAppointments);
  const [hospital, setHospital] = useState(defaultHospital);

  const renderContent = () => {
    switch (active) {
      case 'overview':     return <Overview patients={patients} appointments={appointments} hospital={hospital} />;
      case 'patients':     return <Patients patients={patients} />;
      case 'appointments': return <Appointments appointments={appointments} setAppointments={setAppointments} />;
      case 'hospital':     return <HospitalData hospital={hospital} setHospital={setHospital} />;
      default:             return null;
    }
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#EFF6FF' }}>
      <DocSidebar active={active} setActive={setActive} />
      <main className="flex-1 p-8 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
}
