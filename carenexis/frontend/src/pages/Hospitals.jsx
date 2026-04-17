import React from 'react';
import { Hospital } from 'lucide-react';

const hospitals = [
  { name: 'City General Hospital', distance: '1.2 km', phone: '+1-800-555-0101', open: true },
  { name: 'St. Mary Medical Center', distance: '2.8 km', phone: '+1-800-555-0102', open: true },
  { name: 'Riverside Clinic', distance: '4.1 km', phone: '+1-800-555-0103', open: false },
];

export default function Hospitals() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Nearby Hospitals</h2>
        <p className="text-gray-500 text-sm mt-1">Facilities closest to your location.</p>
      </div>
      <div className="space-y-4">
        {hospitals.map((h) => (
          <div key={h.name} className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <Hospital size={22} className="text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800">{h.name}</p>
              <p className="text-sm text-gray-400">{h.distance} away · {h.phone}</p>
            </div>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${h.open ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
              {h.open ? 'Open' : 'Closed'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
