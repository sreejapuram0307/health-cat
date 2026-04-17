import React, { useState, useRef } from 'react';
import { Upload, FileText, Download, Eye, Trash2, CheckCircle } from 'lucide-react';

const STORAGE_KEY = 'carenexis_reports';

function loadReports() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}

function saveReports(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export default function Reports() {
  const [reports, setReports]   = useState(loadReports);
  const [form, setForm]         = useState({ name: '', date: '', file: null, fileUrl: '', fileType: '' });
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess]   = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(p => ({ ...p, file: file.name, fileUrl: ev.target.result, fileType: file.type }));
    reader.readAsDataURL(file);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!form.name || !form.date || !form.fileUrl) return;
    setUploading(true);
    setTimeout(() => {
      const newReport = {
        id:       Date.now(),
        name:     form.name,
        date:     form.date,
        file:     form.file,
        fileUrl:  form.fileUrl,
        fileType: form.fileType,
      };
      const updated = [newReport, ...reports];
      setReports(updated);
      saveReports(updated);
      setForm({ name: '', date: '', file: null, fileUrl: '', fileType: '' });
      if (fileRef.current) fileRef.current.value = '';
      setUploading(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    }, 600);
  };

  const handleDelete = (id) => {
    const updated = reports.filter(r => r.id !== id);
    setReports(updated);
    saveReports(updated);
  };

  const handleView = (r) => {
    const win = window.open();
    if (r.fileType?.startsWith('image/')) {
      win.document.write(`<img src="${r.fileUrl}" style="max-width:100%" />`);
    } else {
      win.document.write(`<iframe src="${r.fileUrl}" width="100%" height="100%" style="border:none;height:100vh"></iframe>`);
    }
  };

  const handleDownload = (r) => {
    const a = document.createElement('a');
    a.href = r.fileUrl;
    a.download = r.file || r.name;
    a.click();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Reports</h2>
        <p className="text-gray-500 text-sm mt-1">Upload and manage patient medical reports</p>
      </div>

      {/* Upload form */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Upload New Report</h3>

        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle size={15} /> Report uploaded successfully.
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Name</label>
            <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Blood Test Report" required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF or Image)</label>
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl px-4 py-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
            >
              <Upload size={22} className="mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500">{form.file ? form.file : 'Click to select PDF or image'}</p>
              <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG supported</p>
            </div>
            <input ref={fileRef} type="file" accept=".pdf,image/*" onChange={handleFile} className="hidden" />
          </div>

          <button type="submit" disabled={uploading || !form.fileUrl}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition text-sm disabled:opacity-60">
            <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Report'}
          </button>
        </form>
      </div>

      {/* Reports list */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">Uploaded Reports ({reports.length})</h3>
        </div>

        {reports.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-400">
            <FileText size={32} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No reports uploaded yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reports.map(r => (
              <div key={r.id} className="px-6 py-4 flex items-center gap-4">
                <div className="bg-blue-50 p-2.5 rounded-lg shrink-0">
                  <FileText size={18} className="text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{r.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{r.date} · {r.file}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => handleView(r)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium transition">
                    <Eye size={13} /> View
                  </button>
                  <button onClick={() => handleDownload(r)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium transition">
                    <Download size={13} /> Download
                  </button>
                  <button onClick={() => handleDelete(r.id)}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 font-medium transition">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
