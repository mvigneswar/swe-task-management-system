import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import api from '../services/api';
import socket from '../services/socket';
import Navbar from '../components/Navbar';
import TaskColumn from '../components/TaskColumn';
import TaskCard from '../components/TaskCard';
import './KanbanBoard.css';

const STATUSES = ['Todo', 'In Progress', 'Done'];

const KanbanBoard = () => {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'Todo', priority: 'Medium' });
  const [creating, setCreating] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Fetch board info and tasks
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [boardRes, tasksRes] = await Promise.all([
          api.get(`/boards`),
          api.get(`/tasks/${boardId}`),
        ]);
        const found = boardRes.data.find((b) => b._id === boardId);
        setBoard(found);
        setTasks(tasksRes.data);
      } catch {
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [boardId, navigate]);

  // Socket.io — join board room and listen for real-time updates
  useEffect(() => {
    socket.emit('joinBoard', boardId);

    socket.on('taskCreated', (task) => {
      setTasks((prev) => [...prev, task]);
    });
    socket.on('taskUpdated', (task) => {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    });
    socket.on('taskDeleted', (taskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    });

    return () => {
      socket.emit('leaveBoard', boardId);
      socket.off('taskCreated');
      socket.off('taskUpdated');
      socket.off('taskDeleted');
    };
  }, [boardId]);

  // Group tasks by status for column rendering
  const getColumnTasks = (status) => {
    return tasks
      .filter((t) => t.status === status && (filter === 'All' || t.priority === filter))
      .sort((a, b) => a.order - b.order);
  };

  // Drag and drop handler
  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId;
    const taskId = draggableId;

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) =>
        t._id === taskId ? { ...t, status: newStatus, order: destination.index } : t
      )
    );

    try {
      const { data: updated } = await api.put(`/tasks/${taskId}`, {
        status: newStatus,
        order: destination.index,
      });
      // Emit to other users in the room
      socket.emit('taskUpdated', { boardId, task: updated });
    } catch {
      // Revert on failure by refetching
      const { data } = await api.get(`/tasks/${boardId}`);
      setTasks(data);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post('/tasks', { ...newTask, boardId });
      setTasks((prev) => [...prev, data]);
      socket.emit('taskCreated', { boardId, task: data });
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', status: 'Todo', priority: 'Medium' });
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      socket.emit('taskDeleted', { boardId, taskId });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, updates);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? data : t)));
      socket.emit('taskUpdated', { boardId, task: data });
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="board-layout">
        <Navbar />
        <div className="board-loading">
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="board-layout">
      <Navbar />

      <div className="board-topbar">
        <div className="board-info">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Back</button>
          <div className="board-dot" style={{ background: board?.color || '#6366f1' }} />
          <h1 className="board-page-title">{board?.title || 'Board'}</h1>
        </div>

        <div className="board-controls">
          {/* Priority filter */}
          <div className="filter-tabs">
            {['All', 'High', 'Medium', 'Low'].map((p) => (
              <button
                key={p}
                className={`filter-tab ${filter === p ? 'active' : ''}`}
                onClick={() => setFilter(p)}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            id="add-task-btn"
            className="btn btn-primary btn-sm"
            onClick={() => setShowTaskModal(true)}
          >
            + Add Task
          </button>
        </div>
      </div>

      {/* Kanban Columns */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-container">
          {STATUSES.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={getColumnTasks(status)}
              onDeleteTask={handleDeleteTask}
              onEditTask={setEditingTask}
            />
          ))}
        </div>
      </DragDropContext>

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Add New Task</h2>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Task title *</label>
                <input
                  id="task-title-input"
                  className="form-input"
                  placeholder="What needs to be done?"
                  value={newTask.title}
                  onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  placeholder="Add more details..."
                  rows={3}
                  value={newTask.description}
                  onChange={(e) => setNewTask((p) => ({ ...p, description: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={newTask.status}
                    onChange={(e) => setNewTask((p) => ({ ...p, status: e.target.value }))}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="form-input"
                    value={newTask.priority}
                    onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button id="create-task-submit" type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? <span className="spinner" /> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskCard
          task={editingTask}
          mode="edit"
          onSave={(updates) => handleUpdateTask(editingTask._id, updates)}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
