import { message } from 'antd';

// Runs a save or delete and shows the server's message if it fails.
// Returns true when it worked, so the page knows if it should continue.
export default async function runAction(action) {
  try {
    await action();
    return true;
  } catch (error) {
    message.error(error.message);
    return false;
  }
}
