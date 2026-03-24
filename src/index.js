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

function navbar(activePage) {
  const link = (href, label, active) =>
    `<a href="${href}" class="text-sm font-medium ${active ? 'text-[#FF5A5F]' : 'text-[#717171] hover:text-[#222222]'} transition-colors">${label}</a>`;
  return `
  <header class="bg-white border-b border-[#DDDDDD] sticky top-0 z-50">
    <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
      <a href="/" class="text-2xl font-extrabold text-[#FF5A5F] tracking-tight">MeatSpace</a>
      <nav class="flex items-center gap-6">
        ${link('/requestor', 'I need something done', activePage === 'requestor')}
        ${link('/worker', 'I want to earn', activePage === 'worker')}
      </nav>
    </div>
  </header>`;
}

function baseLayout(title, activePage, content, wide) {
  const maxW = wide ? 'max-w-6xl' : 'max-w-4xl';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — MeatSpace</title>
  ${TAILWIND}
</head>
<body class="bg-[#F7F7F7] text-[#222222] min-h-screen" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  ${navbar(activePage)}
  <main class="${maxW} mx-auto px-4 py-10">
    ${content}
  </main>
</body>
</html>`;
}

function landingPage() {
  const content = `
    <div class="text-center py-20">
      <h1 class="text-5xl font-extrabold text-[#222222] leading-tight mb-5">
        Real humans.<br>Real places. Live.
      </h1>
      <p class="text-xl text-[#717171] mb-10 max-w-lg mx-auto leading-relaxed">
        Need eyes on-site? Be the one there. Get paid.<br>
        Live video. Real places. Right now.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <a href="/requestor"
           class="inline-block bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold px-8 py-4 rounded-full text-lg transition-colors shadow-md">
          I need something done
        </a>
        <a href="/worker"
           class="inline-block border border-[#222222] text-[#222222] hover:bg-gray-50 font-semibold px-8 py-4 rounded-full text-lg transition-colors">
          I want to earn
        </a>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
      <div class="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <div class="text-3xl mb-3">📍</div>
        <h3 class="font-bold text-[#222222] text-lg mb-2">Any location</h3>
        <p class="text-[#717171] text-sm leading-relaxed">Trade fairs, stores, events — anywhere you need real eyes on the ground.</p>
      </div>
      <div class="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <div class="text-3xl mb-3">📺</div>
        <h3 class="font-bold text-[#222222] text-lg mb-2">Live video</h3>
        <p class="text-[#717171] text-sm leading-relaxed">Powered by Jitsi — free, instant, no app required.</p>
      </div>
      <div class="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <div class="text-3xl mb-3">💰</div>
        <h3 class="font-bold text-[#222222] text-lg mb-2">Get paid fast</h3>
        <p class="text-[#717171] text-sm leading-relaxed">Set your reward, workers accept, stream starts immediately.</p>
      </div>
    </div>
  `;
  return baseLayout('Home', 'home', content);
}

function statusBadge(status) {
  if (status === 'open') return `<span class="inline-block rounded-full text-sm font-medium px-3 py-1 bg-green-100 text-[#008A05]">Open</span>`;
  if (status === 'accepted') return `<span class="inline-block rounded-full text-sm font-medium px-3 py-1 bg-blue-100 text-[#0066CC]">Accepted</span>`;
  return `<span class="inline-block rounded-full text-sm font-medium px-3 py-1 bg-gray-100 text-[#717171]">Completed</span>`;
}

function requestorPage(tasks) {
  const taskCards = tasks.length === 0
    ? `<p class="text-[#717171] text-center py-10">No tasks yet. Post your first one above!</p>`
    : tasks.map(t => {
        const jitsiBtn = t.status === 'accepted'
          ? `<a href="https://meet.jit.si/${t.jitsi_room_name}" target="_blank"
               class="inline-block mt-4 bg-[#0066CC] hover:bg-[#0052a3] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors">
               📺 Join Live Stream
             </a>`
          : '';
        return `
          <div class="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div class="flex items-start justify-between gap-3">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-[#222222] text-lg truncate">${escapeHtml(t.title)}</h3>
                <p class="text-sm text-[#717171] mt-1">📍 ${escapeHtml(t.location)}</p>
                <p class="text-sm text-[#717171]">💰 ${escapeHtml(t.reward)}</p>
              </div>
              <div class="shrink-0 mt-1">${statusBadge(t.status)}</div>
            </div>
            ${jitsiBtn}
          </div>`;
      }).join('');

  const content = `
    <div class="mb-8">
      <h2 class="text-3xl font-extrabold text-[#222222] mb-1">What do you need done?</h2>
      <p class="text-[#717171]">Post a task and a worker will stream it live for you.</p>
    </div>

    <div class="bg-white rounded-2xl shadow-md p-6 mb-10 hover:shadow-lg transition-shadow">
      <h3 class="text-lg font-bold text-[#222222] mb-5">Post a new task</h3>
      <form method="POST" action="/tasks" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Task title</label>
          <input name="title" required placeholder="e.g. Show me the VW stand at Hall 4"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
        </div>
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Location</label>
          <input name="location" required placeholder="e.g. Frankfurt Trade Fair, Hall 4"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
        </div>
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Reward</label>
          <input name="reward" required placeholder="e.g. 5 Fake-Coins"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
        </div>
        <button type="submit"
          class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold py-3 rounded-full transition-colors text-sm">
          Post Task
        </button>
      </form>
    </div>

    <h3 class="text-xl font-bold text-[#222222] mb-4">Your tasks</h3>
    <div class="space-y-4">
      ${taskCards}
    </div>
  `;
  return baseLayout('Requestor Dashboard', 'requestor', content);
}

function workerPage(tasks) {
  const taskCards = tasks.length === 0
    ? `<p class="text-[#717171] text-center py-16 text-lg">No open tasks right now. Check back soon!</p>`
    : tasks.map(t => `
        <div class="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 class="text-xl font-bold text-[#222222] mb-1">${escapeHtml(t.title)}</h3>
              <p class="text-[#717171] text-sm">📍 ${escapeHtml(t.location)}</p>
            </div>
            <span class="shrink-0 inline-block rounded-full text-sm font-semibold px-3 py-1 bg-green-100 text-[#008A05] mt-1">Open</span>
          </div>
          <p class="text-[#222222] font-semibold mb-5">💰 ${escapeHtml(t.reward)}</p>
          <form method="POST" action="/tasks/${t.id}/accept">
            <button type="submit"
              class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] active:bg-[#c93f44] text-white font-semibold text-base py-4 rounded-full transition-colors">
              Accept &amp; Start Streaming
            </button>
          </form>
        </div>`
      ).join('');

  const content = `
    <div class="mb-8">
      <h2 class="text-3xl font-extrabold text-[#222222] mb-1">Tasks near you</h2>
      <p class="text-[#717171]">Pick a task, go there, stream live. It's that simple.</p>
    </div>
    <div class="space-y-4">
      ${taskCards}
    </div>
  `;
  return baseLayout('Worker Dashboard', 'worker', content);
}

function adminPage(tasks) {
  const warning = `
    <div class="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
      <span class="text-red-500 text-lg">⚠️</span>
      <span class="text-red-700 font-semibold">Admin Panel — No Auth, Handle With Care</span>
    </div>
  `;

  const deleteAll = `
    <form method="POST" action="/admin/delete-all" onsubmit="return confirm('Delete ALL tasks? This cannot be undone.')">
      <button type="submit"
        class="border border-red-500 text-red-500 hover:bg-red-50 font-semibold px-5 py-2.5 rounded-full transition-colors text-sm">
        🗑 Delete All Tasks
      </button>
    </form>
  `;

  const adminStatusBadge = (status) => {
    if (status === 'open') return `<span class="inline-block rounded-full text-xs font-medium px-2.5 py-1 bg-green-100 text-[#008A05]">open</span>`;
    if (status === 'accepted') return `<span class="inline-block rounded-full text-xs font-medium px-2.5 py-1 bg-blue-100 text-[#0066CC]">accepted</span>`;
    return `<span class="inline-block rounded-full text-xs font-medium px-2.5 py-1 bg-gray-100 text-[#717171]">completed</span>`;
  };

  const rows = tasks.length === 0
    ? `<tr><td colspan="8" class="text-center text-[#717171] py-10">No tasks found.</td></tr>`
    : tasks.map(t => `
      <tr class="border-t border-[#DDDDDD] hover:bg-[#F7F7F7] transition-colors">
        <td class="px-4 py-3 text-[#717171] text-xs">${t.id}</td>
        <td class="px-4 py-3 text-[#222222] text-sm font-medium max-w-xs truncate">${escapeHtml(t.title)}</td>
        <td class="px-4 py-3 text-[#717171] text-sm">${escapeHtml(t.location)}</td>
        <td class="px-4 py-3 text-[#222222] text-sm">${escapeHtml(t.reward)}</td>
        <td class="px-4 py-3">${adminStatusBadge(t.status)}</td>
        <td class="px-4 py-3 text-[#717171] text-xs whitespace-nowrap">${escapeHtml(t.created_at || '')}</td>
        <td class="px-4 py-3 text-[#717171] text-xs font-mono">${escapeHtml(t.jitsi_room_name || '')}</td>
        <td class="px-4 py-3">
          <div class="flex flex-wrap gap-2">
            <a href="/admin/tasks/${t.id}/edit"
              class="border border-[#222222] text-[#222222] hover:bg-gray-50 text-xs font-medium px-3 py-1.5 rounded-full transition-colors">
              ✏️ Edit
            </a>
            <form method="POST" action="/admin/tasks/${t.id}/reset" class="inline">
              <button type="submit"
                class="border border-[#717171] text-[#717171] hover:bg-gray-50 text-xs font-medium px-3 py-1.5 rounded-full transition-colors">
                ↩ Reset
              </button>
            </form>
            <form method="POST" action="/admin/tasks/${t.id}/delete" class="inline"
              onsubmit="return confirm('Delete task #${t.id}?')">
              <button type="submit"
                class="border border-red-500 text-red-500 hover:bg-red-50 text-xs font-medium px-3 py-1.5 rounded-full transition-colors">
                🗑 Delete
              </button>
            </form>
          </div>
        </td>
      </tr>
    `).join('');

  const content = `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-3xl font-extrabold text-[#222222]">Admin Panel</h2>
        <p class="text-[#717171] text-sm mt-1">${tasks.length} task${tasks.length !== 1 ? 's' : ''} total</p>
      </div>
      ${deleteAll}
    </div>
    ${warning}
    <div class="bg-white rounded-2xl shadow-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left min-w-[800px]">
          <thead class="bg-[#F7F7F7] border-b border-[#DDDDDD]">
            <tr>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">ID</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Title</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Location</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Reward</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Status</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Created</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Jitsi Room</th>
              <th class="px-4 py-3 text-xs font-semibold text-[#717171] uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-[#DDDDDD]">
            ${rows}
          </tbody>
        </table>
      </div>
    </div>
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin — MeatSpace</title>
  ${TAILWIND}
</head>
<body class="bg-[#F7F7F7] text-[#222222] min-h-screen" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <header class="bg-white border-b border-[#DDDDDD] sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <a href="/" class="text-2xl font-extrabold text-[#FF5A5F] tracking-tight">MeatSpace</a>
        <span class="bg-red-100 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full">Admin</span>
      </div>
      <nav class="flex items-center gap-5 text-sm">
        <a href="/" class="text-[#717171] hover:text-[#222222] transition-colors">Home</a>
        <a href="/requestor" class="text-[#717171] hover:text-[#222222] transition-colors">Requestor</a>
        <a href="/worker" class="text-[#717171] hover:text-[#222222] transition-colors">Worker</a>
      </nav>
    </div>
  </header>
  <main class="max-w-6xl mx-auto px-4 py-10">
    ${content}
  </main>
</body>
</html>`;
}

function adminEditPage(task) {
  const content = `
    <div class="mb-6">
      <a href="/admin" class="text-[#FF5A5F] hover:text-[#E0484D] text-sm font-medium transition-colors">← Back to Admin</a>
    </div>
    <div class="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 mb-6 flex items-center gap-3">
      <span class="text-red-500 text-lg">⚠️</span>
      <span class="text-red-700 font-semibold">Admin Panel — No Auth, Handle With Care</span>
    </div>
    <div class="bg-white rounded-2xl shadow-md p-6 max-w-lg">
      <h3 class="text-xl font-bold text-[#222222] mb-6">Edit Task #${task.id}</h3>
      <form method="POST" action="/admin/tasks/${task.id}/edit" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Title</label>
          <input name="title" required value="${escapeHtml(task.title)}"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] bg-white text-sm">
        </div>
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Location</label>
          <input name="location" required value="${escapeHtml(task.location)}"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] bg-white text-sm">
        </div>
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Reward</label>
          <input name="reward" required value="${escapeHtml(task.reward)}"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] bg-white text-sm">
        </div>
        <div>
          <label class="block text-sm font-semibold text-[#222222] mb-1.5">Status</label>
          <select name="status"
            class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] bg-white text-sm">
            <option value="open" ${task.status === 'open' ? 'selected' : ''}>open</option>
            <option value="accepted" ${task.status === 'accepted' ? 'selected' : ''}>accepted</option>
            <option value="completed" ${task.status === 'completed' ? 'selected' : ''}>completed</option>
          </select>
        </div>
        <button type="submit"
          class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold py-3 rounded-full transition-colors text-sm">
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
  <title>Edit Task #${task.id} — MeatSpace Admin</title>
  ${TAILWIND}
</head>
<body class="bg-[#F7F7F7] text-[#222222] min-h-screen" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <header class="bg-white border-b border-[#DDDDDD] sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <a href="/" class="text-2xl font-extrabold text-[#FF5A5F] tracking-tight">MeatSpace</a>
        <span class="bg-red-100 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full">Admin</span>
      </div>
      <a href="/admin" class="text-[#717171] hover:text-[#222222] text-sm transition-colors">← Admin</a>
    </div>
  </header>
  <main class="max-w-6xl mx-auto px-4 py-10">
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
