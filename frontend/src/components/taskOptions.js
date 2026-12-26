// The texts and colors we show for the values stored in the database.
export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

// Each status has one color, used in the chart and on the board.
export const STATUS_COLORS = { todo: '#8b92a8', in_progress: '#4c7ef3', done: '#2f9e73' };

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const PRIORITY_COLORS = { low: 'default', medium: 'blue', high: 'orange' };

export const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Sort by due date' },
  { value: 'priority', label: 'Sort by priority' },
  { value: 'assignee', label: 'Sort by assignee' },
];

export const PAGE_SIZE = 20; // the same number as in the backend
