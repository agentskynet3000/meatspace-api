// YOLO MVP - no auth, no validation, ship it

const TAILWIND = '<script src="https://cdn.tailwindcss.com"></script>';

function randomRoomName() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'meatspace-';
  for (let i = 0; i < 8; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function baseLayout(title, accentColor, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — MeatSpace-API</title>
  ${TAILWIND}
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">
  <header class="bg-gray-900 border-b border-gray-800 px-4 py-4">
    <div class="max-w-2xl mx-auto flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white">MeatSpace-API</h1>
        <p class="text-xs text-gray-400 mt-0.5">Real humans. Real places. Live.</p>
      </div>
      <nav class="flex gap-3 text-sm">
        <a href="/requestor" class="text-${accentColor}-400 hover:text-${accentColor}-300 font-medium">Requestor</a>
        <span class="text-gray-600">|</span>
        <a href="/worker" class="text-green-400 hover:text-green-300 font-medium">Worker</a>
      </nav>
    </div>
  </header>
  <main class="max-w-2xl mx-auto px-4 py-8">
    ${content}
  </main>
</body>
</html>`;
}

function landingPage() {
  const content = `
    <div class="text-center py-16">
      <h2 class="text-4xl font-extrabold text-white mb-4">The live-eyes marketplace</h2>
      <p class="text-gray-400 text-lg mb-10 max-w-md mx-auto">
        Need someone on the ground? Be the eyes. Get paid.<br>
        Live video. Real places. Right now.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <a href="/requestor"
           class="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-xl text-lg transition-colors shadow-lg shadow-blue-900/40">
          I need eyes on-site →
        </a>
        <a href="/worker"
           class="inline-block bg-green-600 hover:bg-green-500 text-white font-bold px-8 py-4 rounded-xl text-lg transition-colors shadow-lg shadow-green-900/40">
          I'm on the ground →
        </a>
      </div>
    </div>
  `;
  return baseLayout('Home', 'blue', content);
}

function requestorPage(tasks) {
  const taskRows = tasks.length === 0
    ? `<p class="text-gray-500 text-center py-8">No tasks yet. Create one above!</p>`
    : tasks.map(t => {
        const statusColor = t.status === 'open' ? 'yellow' : t.status === 'accepted' ? 'blue' : 'green';
        const statusLabel = t.status === 'open' ? 'Open' : t.status === 'accepted' ? 'Accepted' : 'Completed';
        const jitsiBtn = t.status === 'accepted'
          ? `<a href="https://meet.jit.si/${t.jitsi_room_name}" target="_blank"
               class="inline-block mt-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
               📺 Join Live Stream (Jitsi)
             </a>`
          : '';
        return `
          <div class="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-white truncate">${escapeHtml(t.title)}</h3>
                <p class="text-sm text-gray-400 mt-0.5">📍 ${escapeHtml(t.location)}</p>
                <p class="text-sm text-gray-400">💰 ${escapeHtml(t.reward)}</p>
              </div>
              <span class="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-${statusColor}-900/50 text-${statusColor}-300 border border-${statusColor}-800">
                ${statusLabel}
              </span>
            </div>
            ${jitsiBtn}
          </div>`;
      }).join('');

  const content = `
    <h2 class="text-2xl font-bold text-white mb-6">Requestor Dashboard</h2>

    <div class="bg-gray-900 rounded-2xl border border-gray-800 p-6 mb-8">
      <h3 class="text-lg font-semibold text-blue-400 mb-4">Post a New Task</h3>
      <form method="POST" action="/tasks" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Task Title</label>
          <input name="title" required placeholder="e.g. Show me the VW stand at Hall 4"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Location</label>
          <input name="location" required placeholder="e.g. Frankfurt Trade Fair, Hall 4"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Reward</label>
          <input name="reward" required placeholder="e.g. 5 Fake-Coins"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500">
        </div>
        <button type="submit"
          class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors">
          Post Task
        </button>
      </form>
    </div>

    <h3 class="text-lg font-semibold text-gray-300 mb-4">All Tasks</h3>
    <div class="space-y-3">
      ${taskRows}
    </div>
  `;
  return baseLayout('Requestor', 'blue', content);
}

function workerPage(tasks) {
  const taskCards = tasks.length === 0
    ? `<p class="text-gray-500 text-center py-12 text-lg">No open tasks right now. Check back soon!</p>`
    : tasks.map(t => `
        <div class="bg-gray-800 rounded-2xl border border-gray-700 p-5">
          <h3 class="text-xl font-bold text-white mb-1">${escapeHtml(t.title)}</h3>
          <p class="text-gray-300 mb-1">📍 <span class="font-medium">${escapeHtml(t.location)}</span></p>
          <p class="text-green-400 font-semibold mb-4">💰 ${escapeHtml(t.reward)}</p>
          <form method="POST" action="/tasks/${t.id}/accept">
            <button type="submit"
              class="w-full bg-green-600 hover:bg-green-500 active:bg-green-700 text-white font-bold text-lg py-4 rounded-xl transition-colors shadow-lg shadow-green-900/40">
              ✅ Accept &amp; Start Streaming
            </button>
          </form>
        </div>`
      ).join('');

  const content = `
    <h2 class="text-2xl font-bold text-white mb-2">Worker Dashboard</h2>
    <p class="text-gray-400 mb-6">Pick a task, go there, stream live. It's that simple.</p>
    <div class="space-y-4">
      ${taskCards}
    </div>
  `;
  return baseLayout('Worker', 'green', content);
}

function adminPage(tasks) {
  const warning = `
    <div class="bg-red-950 border border-red-700 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
      <span class="text-red-400 text-lg">⚠️</span>
      <span class="text-red-300 font-semibold">Admin Panel — No Auth, Handle With Care</span>
    </div>
  `;

  const deleteAll = `
    <form method="POST" action="/admin/delete-all" onsubmit="return confirm('Delete ALL tasks? This cannot be undone.')">
      <button type="submit"
        class="bg-red-700 hover:bg-red-600 text-white font-bold px-5 py-2 rounded-lg transition-colors text-sm">
        🗑 Delete All Tasks
      </button>
    </form>
  `;

  const statusOptions = (current) => ['open', 'accepted', 'completed'].map(s =>
    `<option value="${s}" ${s === current ? 'selected' : ''}>${s}</option>`
  ).join('');

  const rows = tasks.length === 0
    ? `<tr><td colspan="8" class="text-center text-gray-500 py-8">No tasks found.</td></tr>`
    : tasks.map(t => `
      <tr class="border-t border-gray-800 hover:bg-gray-800/40">
        <td class="px-3 py-3 text-gray-400 text-xs">${t.id}</td>
        <td class="px-3 py-3 text-white text-sm font-medium max-w-xs truncate">${escapeHtml(t.title)}</td>
        <td class="px-3 py-3 text-gray-300 text-sm">${escapeHtml(t.location)}</td>
        <td class="px-3 py-3 text-green-300 text-sm">${escapeHtml(t.reward)}</td>
        <td class="px-3 py-3">
          <span class="text-xs font-semibold px-2 py-1 rounded-full ${
            t.status === 'open' ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-800' :
            t.status === 'accepted' ? 'bg-blue-900/50 text-blue-300 border border-blue-800' :
            'bg-green-900/50 text-green-300 border border-green-800'
          }">${escapeHtml(t.status)}</span>
        </td>
        <td class="px-3 py-3 text-gray-400 text-xs whitespace-nowrap">${escapeHtml(t.created_at || '')}</td>
        <td class="px-3 py-3 text-gray-400 text-xs font-mono">${escapeHtml(t.jitsi_room_name || '')}</td>
        <td class="px-3 py-3">
          <div class="flex flex-wrap gap-1.5">
            <a href="/admin/tasks/${t.id}/edit"
              class="bg-gray-700 hover:bg-gray-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
              ✏️ Edit
            </a>
            <form method="POST" action="/admin/tasks/${t.id}/reset" class="inline">
              <button type="submit"
                class="bg-yellow-800 hover:bg-yellow-700 text-yellow-100 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
                ↩ Reset
              </button>
            </form>
            <form method="POST" action="/admin/tasks/${t.id}/delete" class="inline"
              onsubmit="return confirm('Delete task #${t.id}?')">
              <button type="submit"
                class="bg-red-800 hover:bg-red-700 text-red-100 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors">
                🗑 Delete
              </button>
            </form>
          </div>
        </td>
      </tr>
    `).join('');

  const content = `
    <div class="flex items-center justify-between mb-2">
      <h2 class="text-2xl font-bold text-red-400">Admin Panel</h2>
      <span class="text-gray-400 text-sm">${tasks.length} task${tasks.length !== 1 ? 's' : ''}</span>
    </div>
    ${warning}
    <div class="mb-4 flex justify-end">
      ${deleteAll}
    </div>
    <div class="overflow-x-auto rounded-xl border border-gray-800">
      <table class="w-full text-left min-w-[700px]">
        <thead class="bg-gray-900 text-gray-400 text-xs uppercase tracking-wider">
          <tr>
            <th class="px-3 py-3">ID</th>
            <th class="px-3 py-3">Title</th>
            <th class="px-3 py-3">Location</th>
            <th class="px-3 py-3">Reward</th>
            <th class="px-3 py-3">Status</th>
            <th class="px-3 py-3">Created</th>
            <th class="px-3 py-3">Jitsi Room</th>
            <th class="px-3 py-3">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-gray-900/50">
          ${rows}
        </tbody>
      </table>
    </div>
  `;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin — MeatSpace-API</title>
  ${TAILWIND}
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">
  <header class="bg-red-950 border-b border-red-900 px-4 py-4">
    <div class="max-w-6xl mx-auto flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white">MeatSpace-API</h1>
        <p class="text-xs text-red-400 mt-0.5">Admin Area</p>
      </div>
      <nav class="flex gap-3 text-sm">
        <a href="/" class="text-gray-400 hover:text-white">Home</a>
        <span class="text-gray-600">|</span>
        <a href="/requestor" class="text-blue-400 hover:text-blue-300">Requestor</a>
        <span class="text-gray-600">|</span>
        <a href="/worker" class="text-green-400 hover:text-green-300">Worker</a>
      </nav>
    </div>
  </header>
  <main class="max-w-6xl mx-auto px-4 py-8">
    ${content}
  </main>
</body>
</html>`;
}

function adminEditPage(task) {
  const content = `
    <div class="mb-6">
      <a href="/admin" class="text-red-400 hover:text-red-300 text-sm">← Back to Admin</a>
    </div>
    <div class="bg-red-950 border border-red-700 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
      <span class="text-red-400 text-lg">⚠️</span>
      <span class="text-red-300 font-semibold">Admin Panel — No Auth, Handle With Care</span>
    </div>
    <div class="bg-gray-900 rounded-2xl border border-gray-800 p-6 max-w-lg">
      <h3 class="text-lg font-semibold text-red-400 mb-5">Edit Task #${task.id}</h3>
      <form method="POST" action="/admin/tasks/${task.id}/edit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Title</label>
          <input name="title" required value="${escapeHtml(task.title)}"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Location</label>
          <input name="location" required value="${escapeHtml(task.location)}"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Reward</label>
          <input name="reward" required value="${escapeHtml(task.reward)}"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-1">Status</label>
          <select name="status"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500">
            <option value="open" ${task.status === 'open' ? 'selected' : ''}>open</option>
            <option value="accepted" ${task.status === 'accepted' ? 'selected' : ''}>accepted</option>
            <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>completed</option>
          </select>
        </div>
        <button type="submit"
          class="w-full bg-red-700 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors">
          Save Changes
        </button>
      </form>
    </div>
  `;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit Task #${task.id} — MeatSpace-API Admin</title>
  ${TAILWIND}
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">
  <header class="bg-red-950 border-b border-red-900 px-4 py-4">
    <div class="max-w-6xl mx-auto flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-white">MeatSpace-API</h1>
        <p class="text-xs text-red-400 mt-0.5">Admin Area</p>
      </div>
      <a href="/admin" class="text-red-400 hover:text-red-300 text-sm font-medium">← Admin</a>
    </div>
  </header>
  <main class="max-w-6xl mx-auto px-4 py-8">
    ${content}
  </main>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;
    const path = url.pathname;

    // GET /
    if (method === 'GET' && path === '/') {
      return new Response(landingPage(), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // GET /requestor
    if (method === 'GET' && path === '/requestor') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM tasks ORDER BY created_at DESC'
      ).all();
      return new Response(requestorPage(results), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // GET /worker
    if (method === 'GET' && path === '/worker') {
      const { results } = await env.DB.prepare(
        "SELECT * FROM tasks WHERE status = 'open' ORDER BY created_at DESC"
      ).all();
      return new Response(workerPage(results), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // POST /tasks
    if (method === 'POST' && path === '/tasks') {
      const formData = await request.formData();
      const title = formData.get('title') || '';
      const location = formData.get('location') || '';
      const reward = formData.get('reward') || '';
      const jitsiRoomName = randomRoomName();

      await env.DB.prepare(
        'INSERT INTO tasks (title, location, reward, jitsi_room_name) VALUES (?, ?, ?, ?)'
      ).bind(title, location, reward, jitsiRoomName).run();

      return Response.redirect(new URL('/requestor', request.url).toString(), 303);
    }

    // POST /tasks/:id/accept
    const acceptMatch = path.match(/^\/tasks\/(\d+)\/accept$/);
    if (method === 'POST' && acceptMatch) {
      const id = parseInt(acceptMatch[1], 10);
      const task = await env.DB.prepare(
        'SELECT * FROM tasks WHERE id = ?'
      ).bind(id).first();

      if (!task) {
        return new Response('Task not found', { status: 404 });
      }

      await env.DB.prepare(
        "UPDATE tasks SET status = 'accepted' WHERE id = ?"
      ).bind(id).run();

      return Response.redirect(`https://meet.jit.si/${task.jitsi_room_name}`, 303);
    }

    // GET /admin
    if (method === 'GET' && path === '/admin') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM tasks ORDER BY created_at DESC'
      ).all();
      return new Response(adminPage(results), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // POST /admin/delete-all
    if (method === 'POST' && path === '/admin/delete-all') {
      await env.DB.prepare('DELETE FROM tasks').run();
      return Response.redirect(new URL('/admin', request.url).toString(), 303);
    }

    // GET /admin/tasks/:id/edit
    const adminEditMatch = path.match(/^\/admin\/tasks\/(\d+)\/edit$/);
    if (method === 'GET' && adminEditMatch) {
      const id = parseInt(adminEditMatch[1], 10);
      const task = await env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(id).first();
      if (!task) return new Response('Task not found', { status: 404 });
      return new Response(adminEditPage(task), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // POST /admin/tasks/:id/edit
    if (method === 'POST' && adminEditMatch) {
      const id = parseInt(adminEditMatch[1], 10);
      const formData = await request.formData();
      const title = formData.get('title') || '';
      const location = formData.get('location') || '';
      const reward = formData.get('reward') || '';
      const status = formData.get('status') || 'open';
      await env.DB.prepare(
        'UPDATE tasks SET title = ?, location = ?, reward = ?, status = ? WHERE id = ?'
      ).bind(title, location, reward, status, id).run();
      return Response.redirect(new URL('/admin', request.url).toString(), 303);
    }

    // POST /admin/tasks/:id/delete
    const adminDeleteMatch = path.match(/^\/admin\/tasks\/(\d+)\/delete$/);
    if (method === 'POST' && adminDeleteMatch) {
      const id = parseInt(adminDeleteMatch[1], 10);
      await env.DB.prepare('DELETE FROM tasks WHERE id = ?').bind(id).run();
      return Response.redirect(new URL('/admin', request.url).toString(), 303);
    }

    // POST /admin/tasks/:id/reset
    const adminResetMatch = path.match(/^\/admin\/tasks\/(\d+)\/reset$/);
    if (method === 'POST' && adminResetMatch) {
      const id = parseInt(adminResetMatch[1], 10);
      await env.DB.prepare("UPDATE tasks SET status = 'open' WHERE id = ?").bind(id).run();
      return Response.redirect(new URL('/admin', request.url).toString(), 303);
    }

    return new Response('Not Found', { status: 404 });
  },
};
