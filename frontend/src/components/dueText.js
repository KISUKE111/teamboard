// 'YYYY-MM-DD' of a day in the user's time zone. 0 is today, 1 is tomorrow.
function getDay(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// "Today" and "Tomorrow" are easier to read than a date.
export default function getDueText(dueDate) {
  if (dueDate === getDay(0)) {
    return 'Today';
  }
  if (dueDate === getDay(1)) {
    return 'Tomorrow';
  }
  return dueDate;
}
