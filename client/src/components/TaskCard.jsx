import './TaskCard.css';

const STAGE_CONFIG = {
  todo: { label: 'Todo', icon: '○', next: 'in-progress', nextLabel: 'Start' },
  'in-progress': { label: 'In Progress', icon: '◔', next: 'done', nextLabel: 'Complete', prev: 'todo', prevLabel: 'Back to Todo' },
  done: { label: 'Done', icon: '●', prev: 'in-progress', prevLabel: 'Reopen' },
};

const TaskCard = ({ task, onEdit, onDelete, onStageChange, index = 0 }) => {
  const config = STAGE_CONFIG[task.stage];

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      className={`task-card task-card--${task.stage}`}
      style={{ animationDelay: `${index * 60}ms` }}
      id={`task-${task._id}`}
    >
      <div className="task-card-header">
        <h3 className="task-card-title">{task.title}</h3>
        <div className="task-card-actions">
          <button
            className="task-action-btn"
            onClick={() => onEdit(task)}
            title="Edit task"
            id={`edit-task-${task._id}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button
            className="task-action-btn task-action-btn--delete"
            onClick={() => onDelete(task._id)}
            title="Delete task"
            id={`delete-task-${task._id}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-card-desc">{task.description}</p>
      )}

      <div className="task-card-footer">
        <span className="task-card-time">{formatDate(task.createdAt)}</span>
        <div className="task-card-stage-actions">
          {config.prev && (
            <button
              className="task-stage-btn"
              onClick={() => onStageChange(task._id, config.prev)}
              title={config.prevLabel}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
          {config.next && (
            <button
              className="task-stage-btn task-stage-btn--next"
              onClick={() => onStageChange(task._id, config.next)}
              title={config.nextLabel}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
