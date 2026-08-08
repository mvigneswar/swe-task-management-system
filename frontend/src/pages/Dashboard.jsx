import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Dashboard.css';

const Dashboard = () => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newBoard, setNewBoard] = useState({ title: '', description: '' });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const BOARD_COLORS = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
    '#10b981', '#06b6d4', '#f97316', '#14b8a6',
  ];
  const [selectedColor, setSelectedColor] = useState(BOARD_COLORS[0]);

  const fetchBoards = async () => {
    try {
      const { data } = await api.get('/boards');
      setBoards(data);
    } catch {
      setError('Failed to load boards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBoards(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newBoard.title.trim()) return;
    setCreating(true);
    try {
      const { data } = await api.post('/boards', {
        ...newBoard,
        color: selectedColor,
      });
      setBoards((prev) => [data, ...prev]);
      setShowModal(false);
      setNewBoard({ title: '', description: '' });
      setSelectedColor(BOARD_COLORS[0]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create board');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (boardId, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this board? All tasks will be lost.')) return;
    try {
      await api.delete(`/boards/${boardId}`);
      setBoards((prev) => prev.filter((b) => b._id !== boardId));
    } catch {
      setError('Failed to delete board');
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">My Workspace</h1>
            <p className="dashboard-subtitle">
              {boards.length} board{boards.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            id="create-board-btn"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            + New Board
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="boards-loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="board-skeleton animate-pulse" />
            ))}
          </div>
        ) : boards.length === 0 ? (
          <div className="boards-empty">
            <div className="empty-icon">📋</div>
            <h3>No boards yet</h3>
            <p>Create your first board to get started</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Create a Board
            </button>
          </div>
        ) : (
          <div className="boards-grid">
            {boards.map((board) => (
              <div
                key={board._id}
                className="board-card"
                onClick={() => navigate(`/board/${board._id}`)}
                style={{ '--board-color': board.color || '#6366f1' }}
              >
                <div className="board-card-accent" />
                <div className="board-card-body">
                  <h3 className="board-name">{board.title}</h3>
                  {board.description && (
                    <p className="board-desc">{board.description}</p>
                  )}
                  <div className="board-meta">
                    <span className="board-owner">
                      {board.owner?.name}
                    </span>
                    <span className="board-members">
                      {board.members?.length + 1} member{board.members?.length !== 0 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <button
                  className="board-delete-btn"
                  onClick={(e) => handleDelete(board._id, e)}
                  title="Delete board"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Create New Board</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Board name *</label>
                <input
                  id="board-title-input"
                  className="form-input"
                  placeholder="e.g. Sprint 1, Marketing Plan..."
                  value={newBoard.title}
                  onChange={(e) => setNewBoard((p) => ({ ...p, title: e.target.value }))}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea
                  className="form-input"
                  placeholder="What is this board for?"
                  rows={2}
                  value={newBoard.description}
                  onChange={(e) => setNewBoard((p) => ({ ...p, description: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Board color</label>
                <div className="color-picker">
                  {BOARD_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`color-swatch ${selectedColor === color ? 'selected' : ''}`}
                      style={{ background: color }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  id="create-board-submit"
                  type="submit"
                  className="btn btn-primary"
                  disabled={creating}
                >
                  {creating ? <span className="spinner" /> : 'Create Board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
