
import React, { useState, useEffect } from 'react';

export default function TaskEditModal({ open, onClose, task, onSaved, token }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  useEffect(()=>{
    if(task){ setTitle(task.title || ''); setDescription(task.description || ''); }
  }, [task]);

  if(!open) return null;

  const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const headers = { 'Content-Type':'application/json', 'Authorization':'Bearer ' + token };

  const save = async () => {
    const res = await fetch(API + '/api/tasks/' + task._id, { method:'PUT', headers, body: JSON.stringify({ title, description }) });
    if(res.ok){ onSaved(); onClose(); }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-30" onClick={onClose}></div>
      <div className="bg-white rounded-lg p-6 z-10 w-full max-w-md shadow-lg">
        <h3 className="text-lg font-semibold mb-3">Edit task</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm">Title</label>
            <input className="w-full mt-1 p-2 border rounded" value={title} onChange={e=>setTitle(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm">Description</label>
            <textarea className="w-full mt-1 p-2 border rounded" value={description} onChange={e=>setDescription(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <button className="px-3 py-2 rounded border" onClick={onClose}>Cancel</button>
            <button className="btn" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
