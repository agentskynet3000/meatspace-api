const TAILWIND = '<script src="https://cdn.tailwindcss.com"><\/script>';
const SALT = 'meatspace_mvp_salt_2024';

// ─── Helpers ───────────────────────────────────────────────────────────────

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function randomRoomName() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'meatspace-';
  for (let i = 0; i < 8; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}

function randomSessionId() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = '';
  for (let i = 0; i < 40; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

function hashPassword(password) {
  return btoa(SALT + ':' + password);
}

function parseCookies(request) {
  const cookieHeader = request.headers.get('Cookie') || '';
  const cookies = {};
  cookieHeader.split(';').forEach(part => {
    const [k, ...v] = part.trim().split('=');
    if (k) cookies[k.trim()] = decodeURIComponent(v.join('='));
  });
  return cookies;
}

async function getUser(request, env) {
  const cookies = parseCookies(request);
  const sessionId = cookies['session_id'];
  if (!sessionId) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name FROM sessions s
     JOIN users u ON s.user_id = u.id
     WHERE s.id = ?`
  ).bind(sessionId).first();
  return row || null;
}

function redirect(url, status = 303) {
  return new Response(null, { status, headers: { Location: url } });
}

function html(body, status = 200) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

// ─── Layout ────────────────────────────────────────────────────────────────

function navbar(user) {
  const authLinks = user
    ? `<span class="text-sm text-[#717171] hidden sm:inline">Hi, <strong class="text-[#222222]">${escapeHtml(user.name)}</strong></span>
       <form method="POST" action="/logout" class="inline">
         <button type="submit" class="text-sm font-medium text-[#717171] hover:text-[#222222] transition-colors">Log out</button>
       </form>`
    : `<a href="/login" class="text-sm font-medium text-[#717171] hover:text-[#222222] transition-colors">Log in</a>
       <a href="/register" class="inline-block bg-[#222222] hover:bg-[#444444] text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors">Sign up</a>`;

  const dashLink = user
    ? `<a href="/dashboard" class="text-sm font-medium text-[#717171] hover:text-[#222222] transition-colors">Dashboard</a>`
    : '';

  return `
  <header class="bg-white border-b border-[#DDDDDD] sticky top-0 z-50">
    <div class="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
      <a href="/" class="text-2xl font-extrabold text-[#FF5A5F] tracking-tight">MeatSpace</a>
      <nav class="flex items-center gap-5">
        ${dashLink}
        ${authLinks}
      </nav>
    </div>
  </header>`;
}

function layout(title, user, content, wide = false) {
  const maxW = wide ? 'max-w-6xl' : 'max-w-5xl';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} — MeatSpace</title>
  ${TAILWIND}
</head>
<body class="bg-[#F7F7F7] text-[#222222] min-h-screen" style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  ${navbar(user)}
  <main class="${maxW} mx-auto px-4 py-10">
    ${content}
  </main>
</body>
</html>`;
}

// ─── Pages ─────────────────────────────────────────────────────────────────

function landingPage(user) {
  return layout('Home', user, `
    <div class="text-center py-20">
      <h1 class="text-5xl font-extrabold text-[#222222] leading-tight mb-5">
        Real humans.<br>Real places. Live.
      </h1>
      <p class="text-xl text-[#717171] mb-10 max-w-lg mx-auto leading-relaxed">
        Need eyes on-site? Be the one there. Get paid.<br>
        Live video. Real places. Right now.
      </p>
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        ${user
          ? `<a href="/dashboard" class="inline-block bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold px-8 py-4 rounded-full text-lg transition-colors shadow-md">Go to Dashboard</a>`
          : `<a href="/register" class="inline-block bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold px-8 py-4 rounded-full text-lg transition-colors shadow-md">Get started</a>
             <a href="/login" class="inline-block border border-[#222222] text-[#222222] hover:bg-gray-50 font-semibold px-8 py-4 rounded-full text-lg transition-colors">Log in</a>`
        }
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
  `);
}

function authPage(type, error = '') {
  const isLogin = type === 'login';
  const errorHtml = error
    ? `<div class="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm mb-4">${escapeHtml(error)}</div>`
    : '';

  return layout(isLogin ? 'Log in' : 'Sign up', null, `
    <div class="max-w-sm mx-auto">
      <h2 class="text-3xl font-extrabold text-[#222222] mb-2">${isLogin ? 'Welcome back' : 'Join MeatSpace'}</h2>
      <p class="text-[#717171] mb-8">${isLogin ? 'Log in to your account.' : 'Create your account to get started.'}</p>
      ${errorHtml}
      <div class="bg-white rounded-2xl shadow-md p-6">
        <form method="POST" action="/${type}" class="space-y-4">
          ${!isLogin ? `
          <div>
            <label class="block text-sm font-semibold text-[#222222] mb-1.5">Full name</label>
            <input name="name" required placeholder="Jane Smith"
              class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
          </div>` : ''}
          <div>
            <label class="block text-sm font-semibold text-[#222222] mb-1.5">Email</label>
            <input name="email" type="email" required placeholder="you@example.com"
              class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
          </div>
          <div>
            <label class="block text-sm font-semibold text-[#222222] mb-1.5">Password</label>
            <input name="password" type="password" required placeholder="••••••••"
              class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm">
          </div>
          <button type="submit"
            class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold py-3 rounded-full transition-colors text-sm">
            ${isLogin ? 'Log in' : 'Create account'}
          </button>
        </form>
      </div>
      <p class="text-center text-sm text-[#717171] mt-5">
        ${isLogin
          ? `Don't have an account? <a href="/register" class="text-[#FF5A5F] font-semibold hover:underline">Sign up</a>`
          : `Already have an account? <a href="/login" class="text-[#FF5A5F] font-semibold hover:underline">Log in</a>`}
      </p>
    </div>
  `);
}

function statusBadge(status) {
  if (status === 'open') return `<span class="inline-block rounded-full text-xs font-semibold px-2.5 py-1 bg-green-100 text-[#008A05]">Open</span>`;
  if (status === 'accepted') return `<span class="inline-block rounded-full text-xs font-semibold px-2.5 py-1 bg-blue-100 text-[#0066CC]">In Progress</span>`;
  return `<span class="inline-block rounded-full text-xs font-semibold px-2.5 py-1 bg-gray-100 text-[#717171]">Completed</span>`;
}

function dashboardPage(user, myTasks, availableTasks) {
  const myTaskCards = myTasks.length === 0
    ? `<div class="bg-white rounded-2xl border border-[#EEEEEE] p-8 text-center">
         <p class="text-[#717171] text-sm">You haven't posted any tasks yet.</p>
         <a href="/tasks/new" class="inline-block mt-3 text-[#FF5A5F] text-sm font-semibold hover:underline">Post your first task →</a>
       </div>`
    : myTasks.map(t => {
        const jitsiBtn = t.status === 'accepted'
          ? `<a href="https://meet.jit.si/${escapeHtml(t.jitsi_room_name)}" target="_blank"
               class="inline-block mt-3 bg-[#0066CC] hover:bg-[#0052a3] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors">
               📺 Join Live Stream
             </a>`
          : '';
        return `
          <div class="bg-white rounded-2xl shadow-sm border border-[#EEEEEE] p-5 hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between gap-3">
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-[#222222] truncate">${escapeHtml(t.title)}</h3>
                <p class="text-xs text-[#717171] mt-1">📍 ${escapeHtml(t.location)}</p>
                ${t.description ? `<p class="text-xs text-[#AAAAAA] mt-1 line-clamp-2">${escapeHtml(t.description)}</p>` : ''}
              </div>
              <div class="shrink-0">${statusBadge(t.status)}</div>
            </div>
            ${jitsiBtn}
          </div>`;
      }).join('');

  const availableCards = availableTasks.length === 0
    ? `<div class="bg-white rounded-2xl border border-[#EEEEEE] p-8 text-center">
         <p class="text-[#717171] text-sm">No open tasks available right now. Check back soon!</p>
       </div>`
    : availableTasks.map(t => `
        <div class="bg-white rounded-2xl shadow-sm border border-[#EEEEEE] p-5 hover:shadow-md transition-shadow">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-[#222222]">${escapeHtml(t.title)}</h3>
              <p class="text-xs text-[#717171] mt-1">📍 ${escapeHtml(t.location)}</p>
              ${t.description ? `<p class="text-xs text-[#AAAAAA] mt-1 line-clamp-2">${escapeHtml(t.description)}</p>` : ''}
              <p class="text-xs text-[#BBBBBB] mt-1.5">by ${escapeHtml(t.requestor_name || 'someone')}</p>
            </div>
            <span class="shrink-0 inline-block rounded-full text-xs font-semibold px-2.5 py-1 bg-green-100 text-[#008A05]">Open</span>
          </div>
          <form method="POST" action="/tasks/${t.id}/accept">
            <button type="submit"
              class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold text-sm py-2.5 rounded-full transition-colors">
              Accept &amp; Start Streaming
            </button>
          </form>
        </div>`
      ).join('');

  return layout('Dashboard', user, `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h2 class="text-3xl font-extrabold text-[#222222]">Dashboard</h2>
        <p class="text-[#717171] mt-1">Welcome back, ${escapeHtml(user.name)}.</p>
      </div>
      <a href="/tasks/new"
         class="inline-block bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors shadow-sm">
        + Post a task
      </a>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <section>
        <h3 class="text-lg font-bold text-[#222222] mb-4">My Requests</h3>
        <div class="space-y-3">
          ${myTaskCards}
        </div>
      </section>
      <section>
        <h3 class="text-lg font-bold text-[#222222] mb-4">Available Tasks</h3>
        <div class="space-y-3">
          ${availableCards}
        </div>
      </section>
    </div>
  `);
}

function newTaskPage(user, error = '') {
  const errorHtml = error
    ? `<div class="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm mb-4">${escapeHtml(error)}</div>`
    : '';
  return layout('Post a Task', user, `
    <div class="max-w-lg mx-auto">
      <div class="mb-6">
        <a href="/dashboard" class="text-[#FF5A5F] hover:text-[#E0484D] text-sm font-medium transition-colors">← Back to Dashboard</a>
      </div>
      <h2 class="text-3xl font-extrabold text-[#222222] mb-2">Post a task</h2>
      <p class="text-[#717171] mb-8">Describe what you need someone to stream live for you.</p>
      ${errorHtml}
      <div class="bg-white rounded-2xl shadow-md p-6">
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
            <label class="block text-sm font-semibold text-[#222222] mb-1.5">Description <span class="font-normal text-[#AAAAAA]">(optional)</span></label>
            <textarea name="description" rows="3" placeholder="Any extra details..."
              class="border border-[#DDDDDD] rounded-xl px-4 py-3 w-full focus:outline-none focus:border-[#222222] text-[#222222] placeholder-[#AAAAAA] bg-white text-sm resize-none"></textarea>
          </div>
          <button type="submit"
            class="w-full bg-[#FF5A5F] hover:bg-[#E0484D] text-white font-semibold py-3 rounded-full transition-colors text-sm">
            Post Task
          </button>
        </form>
      </div>
    </div>
  `);
}

// ─── Main Handler ──────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;
    const path = url.pathname;

    // GET /
    if (method === 'GET' && path === '/') {
      const user = await getUser(request, env);
      return html(landingPage(user));
    }

    // GET /login
    if (method === 'GET' && path === '/login') {
      const user = await getUser(request, env);
      if (user) return redirect('/dashboard');
      return html(authPage('login'));
    }

    // POST /login
    if (method === 'POST' && path === '/login') {
      const formData = await request.formData();
      const email = (formData.get('email') || '').trim().toLowerCase();
      const password = formData.get('password') || '';

      const user = await env.DB.prepare(
        'SELECT * FROM users WHERE email = ?'
      ).bind(email).first();

      if (!user || user.password_hash !== hashPassword(password)) {
        return html(authPage('login', 'Invalid email or password.'));
      }

      const sessionId = randomSessionId();
      await env.DB.prepare(
        'INSERT INTO sessions (id, user_id) VALUES (?, ?)'
      ).bind(sessionId, user.id).run();

      return new Response(null, {
        status: 303,
        headers: {
          Location: '/dashboard',
          'Set-Cookie': `session_id=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`,
        },
      });
    }

    // GET /register
    if (method === 'GET' && path === '/register') {
      const user = await getUser(request, env);
      if (user) return redirect('/dashboard');
      return html(authPage('register'));
    }

    // POST /register
    if (method === 'POST' && path === '/register') {
      const formData = await request.formData();
      const name = (formData.get('name') || '').trim();
      const email = (formData.get('email') || '').trim().toLowerCase();
      const password = formData.get('password') || '';

      if (!name || !email || !password) {
        return html(authPage('register', 'All fields are required.'));
      }

      const existing = await env.DB.prepare(
        'SELECT id FROM users WHERE email = ?'
      ).bind(email).first();
      if (existing) {
        return html(authPage('register', 'That email is already in use.'));
      }

      const result = await env.DB.prepare(
        'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)'
      ).bind(email, hashPassword(password), name).run();

      const userId = result.meta.last_row_id;
      const sessionId = randomSessionId();
      await env.DB.prepare(
        'INSERT INTO sessions (id, user_id) VALUES (?, ?)'
      ).bind(sessionId, userId).run();

      return new Response(null, {
        status: 303,
        headers: {
          Location: '/dashboard',
          'Set-Cookie': `session_id=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`,
        },
      });
    }

    // POST /logout
    if (method === 'POST' && path === '/logout') {
      const cookies = parseCookies(request);
      const sessionId = cookies['session_id'];
      if (sessionId) {
        await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(sessionId).run();
      }
      return new Response(null, {
        status: 303,
        headers: {
          Location: '/',
          'Set-Cookie': 'session_id=; Path=/; HttpOnly; Max-Age=0',
        },
      });
    }

    // ── Protected routes ──────────────────────────────────────────────────

    const user = await getUser(request, env);
    if (!user) return redirect('/login');

    // GET /dashboard
    if (method === 'GET' && path === '/dashboard') {
      const [{ results: myTasks }, { results: availableTasks }] = await Promise.all([
        env.DB.prepare(
          'SELECT * FROM tasks WHERE requestor_id = ? ORDER BY created_at DESC'
        ).bind(user.id).all(),
        env.DB.prepare(
          `SELECT t.*, u.name as requestor_name FROM tasks t
           LEFT JOIN users u ON t.requestor_id = u.id
           WHERE t.status = 'open' AND (t.requestor_id != ? OR t.requestor_id IS NULL)
           ORDER BY t.created_at DESC`
        ).bind(user.id).all(),
      ]);
      return html(dashboardPage(user, myTasks, availableTasks));
    }

    // GET /tasks/new
    if (method === 'GET' && path === '/tasks/new') {
      return html(newTaskPage(user));
    }

    // POST /tasks
    if (method === 'POST' && path === '/tasks') {
      const formData = await request.formData();
      const title = (formData.get('title') || '').trim();
      const location = (formData.get('location') || '').trim();
      const description = (formData.get('description') || '').trim();

      if (!title || !location) {
        return html(newTaskPage(user, 'Title and location are required.'));
      }

      await env.DB.prepare(
        'INSERT INTO tasks (title, location, description, jitsi_room_name, requestor_id) VALUES (?, ?, ?, ?, ?)'
      ).bind(title, location, description || null, randomRoomName(), user.id).run();

      return redirect('/dashboard');
    }

    // POST /tasks/:id/accept
    const acceptMatch = path.match(/^\/tasks\/(\d+)\/accept$/);
    if (method === 'POST' && acceptMatch) {
      const id = parseInt(acceptMatch[1], 10);
      const task = await env.DB.prepare(
        "SELECT * FROM tasks WHERE id = ? AND status = 'open'"
      ).bind(id).first();

      if (!task) return new Response('Task not found or already accepted.', { status: 404 });

      await env.DB.prepare(
        "UPDATE tasks SET status = 'accepted', worker_id = ? WHERE id = ?"
      ).bind(user.id, id).run();

      return redirect(`https://meet.jit.si/${task.jitsi_room_name}`);
    }

    return new Response('Not Found', { status: 404 });
  },
};
