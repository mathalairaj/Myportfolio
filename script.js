/* ============================================================
   TEACHDESK — script.js
   All app logic: navigation, CRUD, LocalStorage, UI updates
   Written with beginner-friendly comments throughout
============================================================ */

// ─────────────────────────────────────────────────────────────
// 1.  WAIT FOR DOM TO LOAD
//     Everything runs only after the HTML is fully loaded.
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Initialise Lucide icons (the SVG icon library)
  lucide.createIcons();

  // ───────────────────────────────────────────────────────────
  // 2.  LOCAL STORAGE HELPERS
  //     We store all data as JSON strings in the browser's
  //     localStorage so it persists between page refreshes.
  // ───────────────────────────────────────────────────────────

  /**
   * Loads an array from localStorage by key.
   * Returns an empty array if nothing is stored yet.
   */
  function load(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
  }

  /**
   * Saves any value to localStorage as a JSON string.
   */
  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ───────────────────────────────────────────────────────────
  // 3.  DATA ARRAYS (loaded from localStorage on startup)
  // ───────────────────────────────────────────────────────────
  let todos        = load('td_todos');        // To-do tasks
  let portfolio    = load('td_portfolio');    // Portfolio items
  let lessons      = load('td_lessons');      // Lesson plans
  let notes        = load('td_notes');        // Teaching notes

  // ───────────────────────────────────────────────────────────
  // 4.  ID GENERATOR
  //     Creates a unique ID for every new item
  // ───────────────────────────────────────────────────────────
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

  // ───────────────────────────────────────────────────────────
  // 5.  TOAST NOTIFICATION
  //     Shows a small popup at the bottom of the screen
  // ───────────────────────────────────────────────────────────
  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2800);
  }

  // ───────────────────────────────────────────────────────────
  // 6.  DATE HELPERS
  // ───────────────────────────────────────────────────────────

  /** Returns today's date as "Monday, 21 April 2025" */
  function formatFullDate(date = new Date()) {
    return date.toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  /** Returns "21 Apr" from a date string like "2025-04-21" */
  function formatShortDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  /** Returns { day: "21", month: "APR" } for lesson date block */
  function splitDate(dateStr) {
    if (!dateStr) return { day: '—', month: '—' };
    const d = new Date(dateStr + 'T00:00:00');
    return {
      day:   d.getDate(),
      month: d.toLocaleString('en-GB', { month: 'short' }).toUpperCase()
    };
  }

  // ───────────────────────────────────────────────────────────
  // 7.  GREETING & DATE (Dashboard)
  // ───────────────────────────────────────────────────────────
  function setGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Morning';
    if (hour >= 12 && hour < 17) greeting = 'Afternoon';
    else if (hour >= 17)         greeting = 'Evening';
    document.getElementById('greeting-time').textContent = greeting;
    document.getElementById('todayDate').textContent = formatFullDate();
  }
  setGreeting();

  // ───────────────────────────────────────────────────────────
  // 8.  PAGE NAVIGATION
  //     Switches between Dashboard, To-Do, Portfolio, etc.
  // ───────────────────────────────────────────────────────────
  const navItems  = document.querySelectorAll('.nav-item');
  const pages     = document.querySelectorAll('.page');
  let currentPage = 'dashboard';
  let activePortfolioTab = 'achievements';

  function showPage(pageId) {
    // Hide all pages, then show the requested one
    pages.forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + pageId).classList.add('active');

    // Update sidebar highlight
    navItems.forEach(n => {
      n.classList.toggle('active', n.dataset.page === pageId);
    });

    currentPage = pageId;
    closeSidebar(); // Auto-close on mobile
  }

  navItems.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      showPage(item.dataset.page);
    });
  });

  // ───────────────────────────────────────────────────────────
  // 9.  MOBILE SIDEBAR TOGGLE
  // ───────────────────────────────────────────────────────────
  const sidebar  = document.getElementById('sidebar');
  const hamburger = document.getElementById('hamburger');

  // Create overlay element for closing sidebar on outside click
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  document.body.appendChild(overlay);

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('visible');
  });

  overlay.addEventListener('click', closeSidebar);

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
  }

  // ───────────────────────────────────────────────────────────
  // 10. PROFILE MANAGEMENT
  // ───────────────────────────────────────────────────────────
  let profile = JSON.parse(localStorage.getItem('td_profile') || '{"name":"Teacher","role":"Educator"}');

  function applyProfile() {
    document.getElementById('profileName').textContent = profile.name;
    document.querySelector('.profile-role').textContent = profile.role;
    // Show first letter as avatar
    document.getElementById('profileAvatar').textContent = profile.name.charAt(0).toUpperCase();
  }
  applyProfile();

  document.getElementById('editProfileBtn').addEventListener('click', () => {
    document.getElementById('profileNameInput').value = profile.name;
    document.getElementById('profileRoleInput').value = profile.role;
    openModal('profileModal');
  });

  document.getElementById('saveProfileBtn').addEventListener('click', () => {
    const name = document.getElementById('profileNameInput').value.trim();
    const role = document.getElementById('profileRoleInput').value.trim();
    if (!name) { showToast('⚠️ Please enter your name'); return; }
    profile = { name, role: role || 'Educator' };
    localStorage.setItem('td_profile', JSON.stringify(profile));
    applyProfile();
    closeModal('profileModal');
    showToast('✅ Profile updated!');
  });

  // ───────────────────────────────────────────────────────────
  // 11. MODAL HELPERS
  // ───────────────────────────────────────────────────────────
  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  // Close buttons inside modals (data-close attribute)
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  // Close modal when clicking the dark overlay background
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // ───────────────────────────────────────────────────────────
  // 12. TO-DO LIST
  // ───────────────────────────────────────────────────────────
  let todoFilter  = 'all';       // Current filter tab
  let editingTodoId = null;      // ID of task being edited

  /* ── Add Task ── */
  document.getElementById('addTodoBtn').addEventListener('click', () => {
    const text  = document.getElementById('todoInput').value.trim();
    const date  = document.getElementById('todoDate').value;
    const priority = document.getElementById('todoPriority').value;

    if (!text) { showToast('⚠️ Please enter a task description'); return; }

    // Create a new task object
    const task = { id: uid(), text, date, priority, completed: false, createdAt: new Date().toISOString() };
    todos.push(task);
    save('td_todos', todos);

    // Clear the form fields
    document.getElementById('todoInput').value = '';
    document.getElementById('todoDate').value  = '';

    renderTodos();
    updateDashboard();
    showToast('✅ Task added!');
  });

  /* Allow pressing Enter to add a task */
  document.getElementById('todoInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('addTodoBtn').click();
  });

  /* ── Filter Tabs ── */
  document.querySelectorAll('[data-filter]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      todoFilter = tab.dataset.filter;
      renderTodos();
    });
  });

  /* ── Render To-Do List ── */
  function renderTodos() {
    const container = document.getElementById('todoList');

    // Filter tasks based on active tab
    let filtered = todos;
    if (todoFilter === 'pending')   filtered = todos.filter(t => !t.completed);
    if (todoFilter === 'completed') filtered = todos.filter(t =>  t.completed);
    if (['high','medium','low'].includes(todoFilter))
      filtered = todos.filter(t => t.priority === todoFilter && !t.completed);

    // Sort: incomplete first, then by date
    filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.date && b.date) return new Date(a.date) - new Date(b.date);
      return 0;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<p class="empty-message">No tasks found for this filter 🎉</p>';
      return;
    }

    container.innerHTML = filtered.map(task => `
      <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <!-- Circle checkbox -->
        <div class="task-checkbox ${task.completed ? 'checked' : ''}"
             onclick="toggleTodo('${task.id}')"></div>

        <!-- Task text and metadata -->
        <div class="task-body">
          <p class="task-text">${escapeHtml(task.text)}</p>
          <div class="task-meta">
            ${task.date ? `<span>📅 ${formatShortDate(task.date)}</span>` : ''}
            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
          </div>
        </div>

        <!-- Edit and Delete buttons -->
        <div class="task-actions">
          <button class="icon-btn edit"   onclick="openEditTodo('${task.id}')" title="Edit">
            <i data-lucide="pencil"></i>
          </button>
          <button class="icon-btn delete" onclick="deleteTodo('${task.id}')"   title="Delete">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>
    `).join('');

    lucide.createIcons(); // Re-render icons in new HTML
  }

  /* ── Toggle Complete ── */
  window.toggleTodo = function(id) {
    todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    save('td_todos', todos);
    renderTodos();
    updateDashboard();
  };

  /* ── Open Edit Modal ── */
  window.openEditTodo = function(id) {
    const task = todos.find(t => t.id === id);
    if (!task) return;
    editingTodoId = id;
    document.getElementById('editTodoText').value     = task.text;
    document.getElementById('editTodoDate').value     = task.date || '';
    document.getElementById('editTodoPriority').value = task.priority;
    openModal('editTodoModal');
  };

  /* ── Save Edit ── */
  document.getElementById('saveEditTodoBtn').addEventListener('click', () => {
    const text     = document.getElementById('editTodoText').value.trim();
    const date     = document.getElementById('editTodoDate').value;
    const priority = document.getElementById('editTodoPriority').value;
    if (!text) { showToast('⚠️ Task text cannot be empty'); return; }

    todos = todos.map(t => t.id === editingTodoId ? { ...t, text, date, priority } : t);
    save('td_todos', todos);
    closeModal('editTodoModal');
    renderTodos();
    updateDashboard();
    showToast('✏️ Task updated!');
  });

  /* ── Delete Task ── */
  window.deleteTodo = function(id) {
    if (!confirm('Delete this task?')) return;
    todos = todos.filter(t => t.id !== id);
    save('td_todos', todos);
    renderTodos();
    updateDashboard();
    showToast('🗑️ Task deleted');
  };

  // ───────────────────────────────────────────────────────────
  // 13. PORTFOLIO
  // ───────────────────────────────────────────────────────────

  /* ── Portfolio Tab Switching ── */
  document.querySelectorAll('[data-ptab]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-ptab]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activePortfolioTab = tab.dataset.ptab;
      // Update the form title to match the active tab
      document.getElementById('portfolioFormTitle').textContent =
        'Add ' + activePortfolioTab.charAt(0).toUpperCase() + activePortfolioTab.slice(1, -1);
      renderPortfolio();
    });
  });

  /* ── Add Portfolio Item ── */
  document.getElementById('addPortfolioBtn').addEventListener('click', () => {
    const title = document.getElementById('portfolioTitle').value.trim();
    const desc  = document.getElementById('portfolioDesc').value.trim();
    const date  = document.getElementById('portfolioDate').value;
    const org   = document.getElementById('portfolioOrg').value.trim();

    if (!title) { showToast('⚠️ Please enter a title'); return; }

    const item = { id: uid(), type: activePortfolioTab, title, desc, date, org };
    portfolio.push(item);
    save('td_portfolio', portfolio);

    // Clear form
    ['portfolioTitle','portfolioDesc','portfolioDate','portfolioOrg']
      .forEach(id => document.getElementById(id).value = '');

    renderPortfolio();
    updateDashboard();
    showToast('🌟 Portfolio item added!');
  });

  /* ── Render Portfolio ── */
  function renderPortfolio() {
    const grid = document.getElementById('portfolioGrid');
    const items = portfolio.filter(p => p.type === activePortfolioTab);

    if (items.length === 0) {
      grid.innerHTML = `<p class="empty-message" style="grid-column:1/-1">
        No ${activePortfolioTab} added yet. Add your first one above!</p>`;
      return;
    }

    grid.innerHTML = items.map(item => `
      <div class="portfolio-card type-${item.type}">
        <div class="portfolio-card-header">
          <h3 class="portfolio-card-title">${escapeHtml(item.title)}</h3>
          <div class="portfolio-card-actions">
            <button class="icon-btn delete" onclick="deletePortfolio('${item.id}')" title="Delete">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
        ${item.desc ? `<p class="portfolio-card-desc">${escapeHtml(item.desc)}</p>` : ''}
        <div class="portfolio-card-footer">
          <span>${item.org ? '🏛 ' + escapeHtml(item.org) : ''}</span>
          <span>${item.date ? '📅 ' + formatShortDate(item.date) : ''}</span>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  }

  /* ── Delete Portfolio Item ── */
  window.deletePortfolio = function(id) {
    if (!confirm('Delete this portfolio item?')) return;
    portfolio = portfolio.filter(p => p.id !== id);
    save('td_portfolio', portfolio);
    renderPortfolio();
    updateDashboard();
    showToast('🗑️ Item deleted');
  };

  // ───────────────────────────────────────────────────────────
  // 14. LESSON PLANNER
  // ───────────────────────────────────────────────────────────

  /* ── Add Lesson ── */
  document.getElementById('addLessonBtn').addEventListener('click', () => {
    const subject   = document.getElementById('lessonSubject').value.trim();
    const topic     = document.getElementById('lessonTopic').value.trim();
    const date      = document.getElementById('lessonDate').value;
    const cls       = document.getElementById('lessonClass').value.trim();
    const objective = document.getElementById('lessonObjective').value.trim();

    if (!subject || !topic) { showToast('⚠️ Subject and Topic are required'); return; }

    const lesson = { id: uid(), subject, topic, date, cls, objective };
    lessons.push(lesson);
    save('td_lessons', lessons);

    // Clear form
    ['lessonSubject','lessonTopic','lessonDate','lessonClass','lessonObjective']
      .forEach(id => document.getElementById(id).value = '');

    renderLessons();
    updateDashboard();
    showToast('📚 Lesson added!');
  });

  /* ── Render Lessons ── */
  function renderLessons() {
    const container = document.getElementById('lessonList');

    // Sort lessons by date (earliest first)
    const sorted = [...lessons].sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(a.date) - new Date(b.date);
    });

    if (sorted.length === 0) {
      container.innerHTML = '<p class="empty-message">No lessons planned yet. Add your first lesson above!</p>';
      return;
    }

    container.innerHTML = sorted.map(lesson => {
      const { day, month } = splitDate(lesson.date);
      return `
        <div class="lesson-item">
          <!-- Date block on the left -->
          <div class="lesson-date-block">
            <div class="lesson-date-day">${day}</div>
            <div class="lesson-date-month">${month}</div>
          </div>

          <!-- Lesson details -->
          <div class="lesson-body">
            <p class="lesson-subject">${escapeHtml(lesson.subject)}</p>
            <p class="lesson-topic">${escapeHtml(lesson.topic)}</p>
            <p class="lesson-meta">
              ${lesson.cls ? '🏫 ' + escapeHtml(lesson.cls) : ''}
              ${lesson.objective ? ' · ' + escapeHtml(lesson.objective.substring(0, 80)) + (lesson.objective.length > 80 ? '…' : '') : ''}
            </p>
          </div>

          <!-- Delete button -->
          <div class="lesson-actions">
            <button class="icon-btn delete" onclick="deleteLesson('${lesson.id}')" title="Delete">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');

    lucide.createIcons();
  }

  /* ── Delete Lesson ── */
  window.deleteLesson = function(id) {
    if (!confirm('Delete this lesson?')) return;
    lessons = lessons.filter(l => l.id !== id);
    save('td_lessons', lessons);
    renderLessons();
    updateDashboard();
    showToast('🗑️ Lesson deleted');
  };

  // ───────────────────────────────────────────────────────────
  // 15. NOTES
  // ───────────────────────────────────────────────────────────

  /* ── Add Note ── */
  document.getElementById('addNoteBtn').addEventListener('click', () => {
    const title   = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const tag     = document.getElementById('noteTag').value.trim();
    const color   = document.getElementById('noteColor').value;

    if (!title || !content) { showToast('⚠️ Title and content are required'); return; }

    const note = { id: uid(), title, content, tag, color, createdAt: new Date().toISOString() };
    notes.push(note);
    save('td_notes', notes);

    // Clear form
    ['noteTitle','noteContent','noteTag'].forEach(id => document.getElementById(id).value = '');

    renderNotes();
    showToast('📝 Note saved!');
  });

  /* ── Render Notes ── */
  function renderNotes() {
    const grid = document.getElementById('notesGrid');

    if (notes.length === 0) {
      grid.innerHTML = '<p class="empty-message" style="grid-column:1/-1">No notes yet. Capture your first teaching idea above!</p>';
      return;
    }

    // Newest notes first
    const sorted = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    grid.innerHTML = sorted.map(note => `
      <div class="note-card color-${note.color}">
        <div class="note-card-header">
          <h3 class="note-card-title">${escapeHtml(note.title)}</h3>
          <div class="note-card-actions">
            <button class="icon-btn delete" onclick="deleteNote('${note.id}')" title="Delete">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
        <p class="note-card-content">${escapeHtml(note.content)}</p>
        <div class="note-card-footer">
          ${note.tag ? `<span class="note-tag">${escapeHtml(note.tag)}</span>` : '<span></span>'}
          <span>${formatShortDate(note.createdAt.split('T')[0])}</span>
        </div>
      </div>
    `).join('');

    lucide.createIcons();
  }

  /* ── Delete Note ── */
  window.deleteNote = function(id) {
    if (!confirm('Delete this note?')) return;
    notes = notes.filter(n => n.id !== id);
    save('td_notes', notes);
    renderNotes();
    showToast('🗑️ Note deleted');
  };

  // ───────────────────────────────────────────────────────────
  // 16. DASHBOARD UPDATES
  //     Called every time data changes to keep stats fresh
  // ───────────────────────────────────────────────────────────
  function updateDashboard() {
    const done    = todos.filter(t =>  t.completed).length;
    const pending = todos.filter(t => !t.completed).length;
    const total   = todos.length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    // Stat numbers
    document.getElementById('stat-done').textContent        = done;
    document.getElementById('stat-pending').textContent     = pending;
    document.getElementById('stat-lessons').textContent     = lessons.length;
    document.getElementById('stat-achievements').textContent =
      portfolio.filter(p => p.type === 'achievements').length;

    // Progress bar
    document.getElementById('progressPercent').textContent  = percent + '%';
    document.getElementById('progressBarFill').style.width  = percent + '%';
    document.getElementById('progressHint').textContent     =
      total === 0 ? 'Add tasks to start tracking your progress!' :
      percent === 100 ? '🎉 All tasks completed! Amazing work!' :
      `${done} of ${total} tasks completed. Keep going!`;

    // Upcoming tasks (first 5 pending, nearest due date first)
    const upcomingTasks = todos
      .filter(t => !t.completed)
      .sort((a, b) => {
        if (a.date && b.date) return new Date(a.date) - new Date(b.date);
        if (a.date) return -1;
        return 1;
      })
      .slice(0, 5);

    const taskList = document.getElementById('dashTodoList');
    if (upcomingTasks.length === 0) {
      taskList.innerHTML = '<li class="empty-state">No pending tasks 🎉</li>';
    } else {
      taskList.innerHTML = upcomingTasks.map(t => `
        <li>
          <span class="priority-badge priority-${t.priority}" style="margin-right:6px">${t.priority}</span>
          ${escapeHtml(t.text)}
          ${t.date ? `<span style="float:right;color:var(--text-muted);font-size:.8rem">${formatShortDate(t.date)}</span>` : ''}
        </li>
      `).join('');
    }

    // Upcoming lessons (next 5, nearest date first)
    const upcomingLessons = [...lessons]
      .filter(l => l.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);

    const lessonListEl = document.getElementById('dashLessonList');
    if (upcomingLessons.length === 0) {
      lessonListEl.innerHTML = '<li class="empty-state">No lessons planned yet</li>';
    } else {
      lessonListEl.innerHTML = upcomingLessons.map(l => `
        <li>
          <strong>${escapeHtml(l.subject)}</strong> – ${escapeHtml(l.topic)}
          <span style="float:right;color:var(--text-muted);font-size:.8rem">${formatShortDate(l.date)}</span>
        </li>
      `).join('');
    }
  }

  // ───────────────────────────────────────────────────────────
  // 17. SECURITY: ESCAPE HTML
  //     Prevents XSS by escaping user-entered text before
  //     inserting it into the DOM as HTML.
  // ───────────────────────────────────────────────────────────
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ───────────────────────────────────────────────────────────
  // 18. SET DEFAULT DATES
  //     Pre-fill date inputs with today's date for convenience
  // ───────────────────────────────────────────────────────────
  function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
    ['todoDate', 'portfolioDate', 'lessonDate'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.value) el.value = today;
    });
  }
  setDefaultDates();

  // ───────────────────────────────────────────────────────────
  // 19. INITIAL RENDER
  //     Render all sections when the app first loads
  // ───────────────────────────────────────────────────────────
  renderTodos();
  renderPortfolio();
  renderLessons();
  renderNotes();
  updateDashboard();

  // ───────────────────────────────────────────────────────────
  // 20. KEYBOARD SHORTCUT
  //     Press Escape to close any open modal
  // ───────────────────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    }
  });

  console.log('🍎 TeachDesk loaded successfully!');

}); // end DOMContentLoaded
