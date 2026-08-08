import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import './TaskColumn.css';

const COLUMN_CONFIG = {
  'Todo':        { icon: '📋', color: '#94a3b8' },
  'In Progress': { icon: '⚡', color: '#f59e0b' },
  'Done':        { icon: '✅', color: '#10b981' },
};

const TaskColumn = ({ status, tasks, onDeleteTask, onEditTask }) => {
  const config = COLUMN_CONFIG[status] || { icon: '📋', color: '#94a3b8' };

  return (
    <div className="task-column">
      <div className="column-header">
        <div className="column-title-wrap">
          <span className="column-icon">{config.icon}</span>
          <h2 className="column-title">{status}</h2>
          <span className="column-count" style={{ background: `${config.color}22`, color: config.color }}>
            {tasks.length}
          </span>
        </div>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`column-body ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="column-empty">
                Drop tasks here
              </div>
            )}
            {tasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                mode="view"
                onDelete={onDeleteTask}
                onEdit={onEditTask}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default TaskColumn;
