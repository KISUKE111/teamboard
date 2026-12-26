// Unit tests: small rules only, no server and no database needed.
const {
  calculateProgress,
  countByStatus,
  countWorkload,
  getLatestPercent,
  isOverdue,
  needsUpdate,
} = require('../src/services/taskRules');
const { readPassword, readDate, readLabels, readLimit, readPercent } = require('../src/services/validation');
const {
  canManageProject,
  canDeleteTask,
  canEditComment,
  canDeleteComment,
} = require('../src/services/permissions');

const admin = { id: 1, role: 'admin' };
const owner = { id: 2, role: 'user' };
const member = { id: 3, role: 'user' };
const project = { id: 10, ownerId: owner.id };

describe('progress', () => {
  test('a project with 0 tasks has progress 0', () => {
    expect(calculateProgress([])).toBe(0);
  });

  test('3 of 4 tasks done is 75', () => {
    const tasks = [{ status: 'done' }, { status: 'done' }, { status: 'done' }, { status: 'todo' }];
    expect(calculateProgress(tasks)).toBe(75);
  });
});

describe('daily task progress', () => {
  test('a task without entries is at 0', () => {
    expect(getLatestPercent([])).toBe(0);
  });

  test('the newest day counts, not the highest percent', () => {
    const entries = [
      { progressDate: '2026-01-09', percent: 80 },
      { progressDate: '2026-01-10', percent: 60 },
    ];
    expect(getLatestPercent(entries)).toBe(60);
  });

  test('only whole numbers from 0 to 100 are accepted', () => {
    expect(readPercent(100)).toBe(100);
    expect(() => readPercent(101)).toThrow('0 to 100');
    expect(() => readPercent('50')).toThrow('0 to 100');
  });
});

describe('not updated today', () => {
  const today = '2026-01-10';
  const oldEntry = { progressDate: '2026-01-09', percent: 40 };
  const todayEntry = { progressDate: today, percent: 50 };

  test('an unfinished task without progress today needs an update', () => {
    expect(needsUpdate({ status: 'todo' }, [oldEntry], today)).toBe(true);
    expect(needsUpdate({ status: 'todo' }, [oldEntry, todayEntry], today)).toBe(false);
  });

  test('a done task never needs an update', () => {
    expect(needsUpdate({ status: 'done' }, [], today)).toBe(false);
  });
});

describe('chart and workload', () => {
  const tasks = [
    { status: 'todo', assigneeId: 3, dueDate: '2026-01-09' },
    { status: 'in_progress', assigneeId: 3, dueDate: '2026-01-20' },
    { status: 'done', assigneeId: 3, dueDate: '2026-01-01' },
    { status: 'todo', assigneeId: 2, dueDate: '2026-01-01' },
  ];

  test('counts the tasks of each status', () => {
    expect(countByStatus(tasks)).toEqual({ todo: 2, in_progress: 1, done: 1 });
  });

  test('counts only the open and overdue tasks of one member', () => {
    expect(countWorkload(3, tasks, '2026-01-10')).toEqual({ open: 2, overdue: 1 });
  });
});

describe('overdue', () => {
  const today = '2026-01-10';

  test('an unfinished task past its due date is overdue', () => {
    expect(isOverdue({ status: 'todo', dueDate: '2026-01-09' }, today)).toBe(true);
  });

  test('a done task past its due date is not overdue', () => {
    expect(isOverdue({ status: 'done', dueDate: '2026-01-09' }, today)).toBe(false);
  });

  test('a task due today is not overdue yet', () => {
    expect(isOverdue({ status: 'todo', dueDate: '2026-01-10' }, today)).toBe(false);
  });
});

describe('input checks', () => {
  test('a password with 7 characters is rejected', () => {
    expect(() => readPassword('1234567')).toThrow('at least 8 characters');
  });

  test('a password with 8 characters is accepted', () => {
    expect(readPassword('12345678')).toBe('12345678');
  });

  test('labels are saved in small letters and only once', () => {
    expect(readLabels(['Bug', ' bug ', 'Design'])).toEqual(['bug', 'design']);
  });

  test('a list returns 20 rows if no limit was sent', () => {
    expect(readLimit(undefined)).toBe(20);
    expect(() => readLimit('0')).toThrow('from 1 to 1000');
  });

  test('a date that does not exist is rejected', () => {
    expect(() => readDate('2026-02-30', 'Deadline')).toThrow('real date');
  });
});

describe('permissions', () => {
  test('owner and admin can edit a project, a member cannot', () => {
    expect(canManageProject(owner, project)).toBe(true);
    expect(canManageProject(admin, project)).toBe(true);
    expect(canManageProject(member, project)).toBe(false);
  });

  test('a member can delete only the tasks they created', () => {
    expect(canDeleteTask(member, { createdBy: member.id }, project)).toBe(true);
    expect(canDeleteTask(member, { createdBy: owner.id }, project)).toBe(false);
  });

  test('the owner can delete a comment of a member but not edit it', () => {
    const comment = { userId: member.id };
    expect(canDeleteComment(owner, comment, project)).toBe(true);
    expect(canEditComment(owner, comment)).toBe(false);
  });
});
