import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

// Goes one level up, for example from a task to its project.
export default function BackLink({ to, children }) {
  return (
    <Link to={to} className="back-link">
      <Icon name="back" />
      {children}
    </Link>
  );
}
