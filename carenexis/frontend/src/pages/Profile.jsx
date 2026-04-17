import React, { useState } from 'react';
import { CheckCircle, User } from 'lucide-react';

// Field definitions per role
const FIELDS = {
  senior: [
    { name: 'name',             label: 'Full Name',        type: 'text'   },
    { name: 'age',              label: 'Age',              type: 'number' },
    { name: 'gender',           label: 'Gender',           type: 'select', options: ['Male', 'Female', 'Other'] },
    { name: 'bloodGroup',       label: 'Blood Group',      type: 'select', options: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
    { name: 'emergencyContact', label: 'Emergency Contact',type: 'tel'    },
  ],
  caregiver: [
    { name: 'name',         label: 'Full Name',    type: 'text' },
    { name: 'phone',        label: 'Phone',        type: 'tel'  },
    { name: 'relationship', label: 'Relationship', type: 'text' },
    { name: 'address',      label: 'Address',      type: 'text' },
  ],
  doctor: [
    { name: 'name',           label: 'Full Name',       type: 'text'   },
    { name: 'specialization', label: 'Specialization',  type: 'text'   },
    { name: 'hospital',       label: 'Hospital',        type: 'text'   },
    { name: 'experience',     label: 'Experience (yrs)',type: 'number' },
    { name: 'contact',        label: 'Contact Number',  type: 'tel'    },
  ],
};

export default function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role || 'senior';
  const storageKey = `profile_${user.id || 'local'}`;

  const saved = (() => { try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; } })();
  const fields = FIELDS[role] || FIELDS.senior;

  const initial = Object.fromEntries(fields.map(f => [f.name, saved[f.name] || (f.name === 'name' ? user.name : '')]));
  const [form, setForm]       = useState(initial);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setSubmitted(false); };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem(storageKey, JSON.stringify(form));
    setSubmitted(true);
  };

  const roleLabel = { senior: 'Patient', caregiver: 'Caregiver', doctor: 'Doctor' }[role];
  const roleColor = { senior: 'bg-blue-100 text-blue-700', caregiver: 'bg-purple-100 text-purple-700', doctor: 'bg-green-100 text-green-700' }[role];

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>
        <p className="text-gray-500 text-sm mt-1">Manage your personal information</p>
      </div>

      {/* Avatar card */}
      <div className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">
        <div className="bg-blue-100 p-4 rounded-full">
          <User size={28} className="text-blue-600" />
        </div>
        <div>
          <p className="font-semibold text-gray-800">{user.name}</p>
          <p className="text-sm text-gray-400">{user.email}</p>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-1 inline-block ${roleColor}`}>{roleLabel}</span>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-5">{roleLabel} Details</h3>

        {submitted && (
          <div className="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle size={16} /> Profile saved successfully.
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {fields.map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              {f.type === 'select' ? (
                <select name={f.name} value={form[f.name] || ''} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
                  <option value="">Select {f.label}</option>
                  {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input type={f.type} name={f.name} value={form[f.name] || ''} onChange={handleChange}
                  placeholder={`Enter ${f.label.toLowerCase()}`}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              )}
            </div>
          ))}

          <button type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition text-sm mt-2">
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
