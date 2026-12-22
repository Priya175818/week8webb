import React from "react";
import { useEffect, useMemo, useState } from "react";
import { CheckSquare, LogOut, Plus, Search, ListTodo, CircleCheck, Clock3 } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadTasks = async () => {
    try { const r = await api.get("/tasks"); setTasks(r.data.data); }
    catch (e) { setNotice(e.response?.data?.message || "Could not load tasks. Check your connection."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadTasks(); }, []);
  const addTask = async e => {
    e.preventDefault(); if (!title.trim()) return;
    setSaving(true); setNotice("");
    try {
      const r = await api.post("/tasks", { title: title.trim(), description: description.trim(), dueDate: dueDate || null });
      setTasks(prev => [r.data.data, ...prev]); setTitle(""); setDescription(""); setDueDate(""); setNotice("Task added successfully.");
    } catch (e) { setNotice(e.response?.data?.message || "Unable to add task."); }
    finally { setSaving(false); }
  };
  const updateTask = async (id, changes) => {
    try { const r = await api.patch(`/tasks/${id}`, changes); setTasks(prev => prev.map(t => t._id === id ? r.data.data : t)); setNotice("Task updated."); }
    catch (e) { setNotice(e.response?.data?.message || "Unable to update task."); throw e; }
  };
  const deleteTask = async id => {
    try { await api.delete(`/tasks/${id}`); setTasks(prev => prev.filter(t => t._id !== id)); setNotice("Task deleted."); }
    catch (e) { setNotice(e.response?.data?.message || "Unable to delete task."); throw e; }
  };
  const visible = useMemo(() => tasks.filter(t => (filter === "all" || (filter === "done" ? t.isCompleted : !t.isCompleted)) && `${t.title} ${t.description}`.toLowerCase().includes(search.toLowerCase())), [tasks, filter, search]);
  const completed = tasks.filter(t => t.isCompleted).length;
  const signOut = async () => { await logout(); };
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-icon"><CheckSquare size={21}/></span> TaskFlow</div><div className="top-user"><span className="avatar">{user?.name?.[0]?.toUpperCase()}</span><span className="user-name">{user?.name}</span><button className="icon-button" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={18}/></button></div></header>
    <main className="dashboard">
      <div className="welcome-row"><div><p className="eyebrow">WORKSPACE</p><h1>Good to see you, {user?.name?.split(" ")[0]}.</h1><p className="muted">A clear plan makes room for great work.</p></div><div className="today-pill"><Clock3 size={16}/>{new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</div></div>
      {notice && <div className={`notice ${notice.toLowerCase().includes("unable") || notice.toLowerCase().includes("could not") ? "error" : "success"}`} role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}
      <section className="stats"><div className="stat-card"><span className="stat-icon purple"><ListTodo size={19}/></span><div><strong>{tasks.length}</strong><span>Total tasks</span></div></div><div className="stat-card"><span className="stat-icon green"><CircleCheck size={19}/></span><div><strong>{completed}</strong><span>Completed</span></div></div><div className="stat-card"><span className="stat-icon orange"><Clock3 size={19}/></span><div><strong>{tasks.length - completed}</strong><span>In progress</span></div></div></section>
      <section className="content-grid">
        <div className="task-section"><div className="section-heading"><div><h2>Your tasks</h2><p className="muted">Keep your priorities moving forward.</p></div><div className="search-box"><Search size={16}/><input aria-label="Search tasks" placeholder="Search tasks" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
          <div className="filter-tabs"><button className={filter==="all"?"active":""} onClick={()=>setFilter("all")}>All <span>{tasks.length}</span></button><button className={filter==="active"?"active":""} onClick={()=>setFilter("active")}>In progress</button><button className={filter==="done"?"active":""} onClick={()=>setFilter("done")}>Completed</button></div>
          {loading ? <div className="task-grid">{[1,2,3].map(n=><div className="skeleton" key={n}><i/><i/><i/></div>)}</div> : visible.length ? <div className="task-grid">{visible.map(task=><TaskCard key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask}/>)}</div> : <div className="empty"><span><ListTodo size={26}/></span><h3>{search ? "No matching tasks" : "Nothing on your list yet"}</h3><p>{search ? "Try another search term." : "Add your first task using the form."}</p></div>}
        </div>
        <aside className="add-panel"><div className="panel-icon"><Plus size={20}/></div><h2>Add a task</h2><p className="muted">Capture what needs to get done.</p><form onSubmit={addTask} className="task-form"><label>Task title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Finish project report" maxLength="120" required/></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add a few details…" rows="4" maxLength="1000"/></label><label>Due date<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label><button className="primary full" disabled={saving || !title.trim()}>{saving ? "Adding…" : <><Plus size={17}/> Add task</>}</button></form></aside>
      </section>
      <footer className="footer">TaskFlow <span>·</span> Make progress, every day.</footer>
    </main>
  </div>;
}
