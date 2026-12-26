import { Flex } from 'antd';
import { ACCENT, INK } from '../theme.js';
import Icon from './Icon.jsx';

export default function Logo() {
  return (
    <Flex align="center" gap={12} style={{ fontSize: 21, fontWeight: 700 }}>
      <Flex
        align="center"
        justify="center"
        style={{ width: 36, height: 36, borderRadius: 11, background: ACCENT, color: INK }}
      >
        <Icon name="board" size={20} />
      </Flex>
      TeamBoard
    </Flex>
  );
}
