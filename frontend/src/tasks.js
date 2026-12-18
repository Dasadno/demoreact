import dayjs from 'dayjs';
export const days = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'];
export const colors = ['black', 'yellow', 'blue', 'green', 'pink'];
export const emptyDays = Object.fromEntries(days.map((day) => [day, false]));
export const blank = {
  description: '',
  color: colors[0],
  due_date: null,
  repeating_days: emptyDays,
  is_favorite: false,
  is_archived: false,
};
export const repeating = (task) =>
  Object.values(task.repeating_days).some(Boolean);
export const overdue = (task) =>
  Boolean(task.due_date) && dayjs(task.due_date).isBefore(dayjs(), 'day');
export const messages = {
  all: 'Click «ADD NEW TASK» in menu to create your first task',
  overdue: 'There are no overdue tasks now',
  today: 'There are no tasks today',
  favorites: 'There are no favorite tasks now',
  repeating: 'There are no repeating tasks now',
  archive: 'There are no archive tasks now',
};
export function groups(tasks) {
  const all = tasks.filter((t) => !t.is_archived);
  return {
    all,
    overdue: all.filter(overdue),
    today: all.filter(
      (t) => t.due_date && dayjs(t.due_date).isSame(dayjs(), 'day'),
    ),
    favorites: all.filter((t) => t.is_favorite),
    repeating: all.filter(repeating),
    archive: tasks.filter((t) => t.is_archived),
  };
}
export function order(tasks, sort) {
  if (sort === 'default') return tasks;
  return [...tasks].sort((a, b) => {
    if (!a.due_date || !b.due_date)
      return Number(!a.due_date) - Number(!b.due_date);
    return (
      (Date.parse(a.due_date) - Date.parse(b.due_date)) *
      (sort === 'date-up' ? 1 : -1)
    );
  });
}
