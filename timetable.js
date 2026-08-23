// timetable.js - Weekly Timetable & Planner logic
// Storage keys:
//   forteSyncClasses      -> [{ id, subject, day (0=Mon..6=Sun), start, end, room, color }]
//   forteSyncPlannerTasks -> [{ id, title, dueDate, dueTime, type, notes, done, createdAt }]

document.addEventListener('DOMContentLoaded', () => {
    const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const DAY_LABELS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    // ---------- Storage helpers ----------
    const getClasses = () => JSON.parse(localStorage.getItem('forteSyncClasses')) || [];
    const saveClasses = (list) => localStorage.setItem('forteSyncClasses', JSON.stringify(list));

    const getTasks = () => JSON.parse(localStorage.getItem('forteSyncPlannerTasks')) || [];
    const saveTasks = (list) => localStorage.setItem('forteSyncPlannerTasks', JSON.stringify(list));

    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

    const todayISO = () => new Date().toISOString().split('T')[0];

    const fmtTime = (t) => {
        if (!t) return '';
        const [h, m] = t.split(':');
        const hr = parseInt(h);
        const ampm = hr >= 12 ? 'PM' : 'AM';
        const hr12 = hr % 12 || 12;
        return `${hr12}:${m} ${ampm}`;
    };

    // Days-from-today, using local midnight comparisons
    const daysFromToday = (dateStr) => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const target = new Date(dateStr + 'T00:00:00');
        return Math.round((target - today) / (1000 * 60 * 60 * 24));
    };

    const dueLabel = (dateStr) => {
        const diff = daysFromToday(dateStr);
        if (diff < 0) return { text: `Overdue by ${Math.abs(diff)}d`, cls: 'overdue' };
        if (diff === 0) return { text: 'Due Today', cls: 'today' };
        if (diff === 1) return { text: 'Due Tomorrow', cls: 'soon' };
        if (diff <= 6) return { text: `Due in ${diff}d`, cls: 'soon' };
        const d = new Date(dateStr + 'T00:00:00');
        return { text: 'Due ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), cls: 'later' };
    };

    const refreshDashboardWidget = () => {
        if (typeof window.renderTodaySchedule === 'function') window.renderTodaySchedule();
    };

    // ==================================================================
    // WEEKLY TIMETABLE GRID
    // ==================================================================
    const gridBody = document.getElementById('tt-grid-body');
    const addClassBtn = document.getElementById('tt-add-class-btn');
    const classModal = document.getElementById('tt-class-modal');
    const classModalClose = document.getElementById('tt-class-modal-close');
    const cancelClassBtn = document.getElementById('tt-cancel-class-btn');
    const saveClassBtn = document.getElementById('tt-save-class-btn');
    const classSubjectInput = document.getElementById('tt-class-subject');
    const classDaySelect = document.getElementById('tt-class-day');
    const classStartInput = document.getElementById('tt-class-start');
    const classEndInput = document.getElementById('tt-class-end');
    const classRoomInput = document.getElementById('tt-class-room');
    const colorSwatches = document.getElementById('tt-color-swatches');
    let selectedColor = '#8b5cf6';

    if (colorSwatches) {
        colorSwatches.addEventListener('click', (e) => {
            const sw = e.target.closest('.tt-color-swatch');
            if (!sw) return;
            colorSwatches.querySelectorAll('.tt-color-swatch').forEach(s => s.classList.remove('tt-selected'));
            sw.classList.add('tt-selected');
            selectedColor = sw.getAttribute('data-color');
        });
    }

    const openClassModal = () => { if (classModal) classModal.style.display = 'flex'; };
    const closeClassModal = () => {
        if (!classModal) return;
        classModal.style.display = 'none';
        classSubjectInput.value = '';
        classRoomInput.value = '';
        classStartInput.value = '09:00';
        classEndInput.value = '';
        classDaySelect.value = '0';
        selectedColor = '#8b5cf6';
        if (colorSwatches) {
            colorSwatches.querySelectorAll('.tt-color-swatch').forEach((s, i) => s.classList.toggle('tt-selected', i === 0));
        }
    };

    if (addClassBtn) addClassBtn.addEventListener('click', openClassModal);
    if (classModalClose) classModalClose.addEventListener('click', closeClassModal);
    if (cancelClassBtn) cancelClassBtn.addEventListener('click', closeClassModal);
    if (classModal) {
        classModal.addEventListener('click', (e) => { if (e.target === classModal) closeClassModal(); });
    }

    const renderGrid = () => {
        if (!gridBody) return;
        const classes = getClasses();

        gridBody.innerHTML = '';

        if (classes.length === 0) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="8" style="text-align:center; padding:40px 10px; color:var(--text-muted); font-style:italic;">No classes added yet. Click "Add Class" to build your weekly timetable.</td>`;
            gridBody.appendChild(tr);
            return;
        }

        // Build one row per distinct start time, sorted chronologically
        const timeSlots = [...new Set(classes.map(c => c.start))].sort();
        const jsDayToday = (new Date().getDay() + 6) % 7;

        timeSlots.forEach(slot => {
            const tr = document.createElement('tr');

            const timeTd = document.createElement('td');
            timeTd.className = 'tt-time-cell';
            timeTd.textContent = fmtTime(slot);
            tr.appendChild(timeTd);

            for (let day = 0; day < 7; day++) {
                const td = document.createElement('td');
                td.className = 'tt-day-cell' + (day === jsDayToday ? ' tt-is-today' : '');

                const dayClasses = classes.filter(c => c.day === day && c.start === slot);
                dayClasses.forEach(c => {
                    const chip = document.createElement('div');
                    chip.className = 'tt-class-chip';
                    chip.style.background = c.color || '#8b5cf6';
                    chip.innerHTML = `
                        <button class="tt-chip-delete" data-id="${c.id}" title="Remove class"><i class="fa-solid fa-xmark"></i></button>
                        <strong>${c.subject}</strong>
                        <span>${fmtTime(c.start)}${c.end ? ' - ' + fmtTime(c.end) : ''}</span>
                        ${c.room ? `<span>${c.room}</span>` : ''}
                    `;
                    td.appendChild(chip);
                });

                tr.appendChild(td);
            }

            gridBody.appendChild(tr);
        });
    };

    if (saveClassBtn) {
        saveClassBtn.addEventListener('click', () => {
            const subject = classSubjectInput.value.trim();
            if (!subject) { classSubjectInput.focus(); return; }

            const classes = getClasses();
            classes.push({
                id: uid(),
                subject,
                day: parseInt(classDaySelect.value),
                start: classStartInput.value || '09:00',
                end: classEndInput.value || '',
                room: classRoomInput.value.trim(),
                color: selectedColor
            });
            saveClasses(classes);
            closeClassModal();
            renderGrid();
            renderCalendar();
            renderUpcoming();
            refreshDashboardWidget();
        });
    }

    if (gridBody) {
        gridBody.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.tt-chip-delete');
            if (!delBtn) return;
            const id = delBtn.getAttribute('data-id');
            const classes = getClasses().filter(c => c.id !== id);
            saveClasses(classes);
            renderGrid();
            renderCalendar();
            renderUpcoming();
            refreshDashboardWidget();
        });
    }

    // ==================================================================
    // PENDING WORK / TASKS
    // ==================================================================
    const taskTitleInput = document.getElementById('tt-task-title');
    const taskDateInput = document.getElementById('tt-task-date');
    const taskTimeInput = document.getElementById('tt-task-time');
    const taskTypeSelect = document.getElementById('tt-task-type');
    const taskNotesInput = document.getElementById('tt-task-notes');
    const addTaskBtn = document.getElementById('tt-add-task-btn');
    const taskListEl = document.getElementById('tt-task-list');

    if (taskDateInput) taskDateInput.value = todayISO();

    const renderTaskList = () => {
        if (!taskListEl) return;
        const tasks = getTasks();

        if (tasks.length === 0) {
            taskListEl.innerHTML = `<p class="tt-empty-note">No pending work yet — add something above, like "Prepare for DBMS test".</p>`;
            return;
        }

        // Sort: not-done first (by due date asc), done last (by due date desc)
        const sorted = [...tasks].sort((a, b) => {
            if (a.done !== b.done) return a.done ? 1 : -1;
            return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        });

        taskListEl.innerHTML = '';
        sorted.forEach((t) => {
            const idx = tasks.indexOf(t);
            const due = dueLabel(t.dueDate);
            const badgeCls = t.done ? 'done-badge' : due.cls;
            const badgeText = t.done ? 'Completed' : due.text;
            const isToday = !t.done && t.dueDate === todayISO();

            const item = document.createElement('div');
            item.className = 'tt-task-item' + (t.done ? ' tt-done' : '');
            item.innerHTML = `
                <input type="checkbox" class="tt-task-checkbox" data-idx="${idx}" ${t.done ? 'checked' : ''}>
                <div class="tt-task-body">
                    <h4>${t.title}</h4>
                    <div class="tt-task-meta">
                        <span class="tt-due-badge ${badgeCls}">${badgeText}</span>
                        <span class="tt-type-badge">${t.type}</span>
                        ${t.dueTime ? `<span style="font-size:11px; color:var(--text-muted);">${fmtTime(t.dueTime)}</span>` : ''}
                        ${isToday ? `<button class="tt-goal-btn" data-idx="${idx}" title="Add this to Today's Goals on the dashboard">+ Today's Goal</button>` : ''}
                    </div>
                    ${t.notes ? `<div class="tt-task-notes">${t.notes}</div>` : ''}
                </div>
                <div class="tt-task-actions">
                    <button class="tt-icon-action" data-idx="${idx}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            `;
            taskListEl.appendChild(item);
        });
    };

    if (addTaskBtn) {
        const handleAddTask = () => {
            const title = taskTitleInput.value.trim();
            if (!title) { taskTitleInput.focus(); return; }

            const tasks = getTasks();
            tasks.push({
                id: uid(),
                title,
                dueDate: taskDateInput.value || todayISO(),
                dueTime: taskTimeInput.value || '',
                type: taskTypeSelect.value,
                notes: taskNotesInput.value.trim(),
                done: false,
                createdAt: new Date().toISOString()
            });
            saveTasks(tasks);

            taskTitleInput.value = '';
            taskTimeInput.value = '';
            taskNotesInput.value = '';
            taskDateInput.value = todayISO();

            renderTaskList();
            renderUpcoming();
            renderCalendar();
            refreshDashboardWidget();
            if (window.addXP) window.addXP(5, 'Added planned work');
        };

        addTaskBtn.addEventListener('click', handleAddTask);
        taskTitleInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handleAddTask();
        });
    }

    if (taskListEl) {
        taskListEl.addEventListener('click', (e) => {
            const checkbox = e.target.closest('.tt-task-checkbox');
            const delBtn = e.target.closest('.tt-icon-action');
            const goalBtn = e.target.closest('.tt-goal-btn');

            if (checkbox) {
                const tasks = getTasks();
                const idx = parseInt(checkbox.getAttribute('data-idx'));
                if (tasks[idx]) {
                    tasks[idx].done = !tasks[idx].done;
                    saveTasks(tasks);
                    if (tasks[idx].done && window.addXP) window.addXP(10, 'Completed pending work');
                    renderTaskList();
                    renderUpcoming();
                    renderCalendar();
                    refreshDashboardWidget();
                }
            } else if (delBtn) {
                const tasks = getTasks();
                const idx = parseInt(delBtn.getAttribute('data-idx'));
                tasks.splice(idx, 1);
                saveTasks(tasks);
                renderTaskList();
                renderUpcoming();
                renderCalendar();
                refreshDashboardWidget();
            } else if (goalBtn) {
                const tasks = getTasks();
                const idx = parseInt(goalBtn.getAttribute('data-idx'));
                const task = tasks[idx];
                if (task) {
                    const store = JSON.parse(localStorage.getItem('forteSyncDailyGoals')) || {};
                    const key = todayISO();
                    const goals = store[key] || [];
                    goals.push({ text: task.title, done: false });
                    store[key] = goals;
                    localStorage.setItem('forteSyncDailyGoals', JSON.stringify(store));
                    if (typeof window.renderDailyGoals === 'function') window.renderDailyGoals();
                    goalBtn.textContent = 'Added ✓';
                    goalBtn.disabled = true;
                }
            }
        });
    }

    // ==================================================================
    // UPCOMING STRIP
    // ==================================================================
    const upcomingStrip = document.getElementById('tt-upcoming-strip');

    const nextClassOccurrence = (classDay) => {
        // Returns days-from-today (0-6) of the next occurrence of this weekday
        const jsDayToday = (new Date().getDay() + 6) % 7;
        let diff = classDay - jsDayToday;
        if (diff < 0) diff += 7;
        return diff;
    };

    const renderUpcoming = () => {
        if (!upcomingStrip) return;
        const classes = getClasses();
        const tasks = getTasks().filter(t => !t.done);

        const items = [];

        classes.forEach(c => {
            const diff = nextClassOccurrence(c.day);
            items.push({
                kind: 'class',
                sortKey: diff,
                title: c.subject,
                meta: `${DAY_LABELS_FULL[c.day]} • ${fmtTime(c.start)}${c.room ? ' • ' + c.room : ''}`,
                cls: 'tt-class'
            });
        });

        tasks.forEach(t => {
            const diff = daysFromToday(t.dueDate);
            const due = dueLabel(t.dueDate);
            items.push({
                kind: 'task',
                sortKey: diff,
                title: t.title,
                meta: `${due.text} • ${t.type}`,
                cls: due.cls
            });
        });

        items.sort((a, b) => a.sortKey - b.sortKey);
        const top = items.slice(0, 8);

        if (top.length === 0) {
            upcomingStrip.innerHTML = `<p class="tt-empty-note">Nothing coming up yet. Add a class or some pending work to get started.</p>`;
            return;
        }

        upcomingStrip.innerHTML = '';
        top.forEach(item => {
            const card = document.createElement('div');
            card.className = `tt-upcoming-card ${item.cls}`;
            card.innerHTML = `
                <div class="tt-upcoming-type">${item.kind === 'class' ? 'Class' : 'Work Due'}</div>
                <h4>${item.title}</h4>
                <p>${item.meta}</p>
            `;
            upcomingStrip.appendChild(card);
        });
    };

    // ==================================================================
    // CALENDAR
    // ==================================================================
    const calMonthLabel = document.getElementById('tt-cal-month-label');
    const calDaysEl = document.getElementById('tt-cal-days');
    const calPrevBtn = document.getElementById('tt-cal-prev');
    const calNextBtn = document.getElementById('tt-cal-next');
    const agendaTitle = document.getElementById('tt-agenda-title');
    const agendaList = document.getElementById('tt-agenda-list');

    let calViewDate = new Date(); calViewDate.setDate(1);
    let selectedDate = todayISO();

    const isoDate = (y, m, d) => {
        const dt = new Date(y, m, d);
        const mm = String(dt.getMonth() + 1).padStart(2, '0');
        const dd = String(dt.getDate()).padStart(2, '0');
        return `${dt.getFullYear()}-${mm}-${dd}`;
    };

    const renderAgenda = (dateStr) => {
        if (!agendaList) return;
        const d = new Date(dateStr + 'T00:00:00');
        const weekday = (d.getDay() + 6) % 7;

        agendaTitle.textContent = (dateStr === todayISO() ? "Today's Agenda — " : 'Agenda — ') +
            d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

        const classes = getClasses().filter(c => c.day === weekday).sort((a, b) => a.start.localeCompare(b.start));
        const tasks = getTasks().filter(t => t.dueDate === dateStr);

        agendaList.innerHTML = '';

        if (classes.length === 0 && tasks.length === 0) {
            agendaList.innerHTML = `<p class="tt-empty-note">Nothing scheduled this day.</p>`;
            return;
        }

        classes.forEach(c => {
            const row = document.createElement('div');
            row.className = 'tt-agenda-item';
            row.innerHTML = `<span class="tt-agenda-dot" style="background:${c.color || '#8b5cf6'};"></span> ${c.subject} — ${fmtTime(c.start)}${c.end ? ' - ' + fmtTime(c.end) : ''}`;
            agendaList.appendChild(row);
        });

        tasks.forEach(t => {
            const row = document.createElement('div');
            row.className = 'tt-agenda-item';
            row.innerHTML = `<span class="tt-agenda-dot" style="background:${t.done ? '#94a3b8' : '#ef4444'};"></span> ${t.title}${t.done ? ' (done)' : ''} — ${t.type}`;
            agendaList.appendChild(row);
        });
    };

    const renderCalendar = () => {
        if (!calDaysEl) return;
        const year = calViewDate.getFullYear();
        const month = calViewDate.getMonth();

        calMonthLabel.textContent = calViewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        const firstDay = new Date(year, month, 1);
        // Convert JS getDay (0=Sun) to Monday-start offset
        const leadingEmpty = (firstDay.getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const classes = getClasses();
        const tasks = getTasks();
        const weekdaysWithClasses = new Set(classes.map(c => c.day));

        calDaysEl.innerHTML = '';

        for (let i = 0; i < leadingEmpty; i++) {
            const empty = document.createElement('div');
            empty.className = 'tt-cal-day tt-empty';
            calDaysEl.appendChild(empty);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = isoDate(year, month, day);
            const weekday = (new Date(year, month, day).getDay() + 6) % 7;

            const cell = document.createElement('div');
            cell.className = 'tt-cal-day';
            if (dateStr === todayISO()) cell.classList.add('tt-cal-today');
            if (dateStr === selectedDate) cell.classList.add('tt-cal-selected');
            cell.setAttribute('data-date', dateStr);

            const hasClass = weekdaysWithClasses.has(weekday);
            const dueTasks = tasks.filter(t => t.dueDate === dateStr && !t.done);
            const hasTask = dueTasks.length > 0;

            let dotsHtml = '';
            if (hasClass || hasTask) {
                dotsHtml = '<div class="tt-cal-dots">';
                if (hasClass) dotsHtml += '<span class="tt-cal-dot" style="background:#8b5cf6;"></span>';
                if (hasTask) dotsHtml += '<span class="tt-cal-dot" style="background:#ef4444;"></span>';
                dotsHtml += '</div>';
            }

            cell.innerHTML = `<span>${day}</span>${dotsHtml}`;
            calDaysEl.appendChild(cell);
        }

        renderAgenda(selectedDate);
    };

    if (calDaysEl) {
        calDaysEl.addEventListener('click', (e) => {
            const cell = e.target.closest('.tt-cal-day:not(.tt-empty)');
            if (!cell) return;
            selectedDate = cell.getAttribute('data-date');
            renderCalendar();
        });
    }

    if (calPrevBtn) {
        calPrevBtn.addEventListener('click', () => {
            calViewDate.setMonth(calViewDate.getMonth() - 1);
            renderCalendar();
        });
    }

    if (calNextBtn) {
        calNextBtn.addEventListener('click', () => {
            calViewDate.setMonth(calViewDate.getMonth() + 1);
            renderCalendar();
        });
    }

    // ==================================================================
    // INIT
    // ==================================================================
    renderGrid();
    renderTaskList();
    renderUpcoming();
    renderCalendar();
});
