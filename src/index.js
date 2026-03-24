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

    return new Response('Not Found', { status: 404 });
  },
};
