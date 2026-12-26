import { theme } from 'antd';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

// The title of a project or task that opens its page.
export default function TitleLink({ to, size = 15, children }) {
  const { token } = theme.useToken();

  return (
    <Link to={to} className="title-link" style={{ fontSize: size, color: token.colorText }}>
      {children}
      <span className="title-link-arrow">
        <Icon name="next" />
      </span>
    </Link>
  );
}
