import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, to }) => {
  const navigate = useNavigate();

  return (
    <div
      className={`stat-card ${color}`}
      onClick={() => to && navigate(to)}
      style={{ cursor: to ? 'pointer' : 'default' }}
    >
      <div className="stat-icon">
        <Icon size={28} />
      </div>
      <div className="stat-info">
        <span className="stat-value">{value}</span>
        <span className="stat-title">{title}</span>
      </div>
    </div>
  );
};

export default StatCard;