import React from "react";
import { useState } from "react";
import { Check, Pencil, Trash2, X, CalendarDays } from "lucide-react";

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [busy, setBusy] = useState(false);
  const save = async e => {
    e.preventDefault(); if (!title.trim()) return;
    setBusy(true);
    try { await onUpdate(task._id, { title: title.trim(), description }); setEditing(false); }
    finally { setBusy(false); }
  };
  const toggle = async () => { setBusy(true); try { await onUpdate(task._id, { isCompleted: !task.isCompleted }); } finally { setBusy(false); } };
  const remove = async () => { if (!window.confirm("Delete this task permanently?")) return; setBusy(true); try { await onDelete(task._id); } finally { setBusy(false); } };
  return <article className={`task-card ${task.isCompleted ? "completed" : ""}`}>
    {editing ? <form onSubmit={save} className="edit-form">
      <input aria-label="Task title" value={title} onChange={e => setTitle(e.target.value)} maxLength="120" required />
      <textarea aria-label="Task description" value={description} onChange={e => setDescription(e.target.value)} maxLength="1000" />
      <div className="card-actions"><button className="small primary" disabled={busy}>Save</button><button type="button" className="small ghost" onClick={() => setEditing(false)}><X size={15}/> Cancel</button></div>
    </form> : <>
      <div className="task-top"><button className={`check ${task.isCompleted ? "checked" : ""}`} onClick={toggle} aria-label={task.isCompleted ? "Mark incomplete" : "Mark complete"} disabled={busy}>{task.isCompleted && <Check size={15}/>}</button><span className="task-status">{task.isCompleted ? "Completed" : "In progress"}</span></div>
      <h3>{task.title}</h3><p className="task-description">{task.description || "No description added."}</p>
      {task.dueDate && <div className="due-date"><CalendarDays size={14}/>{new Date(task.dueDate).toLocaleDateString()}</div>}
      <div className="card-actions"><button className="small ghost" onClick={() => setEditing(true)} disabled={busy}><Pencil size={14}/> Edit</button><button className="small danger-ghost" onClick={remove} disabled={busy}><Trash2 size={14}/> Delete</button></div>
    </>}
  </article>;
}
