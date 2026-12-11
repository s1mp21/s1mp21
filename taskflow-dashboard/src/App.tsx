import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Status = 'Todo' | 'In Progress' | 'Done'
type Priority = 'Low' | 'Medium' | 'High'

type Task = {
  id: number
  title: string
  project: string
  status: Status
  priority: Priority
  due: string
}

const initialTasks: Task[] = [
  { id: 1, title: 'Create project wireframe', project: 'Website Redesign', status: 'Done', priority: 'High', due: 'Today' },
  { id: 2, title: 'Build responsive dashboard', project: 'TaskFlow', status: 'In Progress', priority: 'High', due: 'Today' },
  { id: 3, title: 'Review component library', project: 'Design System', status: 'Todo', priority: 'Medium', due: 'Tomorrow' },
  { id: 4, title: 'Prepare sprint notes', project: 'Mobile App', status: 'In Progress', priority: 'Low', due: 'Jun 18' },
  { id: 5, title: 'Improve accessibility', project: 'TaskFlow', status: 'Todo', priority: 'High', due: 'Jun 20' },
]

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('taskflow-tasks')
    return saved ? JSON.parse(saved) : initialTasks
  })
  const [filter, setFilter] = useState<'All' | Status>('All')
  const [query, setQuery] = useState('')
  const [title, setTitle] = useState('')
  const [now] = useState(() => new Date())

  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks))
  }, [tasks])

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = filter === 'All' || task.status === filter
      const matchesQuery = `${task.title} ${task.project}`.toLowerCase().includes(query.toLowerCase())
      return matchesStatus && matchesQuery
    })
  }, [tasks, filter, query])

  const completed = tasks.filter((task) => task.status === 'Done').length
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(now)
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'

  function submitTask(event: React.FormEvent) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: cleanTitle, project: 'Personal', status: 'Todo', priority: 'Medium', due: 'No date' },
    ])
    setTitle('')
  }

  function moveTask(id: number) {
    setTasks((current) => current.map((task) => {
      if (task.id !== id) return task
      const next: Record<Status, Status> = { Todo: 'In Progress', 'In Progress': 'Done', Done: 'Todo' }
      return { ...task, status: next[task.status] }
    }))
  }

  function removeTask(id: number) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <span>TaskFlow</span>
        </div>

        <nav className="navigation" aria-label="Main navigation">
          <button className="nav-item active" type="button"><span>▦</span> Overview</button>
          <button className="nav-item" type="button"><span>✓</span> My Tasks</button>
          <button className="nav-item" type="button"><span>▱</span> Projects</button>
          <button className="nav-item" type="button"><span>♙</span> Team</button>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item" type="button"><span>⚙</span> Settings</button>
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>s1mp21</strong>
              <small>Developer</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{today}</p>
            <h1>{greeting}</h1>
          </div>
          <div className="topbar-actions">
            <label className="search">
              <span>⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" />
            </label>
            <button className="icon-button" type="button" aria-label="Notifications">♢</button>
            <div className="mini-avatar">S</div>
          </div>
        </header>

        <div className="stats-grid">
          <article className="stat-card">
            <div className="stat-icon blue">✓</div>
            <div><small>Completed</small><strong>{completed}</strong></div>
          </article>
          <article className="stat-card">
            <div className="stat-icon orange">◷</div>
            <div><small>In progress</small><strong>{tasks.filter((task) => task.status === 'In Progress').length}</strong></div>
          </article>
          <article className="stat-card">
            <div className="stat-icon purple">▦</div>
            <div><small>Pending</small><strong>{tasks.filter((task) => task.status === 'Todo').length}</strong></div>
          </article>
          <article className="stat-card progress-card">
            <div>
              <small>Overall progress</small>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
          </article>
        </div>

        <section className="tasks-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">My workspace</p>
              <h2>Today’s tasks</h2>
            </div>
            <form className="add-task" onSubmit={submitTask}>
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task" aria-label="Task title" />
              <button type="submit">+ Add task</button>
            </form>
          </div>

          <div className="filters" aria-label="Task filters">
            {(['All', 'Todo', 'In Progress', 'Done'] as const).map((item) => (
              <button key={item} className={filter === item ? 'selected' : ''} type="button" onClick={() => setFilter(item)}>
                {item}
              </button>
            ))}
          </div>

          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className="task-row" key={task.id}>
                <button className={`task-check ${task.status === 'Done' ? 'checked' : ''}`} type="button" onClick={() => moveTask(task.id)} aria-label={`Change status for ${task.title}`}>
                  {task.status === 'Done' ? '✓' : ''}
                </button>
                <div className="task-main">
                  <strong className={task.status === 'Done' ? 'completed-title' : ''}>{task.title}</strong>
                  <small>{task.project}</small>
                </div>
                <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                <span className={`status ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
                <span className="due">◷ {task.due}</span>
                <button className="remove" type="button" onClick={() => removeTask(task.id)} aria-label={`Remove ${task.title}`}>×</button>
              </article>
            ))}
            {visibleTasks.length === 0 && <div className="empty-state">No tasks found.</div>}
          </div>
        </section>
      </section>
    </main>
  )
}

export default App
