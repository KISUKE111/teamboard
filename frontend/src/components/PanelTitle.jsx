import { Flex } from 'antd';
import Icon from './Icon.jsx';

// The title of a white panel, with an icon in front.
export default function PanelTitle({ icon, children }) {
  return (
    <Flex align="center" gap={10}>
      <Icon name={icon} size={18} />
      {children}
    </Flex>
  );
}
