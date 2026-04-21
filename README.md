# 🍎 TeachDesk — Teacher Portfolio & Planner

A clean, beginner-friendly web application for teachers to manage daily tasks, lesson plans, portfolio achievements, and teaching notes — all stored locally in the browser with zero backend required.

---

## 🖼️ Screenshots

> _Add screenshots here after deploying. Use `Ctrl+Shift+S` / `Cmd+Shift+4` to capture._

| Dashboard | To-Do List | Lesson Planner |
|-----------|------------|----------------|
| _(screenshot)_ | _(screenshot)_ | _(screenshot)_ |

---

## ✨ Features

### 📊 Dashboard
- Personalised greeting based on time of day
- Live stat cards: Tasks Done, Pending, Lessons, Achievements
- Visual progress bar showing % of tasks completed
- Quick-view panels for upcoming tasks and lessons

### ✅ To-Do List
- Add tasks with description, due date, and priority (Low / Medium / High)
- Mark tasks complete with a single click
- Edit or delete tasks at any time
- Filter by: All, Pending, Completed, High / Medium / Low priority
- Tasks sorted by due date automatically

### 🏆 Portfolio
- Three categories: Achievements, Certifications, Projects
- Each item stores: title, description, date, and issuing organisation
- Colour-coded cards with accent headers per category
- Switch between categories using tab buttons

### 📚 Lesson Planner
- Add lessons with Subject, Topic, Date, Class/Grade, and Learning Objective
- Lessons displayed as visually distinct cards with date blocks
- Automatically sorted by date (nearest first)
- Dashboard preview of upcoming lessons

### 📝 Notes
- Quick-capture teaching ideas with title, content, and tag
- Four card colour options: Yellow, Teal, Rose, Violet
- Newest notes shown first

### 🎨 Design & UX
- Warm editorial design using **Fraunces** + **DM Sans** fonts
- Fully responsive — works on desktop, tablet, and mobile
- Smooth CSS animations (hover, page transitions, progress bar)
- Toast notifications for all actions
- Keyboard shortcut: `Esc` closes any open modal
- Editable teacher profile (name + role) stored persistently

---

## 🗂️ Project Structure

```
teacher-portfolio/
├── index.html      ← App structure and all page sections
├── style.css       ← All styling, layout, and animations
├── script.js       ← App logic, data management, LocalStorage
└── README.md       ← This file
```

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Styling, Grid, Flexbox, animations, CSS Variables |
| Vanilla JavaScript (ES6+) | App logic, DOM manipulation, LocalStorage |
| [Lucide Icons](https://lucide.dev) | Clean SVG icon set (loaded via CDN) |
| [Google Fonts](https://fonts.google.com) | Fraunces + DM Sans typefaces |
| LocalStorage API | Persistent data storage (no server needed) |

---

## 🚀 Getting Started (Run Locally)

1. **Download or clone** this repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/teacher-portfolio.git
   cd teacher-portfolio
   ```

2. **Open the app** — simply double-click `index.html` or drag it into any browser.

   _No build step, no npm, no server needed!_

---

## 🌐 Deploy on GitHub Pages

1. Push your project to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: TeachDesk app"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/teacher-portfolio.git
   git push -u origin main
   ```

2. Go to your repo on GitHub → **Settings** → **Pages**

3. Under **Source**, select:
   - Branch: `main`
   - Folder: `/ (root)`

4. Click **Save**. Your app will be live at:
   ```
   https://YOUR-USERNAME.github.io/teacher-portfolio/
   ```

   > ⏱ It may take 1–2 minutes for the page to go live.

---

## 💾 Data Storage

All data is saved in your browser's **LocalStorage**. This means:
- ✅ Data persists after closing and reopening the browser
- ✅ No login or internet connection required after first load
- ⚠️ Data is stored per-browser/per-device (not synced across devices)
- ⚠️ Clearing browser data will erase app data

**LocalStorage keys used:**
| Key | Data |
|-----|------|
| `td_todos` | To-do tasks array |
| `td_portfolio` | Portfolio items array |
| `td_lessons` | Lesson plans array |
| `td_notes` | Notes array |
| `td_profile` | Teacher name and role |

---

## 🧑‍💻 For Beginners — How to Customise

- **Change accent colour**: Edit `--teal` in the `:root` block in `style.css`
- **Add more priority levels**: Extend the `<select>` in `index.html` and add a CSS class in `style.css`
- **Add more portfolio categories**: Add a `[data-ptab]` button in HTML and handle it in the JS filter
- **Change fonts**: Replace the Google Fonts `<link>` in `index.html` and update `font-family` in CSS

---

## 📄 License

MIT License — free to use, modify, and share.

---

## 🙌 Acknowledgements

- Icons by [Lucide](https://lucide.dev)
- Fonts by [Google Fonts](https://fonts.google.com)
- Built as a beginner GitHub portfolio project
