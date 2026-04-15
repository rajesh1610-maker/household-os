'use client'

import React, { useState } from 'react'
import {
  CheckSquare, Plus, CheckCircle2, Circle, AlertTriangle,
  Calendar, User, Trash2, Filter
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatDate, isOverdue, getDaysUntil } from '@/lib/utils'
import toast from 'react-hot-toast'

type TaskStatus = 'todo' | 'in_progress' | 'done'
type Priority = 'low' | 'medium' | 'high' | 'urgent'

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

const MOCK_TASKS = [
  { id: 1, title: 'Fix leaky bathroom faucet', description: 'Master bath sink — dripping about once per second', status: 'todo' as TaskStatus, priority: 'high' as Priority, due_date: '2026-04-16', assigned_to: 'Ciarán', tags: ['plumbing'] },
  { id: 2, title: 'Schedule HVAC annual tune-up', description: 'Call Carrier service center to schedule fall tune-up', status: 'todo' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-04-18', assigned_to: 'Aoife', tags: ['hvac'] },
  { id: 3, title: 'Replace smoke detector batteries', description: 'All 8 detectors need fresh AAA batteries', status: 'in_progress' as TaskStatus, priority: 'urgent' as Priority, due_date: '2026-04-15', assigned_to: 'Ciarán', tags: ['safety'] },
  { id: 4, title: 'Touch up paint in hallway', description: 'Small scuffs near front door and staircase', status: 'todo' as TaskStatus, priority: 'low' as Priority, due_date: '2026-05-01', assigned_to: 'Aoife', tags: ['painting'] },
  { id: 5, title: 'Clean out garage', description: 'Organize tools, donate unused items, sweep floor', status: 'todo' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-04-26', assigned_to: 'Ciarán', tags: ['garage'] },
  { id: 6, title: 'Renew car registration', description: 'Honda Accord — renewal due end of April', status: 'in_progress' as TaskStatus, priority: 'high' as Priority, due_date: '2026-04-30', assigned_to: 'Aoife', tags: ['automotive'] },
  { id: 7, title: 'Order HVAC filter', description: '16x25x1 MERV 11 — check stock on Amazon', status: 'done' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-04-10', assigned_to: 'Ciarán', tags: ['hvac'] },
  { id: 8, title: 'Patch small hole in drywall', description: 'Bedroom wall near window — anchors pulled out', status: 'todo' as TaskStatus, priority: 'low' as Priority, due_date: '2026-05-10', assigned_to: 'Ciarán', tags: ['repairs'] },
  { id: 9, title: 'Deep clean kitchen appliances', description: 'Oven, microwave, dishwasher filter', status: 'done' as TaskStatus, priority: 'low' as Priority, due_date: '2026-04-08', assigned_to: 'Aoife', tags: ['cleaning'] },
  { id: 10, title: 'Check and refill fire extinguishers', description: 'Kitchen and garage extinguishers — 5-year check', status: 'todo' as TaskStatus, priority: 'high' as Priority, due_date: '2026-04-20', assigned_to: 'Ciarán', tags: ['safety'] },
  { id: 11, title: 'Plant spring garden', description: 'Tomatoes, peppers, basil in raised beds', status: 'todo' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-04-28', assigned_to: 'Aoife', tags: ['garden'] },
  { id: 12, title: 'Replace porch light fixture', description: 'Old fixture is corroded, new one purchased', status: 'in_progress' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-04-19', assigned_to: 'Ciarán', tags: ['electrical'] },
  { id: 13, title: 'Winterize irrigation system', description: 'Blow out sprinkler lines before first frost', status: 'done' as TaskStatus, priority: 'high' as Priority, due_date: '2025-11-01', assigned_to: 'Ciarán', tags: ['irrigation'] },
  { id: 14, title: 'Re-caulk master shower', description: 'Caulk is cracking around shower base', status: 'todo' as TaskStatus, priority: 'medium' as Priority, due_date: '2026-05-05', assigned_to: 'Ciarán', tags: ['plumbing'] },
  { id: 15, title: 'Organize medicine cabinet', description: 'Discard expired medications, restock first aid kit', status: 'todo' as TaskStatus, priority: 'low' as Priority, due_date: '2026-04-25', assigned_to: 'Aoife', tags: ['health'] },
]

const priorityConfig: Record<Priority, { color: string; dot: string }> = {
  low: { color: 'text-stone-500', dot: 'bg-stone-300' },
  medium: { color: 'text-blue-600', dot: 'bg-blue-400' },
  high: { color: 'text-orange-600', dot: 'bg-orange-400' },
  urgent: { color: 'text-red-600', dot: 'bg-red-500' },
}

type FilterType = 'all' | 'mine' | 'overdue' | 'this_week'

export default function TasksPage() {
  const [tasks, setTasks] = useState(MOCK_TASKS)
  const [filter, setFilter] = useState<FilterType>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', due_date: '', assigned_to: '' })

  const todoTasks = tasks.filter((t) => t.status === 'todo')
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress')
  const doneTasks = tasks.filter((t) => t.status === 'done')

  const applyFilter = (t: typeof MOCK_TASKS[0]) => {
    if (filter === 'mine') return t.assigned_to === 'Ciarán'
    if (filter === 'overdue') return isOverdue(t.due_date) && t.status !== 'done'
    if (filter === 'this_week') {
      const d = getDaysUntil(t.due_date)
      return d !== null && d >= 0 && d <= 7
    }
    return true
  }

  const toggleDone = (id: number) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } as typeof t : t
      )
    )
    const task = tasks.find((t) => t.id === id)
    if (task?.status !== 'done') toast.success(`"${task?.title}" completed!`)
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Task "${form.title}" created`)
    setAddOpen(false)
  }

  const TaskItem = ({ task, index }: { task: typeof MOCK_TASKS[0]; index: number }) => {
    const overdue = isOverdue(task.due_date) && task.status !== 'done'
    const pc = priorityConfig[task.priority]

    return (
      <div
        className={cn(
          'stagger-item flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer group',
          task.status === 'done'
            ? 'border-stone-100 bg-stone-50/50 opacity-60'
            : 'border-stone-100 bg-white hover:border-stone-200 hover:shadow-card shadow-sm'
        )}
        style={{ animationDelay: `${index * 25}ms` }}
      >
        <button
          onClick={() => toggleDone(task.id)}
          className="mt-0.5 shrink-0 text-stone-300 hover:text-forest-600 transition-colors"
        >
          {task.status === 'done'
            ? <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            : <Circle className="h-5 w-5" />
          }
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className={cn('text-sm font-medium', task.status === 'done' ? 'line-through text-stone-400' : 'text-stone-900')}>
              {task.title}
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className={cn('w-2 h-2 rounded-full shrink-0', pc.dot)} />
              <span className={cn('text-[10px] font-semibold uppercase tracking-wide', pc.color)}>{task.priority}</span>
            </div>
          </div>
          {task.description && (
            <p className="text-xs text-stone-400 mt-0.5 line-clamp-1">{task.description}</p>
          )}
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {task.due_date && (
              <span className={cn('flex items-center gap-1 text-xs', overdue ? 'text-red-500 font-medium' : 'text-stone-400')}>
                {overdue && <AlertTriangle className="h-3 w-3" />}
                <Calendar className="h-3 w-3" />
                {overdue ? 'Overdue · ' : ''}{formatDate(task.due_date)}
              </span>
            )}
            {task.assigned_to && (
              <span className="flex items-center gap-1 text-xs text-stone-400">
                <User className="h-3 w-3" />
                {task.assigned_to}
              </span>
            )}
            {task.tags.map((tag) => (
              <span key={tag} className="text-[10px] bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded-md">
                #{tag}
              </span>
            ))}
          </div>
        </div>
        <button
          onClick={() => toast.error('Delete coming soon')}
          className="p-1.5 rounded-lg text-stone-300 hover:text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Tasks</h2>
          <p className="text-sm text-stone-400 mt-0.5">{todoTasks.length} open · {inProgressTasks.length} in progress · {doneTasks.length} done</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Task
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2">
        {([
          { key: 'all', label: 'All Tasks' },
          { key: 'mine', label: 'Assigned to Me' },
          { key: 'overdue', label: 'Overdue' },
          { key: 'this_week', label: 'This Week' },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors',
              filter === f.key
                ? 'bg-forest-600 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* In Progress */}
      {inProgressTasks.filter(applyFilter).length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <h3 className="text-sm font-semibold text-blue-600">In Progress ({inProgressTasks.filter(applyFilter).length})</h3>
          </div>
          <div className="space-y-2">
            {inProgressTasks.filter(applyFilter).map((task, i) => <TaskItem key={task.id} task={task} index={i} />)}
          </div>
        </div>
      )}

      {/* To Do */}
      {todoTasks.filter(applyFilter).length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-stone-400" />
            <h3 className="text-sm font-semibold text-stone-600">To Do ({todoTasks.filter(applyFilter).length})</h3>
          </div>
          <div className="space-y-2">
            {todoTasks.filter(applyFilter).map((task, i) => <TaskItem key={task.id} task={task} index={i} />)}
          </div>
        </div>
      )}

      {/* Done */}
      {doneTasks.filter(applyFilter).length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <h3 className="text-sm font-semibold text-emerald-600">Completed ({doneTasks.filter(applyFilter).length})</h3>
          </div>
          <div className="space-y-2">
            {doneTasks.filter(applyFilter).map((task, i) => <TaskItem key={task.id} task={task} index={i} />)}
          </div>
        </div>
      )}

      {tasks.filter(applyFilter).length === 0 && (
        <EmptyState preset="tasks" actionLabel="Add Task" onAction={() => setAddOpen(true)} />
      )}

      {/* Add Task Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Create Task</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Task Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Fix leaky faucet" required />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional details..." />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Priority" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} options={PRIORITY_OPTIONS} />
            <Input label="Due Date" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <Input label="Assign To" value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="e.g. Ciarán" />
        </form>
      </Modal>
    </div>
  )
}
