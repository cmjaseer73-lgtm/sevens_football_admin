import { useState } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import DataTable from './DataTable';
import Modal from './Modal';
export default function Crud({ coll, prefix, fields, cols, filter, validate, remove, renderTable }) {
   const { db, update, notify } = useStore(), [edit, setEdit] = useState(), [view, setView] = useState();
   const set = (k, v) => setEdit(e => ({ ...e, [k]: v }));
   const submit = e => {
      e.preventDefault(); const err = validate?.(edit, db); if (err) return notify(err, true);
      const isNew = !edit.id, item = { ...edit, id: edit.id || prefix + Date.now().toString(36) };
      update({ [coll]: isNew ? [...db[coll], item] : db[coll].map(x => x.id === item.id ? item : x) }, `${isNew ? 'Added' : 'Updated'} ${coll} record ${item.id}`); setEdit()
   };
   const del = r => {
      const patch = remove(r, db); if (typeof patch === 'string') return notify(patch, true);
      if (confirm(`Delete ${r.name || r.id}? Related match bookings are also removed.`)) update({ [coll]: db[coll].filter(x => x.id !== r.id), ...patch }, `Deleted ${r.id}`)
   };
   return <><button className="btn mb-3" onClick={() => setEdit(Object.fromEntries(fields.filter(f => f.options).map(f => [f.key, f.options(db)[0]?.[0]])))}>Add new</button>
      {renderTable ? renderTable({
        rows: db[coll],
        db,
        actions: r => <><button className="alt" aria-label="View" onClick={() => setView(r)}><Eye size={14} /></button><button className="alt" aria-label="Edit" onClick={() => setEdit(r)}><Pencil size={14} /></button><button className="alt" aria-label="Delete" onClick={() => del(r)}><Trash2 size={14} /></button></>
      }) : <DataTable rows={db[coll]} cols={cols(db)} filter={filter} actions={r => <><button className="alt" aria-label="View" onClick={() => setView(r)}><Eye size={14} /></button><button className="alt" aria-label="Edit" onClick={() => setEdit(r)}><Pencil size={14} /></button><button className="alt" aria-label="Delete" onClick={() => del(r)}><Trash2 size={14} /></button></>} />}
      
      {view && <Modal title="Details" onClose={() => setView()}>{cols(db).map(([h, g]) => <p key={h}><b>{h}:</b> {g(view)}</p>)}{fields.map(f => f.type === 'file' ? view[f.key] && <img key={f.key} src={view[f.key]} alt="Logo" className="h-20" /> : !f.options && <p key={f.key}><b>{f.label}:</b> {view[f.key]}</p>)}</Modal>}
      {edit && <Modal title={edit.id ? 'Edit' : 'Add new'} onClose={() => setEdit()}><form onSubmit={submit} className="grid gap-2">{fields.map(f => <label key={f.key} className="grid text-sm">{f.label}
         {f.options ? <select className="inp" required value={edit[f.key] || ''} onChange={e => set(f.key, e.target.value)}>{f.options(db).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            : f.type === 'file' ? <input type="file" accept="image/*" onChange={e => { const file = e.target.files[0]; if (!file) return; if (file.size > 2e5) return notify('Choose an image under 200 KB', true); const r = new FileReader(); r.onload = () => set(f.key, r.result); r.readAsDataURL(file) }} />
               : <input className="inp" required type={f.type || 'text'} pattern={f.pattern} value={edit[f.key] || ''} onChange={e => set(f.key, e.target.value)} />}</label>)}<button className="btn">Save</button></form></Modal>}</>;
}
