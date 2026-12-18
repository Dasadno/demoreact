const url =
  (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1').replace(
    /\/$/,
    '',
  ) + '/tasks';

async function request(path = '', method = 'GET', data, signal) {
  const response = await fetch(url + path, {
    method,
    signal,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.status === 204 ? null : response.json();
}

export const api = {
  async list(signal) {
    const tasks = [];
    const limit = 100;
    while (true) {
      const page = await request(
        '?limit=' + limit + '&offset=' + tasks.length,
        'GET',
        undefined,
        signal,
      );
      tasks.push(...page);
      if (page.length < limit) return tasks;
    }
  },
  create: (data) => request('', 'POST', data),
  update: (id, data) => request('/' + id, 'PATCH', data),
  remove: (id) => request('/' + id, 'DELETE'),
};
