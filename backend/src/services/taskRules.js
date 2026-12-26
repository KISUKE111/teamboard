// Today in the server's time zone, as 'YYYY-MM-DD'.
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Percent of tasks that are done. A project without tasks has progress 0.
function calculateProgress(tasks) {
  if (tasks.length === 0) {
    return 0;
  }
  const doneTasks = tasks.filter((task) => task.status === 'done');
  return Math.round((doneTasks.length / tasks.length) * 100);
}

// 'YYYY-MM-DD' texts sort like dates, so we can compare them with <.
function isOverdue(task, today = getToday()) {
  return task.status !== 'done' && task.dueDate < today;
}

// The percent of the newest day. A task without entries is at 0.
function getLatestPercent(entries) {
  let latest = { progressDate: '', percent: 0 };
  for (const entry of entries) {
    if (entry.progressDate > latest.progressDate) {
      latest = entry;
    }
  }
  return latest.percent;
}

// An unfinished task needs an update when nobody saved its progress today.
function needsUpdate(task, entries, today = getToday()) {
  return task.status !== 'done' && !entries.some((entry) => entry.progressDate === today);
}

// How many tasks have each status, for the chart.
function countByStatus(tasks) {
  const counts = { todo: 0, in_progress: 0, done: 0 };
  for (const task of tasks) {
    counts[task.status] += 1;
  }
  return counts;
}

// How many open and overdue tasks one member has.
function countWorkload(memberId, tasks, today = getToday()) {
  const openTasks = tasks.filter((task) => task.assigneeId === memberId && task.status !== 'done');
  const overdueTasks = openTasks.filter((task) => isOverdue(task, today));
  return { open: openTasks.length, overdue: overdueTasks.length };
}

module.exports = {
  getToday,
  calculateProgress,
  isOverdue,
  getLatestPercent,
  needsUpdate,
  countByStatus,
  countWorkload,
};
