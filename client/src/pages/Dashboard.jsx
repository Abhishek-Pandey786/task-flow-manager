import { useState, useEffect, useCallback } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { TaskSkeleton } from '../components/Loader';
import './Dashboard.css';

const STAGES = [
  {
    key: 'todo',
    label: 'Todo',
    icon: '○',
    emptyText: 'No tasks yet — add one!',
  },
  {
    key: 'in-progress',
    label: 'In Progress',
    icon: '◔',
    emptyText: 'Move a task here to start working',
  },
  {
    key: 'done',
    label: 'Done',
    icon: '●',
    emptyText: 'Complete tasks to see them here',
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [toast, setToast] = useState(null);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      setError('');
      const res = await getTasks();
      setTasks(res.data.tasks);
    } catch (err) {
      setError('Failed to load tasks. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Show toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Create task
  const handleCreateTask = async (data) => {
    const res = await createTask(data);
    setTasks((prev) => [res.data.task, ...prev]);
    showToast('Task created!');
  };

  // Update task
  const handleUpdateTask = async (data) => {
    const res = await updateTask(editingTask._id, data);
    setTasks((prev) =>
      prev.map((t) => (t._id === editingTask._id ? res.data.task : t))
    );
    showToast('Task updated!');
  };

  // Delete task
  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      showToast('Task deleted');
    } catch {
      showToast('Failed to delete task', 'error');
    }
  };

  // Change stage
  const handleStageChange = async (taskId, newStage) => {
    try {
      const res = await updateTask(taskId, { stage: newStage });
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? res.data.task : t))
      );
      const stageLabel = STAGES.find((s) => s.key === newStage)?.label;
      showToast(`Moved to ${stageLabel}`);
    } catch {
      showToast('Failed to move task', 'error');
    }
  };

  // Open modal for editing
  const handleEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  // Open modal for creating
  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  // Group tasks by stage
  const tasksByStage = STAGES.reduce((acc, stage) => {
    acc[stage.key] = tasks.filter((t) => t.stage === stage.key);
    return acc;
  }, {});

  const totalTasks = tasks.length;
  const doneTasks = tasksByStage['done']?.length || 0;

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main">
        {/* Header */}
        <div className="dashboard-header animate-fade-in">
          <div className="dashboard-header-left">
            <h1 className="dashboard-greeting">
              Good {getGreeting()}, <span className="dashboard-name">{user?.name?.split(' ')[0]}</span>
            </h1>
            <p className="dashboard-stats">
              {totalTasks === 0
                ? 'No tasks yet — create your first one!'
                : `${doneTasks} of ${totalTasks} tasks completed`}
            </p>
          </div>
          <button
            className="btn btn--primary btn--create"
            onClick={handleOpenCreate}
            id="create-task-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New Task</span>
          </button>
        </div>

        {/* Progress Bar */}
        {totalTasks > 0 && (
          <div className="progress-container animate-fade-in">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(doneTasks / totalTasks) * 100}%` }}
              />
            </div>
            <span className="progress-label">
              {Math.round((doneTasks / totalTasks) * 100)}%
            </span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="dashboard-error animate-fade-in">
            <p>{error}</p>
            <button className="btn btn--secondary" onClick={fetchTasks}>
              Retry
            </button>
          </div>
        )}

        {/* Kanban Board */}
        <div className="kanban-board">
          {STAGES.map((stage) => (
            <div key={stage.key} className={`kanban-column kanban-column--${stage.key}`}>
              <div className="kanban-column-header">
                <div className="kanban-column-title">
                  <span className={`kanban-dot kanban-dot--${stage.key}`} />
                  <h2>{stage.label}</h2>
                  <span className="kanban-count">
                    {tasksByStage[stage.key]?.length || 0}
                  </span>
                </div>
              </div>

              <div className="kanban-column-body">
                {loading ? (
                  <>
                    <TaskSkeleton />
                    <TaskSkeleton />
                  </>
                ) : tasksByStage[stage.key]?.length === 0 ? (
                  <div className="kanban-empty">
                    <p>{stage.emptyText}</p>
                  </div>
                ) : (
                  tasksByStage[stage.key].map((task, i) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      index={i}
                      onEdit={handleEdit}
                      onDelete={handleDeleteTask}
                      onStageChange={handleStageChange}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        editTask={editingTask}
      />

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast--${toast.type} animate-fade-in-up`}>
          {toast.type === 'success' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export default Dashboard;
