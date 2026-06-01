import './Loader.css';

const Loader = ({ fullScreen = false, text = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        <div className="loader-spinner" />
        <p className="loader-text">{text}</p>
      </div>
    );
  }

  return (
    <div className="loader-inline">
      <div className="loader-spinner loader-spinner--sm" />
    </div>
  );
};

// Skeleton loader for task cards
export const TaskSkeleton = () => (
  <div className="skeleton-card">
    <div className="skeleton-line skeleton-line--title" />
    <div className="skeleton-line skeleton-line--desc" />
    <div className="skeleton-line skeleton-line--desc skeleton-line--short" />
    <div className="skeleton-footer">
      <div className="skeleton-badge" />
    </div>
  </div>
);

export default Loader;
