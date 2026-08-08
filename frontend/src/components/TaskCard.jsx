import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import './TaskCard.css';

const PRIORITY_CLASS = {
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};

// ---- View Mode (draggable card on board) ----
const CardView = ({ task, index, onDelete, onEdit }) => (
  <Draggable draggableId={task._id} index={index}>
    {(provided, snapshot) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
      >
        <div className="task-card-header">
          <span className={`badge ${PRIORITY_CLASS[task.priority]}`}>
            {task.priority}
          </span>
          <div className="task-actions">
            <button
              className="task-action-btn"
              onClick={() => onEdit(task)}
              title="Edit task"
            >✏️</button>
            <button
              className="task-action-btn danger"
              onClick={() => onDelete(task._id)}
              title="Delete task"
            >🗑️</button>
          </div>
        </div>

        <h3 className="task-title">{task.title}</h3>

        {task.description && (
          <p className="task-desc">{task.description}</p>
        )}

        <div className="task-footer">
          {task.assignedTo ? (
            <div className="task-assignee">
              <div className="assignee-avatar">
                {task.assignedTo.name?.charAt(0).toUpperCase()}
              </div>
              <span className="assignee-name">{task.assignedTo.name}</span>
            </div>
          ) : (
            <span className="task-unassigned">Unassigned</span>
          )}
          <span className="task-date">
            {new Date(task.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
        </div>
      </div>
    )}
  </Draggable>
);

// ---- Edit Mode (modal overlay) ----
const CardEdit = ({ task, onSave, onClose }) => {
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Edit Task</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Task title *</label>
            <input
              className="form-input"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-input"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                {['Todo', 'In Progress', 'Done'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-input"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---- Main Export ----
const TaskCard = ({ task, index, mode, onDelete, onEdit, onSave, onClose }) => {
  if (mode === 'edit') {
    return <CardEdit task={task} onSave={onSave} onClose={onClose} />;
  }
  return <CardView task={task} index={index} onDelete={onDelete} onEdit={onEdit} />;
};

export default TaskCard;
