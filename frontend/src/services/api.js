const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  // 204 No Content has no body to parse.
  if (res.status === 204) return null;

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data && data.error ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  getBoard: (boardId) => request(`/boards/${boardId}`),

  createTask: (task) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(task) }),

  updateTask: (id, updates) =>
    request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),

  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),

  moveTask: (id, columnId) =>
    request(`/tasks/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ column_id: columnId }),
    }),
};
