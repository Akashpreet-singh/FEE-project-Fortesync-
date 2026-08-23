// Authentication Check: Redirect to login if no user is found in localStorage
let currentUserStr = localStorage.getItem('forteSyncCurrentUser');
const isLocalFile = window.location.protocol === 'file:';

if (!currentUserStr) {
    if (isLocalFile) {
        // Automatically inject a Guest User for offline sharing without a server
        const guestUser = {
            name: 'Local Guest',
            email: 'guest@student.hub',
            target: 'Explorer',
            role: 'Guest Profile'
        };
        try {
            localStorage.setItem('forteSyncCurrentUser', JSON.stringify(guestUser));
        } catch(e) { console.warn("Local storage blocked"); }
        currentUserStr = JSON.stringify(guestUser);
    } else {
        window.location.href = 'login.html';
    }
}

// Theme Check: Apply theme as early as possible
const savedTheme = localStorage.getItem('forteSyncTheme') || 'light';
if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
}

// Background Check: Apply custom background
const savedBg = localStorage.getItem('forteSyncBg');
if (savedBg) {
    const bgStyle = document.createElement('style');
    bgStyle.textContent = `
        body {
            background-image: url('${savedBg}') !important;
            background-size: cover !important;
            background-position: center !important;
            background-attachment: fixed !important;
        }
        .main-content {
            background-color: var(--bg-app) !important;
            opacity: 0.85;
            backdrop-filter: blur(16px);
        }
        .sidebar {
            background-color: var(--sidebar-bg) !important;
            opacity: 0.9;
            backdrop-filter: blur(16px);
        }
    `;
    document.head.appendChild(bgStyle);
}

document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        const themeIcon = themeToggleBtn.querySelector('i');
        // Initial icon setup
        if (savedTheme === 'dark') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        }

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            if (newTheme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'dark');
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
            } else {
                document.documentElement.removeAttribute('data-theme');
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
            }
            localStorage.setItem('forteSyncTheme', newTheme);
        });
    }

    // Custom Background Settings Modal Logic
    const settingsBtns = document.querySelectorAll('button[title="Settings"]');
    if (settingsBtns.length > 0) {
        const modalHtml = `
            <div id="fs-settings-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:10000; justify-content:center; align-items:center; backdrop-filter:blur(4px);">
                <div class="card" style="width: 320px; background: var(--bg-card); padding: 24px; position:relative; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
                    <button id="close-settings" style="position:absolute; top:12px; right:16px; background:transparent; border:none; cursor:pointer; color:var(--text-muted); font-size:16px;"><i class="fa-solid fa-xmark"></i></button>
                    <h3 style="margin-bottom:16px; font-size:18px;"><i class="fa-solid fa-gear" style="color:var(--accent-purple); margin-right:8px;"></i> Settings</h3>
                    
                    <p style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">Custom Background URL:</p>
                    <input type="text" id="bg-url-input" placeholder="https://example.com/image.jpg" style="width:100%; padding:10px 12px; margin-bottom:16px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;" autocomplete="off">
                    
                    <p style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">Spotify Playlist Link:</p>
                    <input type="text" id="spotify-url-input" placeholder="https://open.spotify.com/playlist/..." style="width:100%; padding:10px 12px; margin-bottom:16px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;" autocomplete="off">
                    
                    <button id="save-bg-btn" style="width:100%; padding:12px; background:linear-gradient(135deg, #a855f7, #8b5cf6); color:white; border:none; border-radius:10px; font-weight:600; cursor:pointer; margin-bottom:8px; box-shadow:0 4px 12px rgba(139,92,246,0.2);">Save Settings</button>
                    <button id="clear-bg-btn" style="width:100%; padding:10px; background:transparent; border:1px solid var(--border-color); color:var(--text-primary); border-radius:10px; font-weight:600; cursor:pointer;">Reset to Default</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const modal = document.getElementById('fs-settings-modal');
        const closeBtn = document.getElementById('close-settings');
        const saveBtn = document.getElementById('save-bg-btn');
        const clearBtn = document.getElementById('clear-bg-btn');
        const urlInput = document.getElementById('bg-url-input');
        const spotifyInput = document.getElementById('spotify-url-input');

        settingsBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                urlInput.value = localStorage.getItem('forteSyncBg') || '';
                spotifyInput.value = localStorage.getItem('forteSyncSpotifyLink') || '';
                modal.style.display = 'flex';
            });
        });

        closeBtn.addEventListener('click', () => modal.style.display = 'none');
        
        saveBtn.addEventListener('click', () => {
            if (urlInput.value.trim() !== '') {
                localStorage.setItem('forteSyncBg', urlInput.value.trim());
            } else {
                localStorage.removeItem('forteSyncBg');
            }
            if (spotifyInput.value.trim() !== '') {
                localStorage.setItem('forteSyncSpotifyLink', spotifyInput.value.trim());
            } else {
                localStorage.removeItem('forteSyncSpotifyLink');
            }
            window.location.reload();
        });

        clearBtn.addEventListener('click', () => {
            localStorage.removeItem('forteSyncBg');
            localStorage.removeItem('forteSyncSpotifyLink');
            window.location.reload();
        });
    }
    
    // --- Spotify Integration Logic ---
    const savedSpotify = localStorage.getItem('forteSyncSpotifyLink');
    if (savedSpotify) {
        // Convert regular link to embed link if needed
        let embedUrl = savedSpotify;
        if (embedUrl.includes('open.spotify.com') && !embedUrl.includes('/embed/')) {
            const parts = embedUrl.split('open.spotify.com/');
            const path = parts[1].split('?')[0]; // Strip query params like ?si=xxxx
            embedUrl = `https://open.spotify.com/embed/${path}`;
        }
        
        // Find music players to replace
        const players = document.querySelectorAll('.music-player');
        players.forEach(player => {
            player.style.padding = '0';
            player.style.background = 'transparent';
            player.style.minHeight = '152px';
            player.innerHTML = `<iframe style="border-radius:16px; width:100%; height:100%; min-height:152px; border:none; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" src="${embedUrl}?utm_source=generator&theme=0" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
        });
    }

    // Update user info in the header if we are logged in
    let displayName = 'user';
    if (currentUserStr) {
        try {
            const user = JSON.parse(currentUserStr);
            const userNameEl = document.querySelector('.user-name');
            const goalTitleEl = document.querySelector('.goal-title');
            const roleEl = document.querySelector('.user-role');
            const avatars = document.querySelectorAll('.user-avatar');
            
            if (user.name) {
                displayName = user.name.split(' ')[0];
            }

            if (userNameEl && user.name) {
                userNameEl.textContent = user.name;
            }
            if (goalTitleEl && user.target) {
                goalTitleEl.textContent = user.target;
            }
            if (roleEl && user.role) {
                roleEl.textContent = user.role;
            }
            if (user.avatar) {
                avatars.forEach(av => av.src = user.avatar);
            }
        } catch(e) { console.error("Error parsing user data", e); }
    }

    const greetingTextEl = document.getElementById('greeting-text');
    if (greetingTextEl) {
        greetingTextEl.textContent = `Welcome back, ${displayName}!`;
    }
    
    // Global Student Leveling System
    window.forteSyncXP = parseInt(localStorage.getItem('forteSyncXP')) || 0;
    
    const updateXPUI = () => {
        const level = Math.floor(window.forteSyncXP / 100) + 1;
        const currentXP = window.forteSyncXP % 100;
        
        const badgeEl = document.getElementById('user-level-badge');
        const textEl = document.getElementById('user-xp-text');
        
        if (badgeEl) badgeEl.innerText = `Lv. ${level}`;
        if (textEl) textEl.innerText = `${currentXP} / 100 XP`;
    };

    window.addXP = (amount, reason = '') => {
        const oldLevel = Math.floor(window.forteSyncXP / 100) + 1;
        window.forteSyncXP += amount;
        localStorage.setItem('forteSyncXP', window.forteSyncXP);
        const newLevel = Math.floor(window.forteSyncXP / 100) + 1;
        
        updateXPUI();
        
        // Show floating +XP toast
        const toast = document.createElement('div');
        toast.style.cssText = `position:fixed; bottom:30px; right:30px; background:linear-gradient(135deg, var(--accent-yellow), #f59e0b); color:white; padding:12px 20px; border-radius:30px; font-weight:700; font-size:14px; box-shadow:0 10px 25px rgba(245,158,11,0.3); z-index:10000; animation: slideUpFade 3s forwards; pointer-events:none;`;
        toast.innerHTML = `<i class="fa-solid fa-bolt"></i> +${amount} XP ${reason ? '<span style="font-weight:400; opacity:0.9;">(' + reason + ')</span>' : ''}`;
        document.body.appendChild(toast);
        
        if (newLevel > oldLevel) {
            setTimeout(() => {
                const levelToast = document.createElement('div');
                levelToast.style.cssText = `position:fixed; bottom:80px; right:30px; background:linear-gradient(135deg, var(--accent-purple), #8b5cf6); color:white; padding:12px 20px; border-radius:30px; font-weight:700; font-size:14px; box-shadow:0 10px 25px rgba(139,92,246,0.3); z-index:10000; animation: slideUpFade 4s forwards; pointer-events:none;`;
                levelToast.innerHTML = `<i class="fa-solid fa-arrow-up-right-dots"></i> Level Up! You are now Level ${newLevel} 🎉`;
                document.body.appendChild(levelToast);
                setTimeout(() => levelToast.remove(), 4000);
            }, 500);
        }
        
        setTimeout(() => toast.remove(), 3000);
    };

    if (!document.getElementById('xp-animations')) {
        const style = document.createElement('style');
        style.id = 'xp-animations';
        style.innerHTML = `
            @keyframes slideUpFade {
                0% { transform: translateY(50px); opacity: 0; }
                10% { transform: translateY(0); opacity: 1; }
                80% { transform: translateY(0); opacity: 1; }
                100% { transform: translateY(-20px); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }

    updateXPUI();

    // XP Info Modal HTML
    const xpModalHtml = `
        <div id="xp-info-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; align-items:center; justify-content:center; backdrop-filter:blur(4px);">
            <div class="card" style="width: 100%; max-width: 400px; padding: 24px; position:relative; background:var(--bg-card);">
                <button id="close-xp-modal" style="position:absolute; right:16px; top:16px; background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:18px;"><i class="fa-solid fa-xmark"></i></button>
                
                <div style="text-align: center; margin-bottom: 24px;">
                    <div style="width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, var(--accent-purple), #8b5cf6); color: white; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 800; margin: 0 auto 12px;">
                        <span id="modal-level-display">1</span>
                    </div>
                    <h3 style="color:var(--text-primary); margin-bottom:4px;">Student Level</h3>
                    <p style="color:var(--text-secondary); font-size: 14px;">Earn XP to level up! (100 XP = 1 Level)</p>
                </div>
                
                <h4 style="margin-bottom: 12px; font-size: 14px; color: var(--text-primary); border-bottom: 1px solid var(--border-color); padding-bottom: 8px;">How to earn XP:</h4>
                <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px;">
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-check-circle" style="color: var(--accent-green); margin-right: 8px;"></i> Create a Task</span>
                        <strong style="color: var(--accent-yellow);">+15 XP</strong>
                    </li>
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-fire" style="color: var(--accent-red); margin-right: 8px;"></i> Log a Study Streak Day</span>
                        <strong style="color: var(--accent-yellow);">+20 XP</strong>
                    </li>
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-list-check" style="color: var(--accent-green); margin-right: 8px;"></i> Complete a Daily Goal</span>
                        <strong style="color: var(--accent-yellow);">+5 XP</strong>
                    </li>
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-layer-group" style="color: var(--accent-purple); margin-right: 8px;"></i> Answer a Quiz Question Right</span>
                        <strong style="color: var(--accent-yellow);">+10 XP</strong>
                    </li>
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-note-sticky" style="color: var(--accent-blue); margin-right: 8px;"></i> Save a Quick Note</span>
                        <strong style="color: var(--accent-yellow);">+10 XP</strong>
                    </li>
                    <li style="display: flex; justify-content: space-between; font-size: 14px;">
                        <span style="color: var(--text-secondary);"><i class="fa-solid fa-calculator" style="color: var(--accent-purple); margin-right: 8px;"></i> Save GPA / Academic Progress</span>
                        <strong style="color: var(--accent-yellow);">+25 XP</strong>
                    </li>
                </ul>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', xpModalHtml);

    const xpModal = document.getElementById('xp-info-modal');
    const closeXpModalBtn = document.getElementById('close-xp-modal');
    const profileBtn = document.getElementById('edit-profile-btn');
    const modalLevelDisplay = document.getElementById('modal-level-display');

    if (profileBtn) {
        profileBtn.addEventListener('click', () => {
            const level = Math.floor(window.forteSyncXP / 100) + 1;
            modalLevelDisplay.innerText = level;
            xpModal.style.display = 'flex';
        });
    }

    if (closeXpModalBtn) {
        closeXpModalBtn.addEventListener('click', () => {
            xpModal.style.display = 'none';
        });
    }
    
    // Global Create Task Button Logic
    const globalTaskBtns = document.querySelectorAll('.create-task-btn');
    
    // Create global task modal
    const taskModalHtml = `
        <div id="global-task-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; align-items:center; justify-content:center; backdrop-filter:blur(4px);">
            <div class="card" style="width: 100%; max-width: 400px; padding: 24px; position:relative;">
                <button id="close-global-task" style="position:absolute; right:16px; top:16px; background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:18px;"><i class="fa-solid fa-xmark"></i></button>
                <h3 style="margin-bottom: 20px; color:var(--text-primary);"><i class="fa-solid fa-plus-circle" style="color:var(--accent-blue);"></i> Create New Task</h3>
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    <input type="text" id="g-task-name" placeholder="Task name..." style="padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; font-family: inherit; background:var(--bg-app); color:var(--text-primary);">
                    <div style="display: flex; gap: 10px;">
                        <input type="date" id="g-task-date" title="Due date" style="flex:1; padding:10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                        <input type="time" id="g-task-time" title="Due time" style="flex:1; padding:10px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                    </div>
                    <input type="text" id="g-task-priority" placeholder="Priority (e.g. Urgent, Medium, Low)" style="padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; font-family: inherit; background:var(--bg-app); color:var(--text-primary);">
                    <button id="save-global-task" class="btn-primary" style="padding: 12px; border-radius: 8px; font-weight: 600; cursor:pointer;">Save Task</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', taskModalHtml);
    
    const globalTaskModal = document.getElementById('global-task-modal');
    const closeTaskModal = document.getElementById('close-global-task');
    const saveTaskBtn = document.getElementById('save-global-task');
    const gTaskName = document.getElementById('g-task-name');
    const gTaskDate = document.getElementById('g-task-date');
    const gTaskTime = document.getElementById('g-task-time');
    const gTaskPriority = document.getElementById('g-task-priority');

    if (gTaskDate) {
        gTaskDate.value = new Date().toISOString().split('T')[0];
    }

    const closeAndClearModal = () => {
        globalTaskModal.style.display = 'none';
        gTaskName.value = '';
        if(gTaskDate) gTaskDate.value = new Date().toISOString().split('T')[0];
        gTaskTime.value = '';
        gTaskPriority.value = '';
    };

    closeTaskModal.addEventListener('click', closeAndClearModal);

    saveTaskBtn.addEventListener('click', () => {
        const taskName = gTaskName.value.trim();
        if (!taskName) {
            gTaskName.focus();
            return;
        }

        let dueText = 'No due date';
        if (gTaskDate && gTaskDate.value) {
            const dateObj = new Date(gTaskDate.value + 'T00:00:00');
            const today = new Date(); today.setHours(0,0,0,0);
            const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
            const diffDays = Math.ceil((dateObj - today) / (1000*60*60*24));

            if (diffDays === 0) dueText = 'Due Today';
            else if (diffDays === 1) dueText = 'Due Tomorrow';
            else if (diffDays > 1 && diffDays <= 7) dueText = 'Due ' + dateObj.toLocaleDateString('en-US', { weekday: 'long' });
            else dueText = 'Due ' + dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
        if (gTaskTime && gTaskTime.value) {
            const [h, m] = gTaskTime.value.split(':');
            const hr = parseInt(h);
            const ampm = hr >= 12 ? 'PM' : 'AM';
            const hr12 = hr % 12 || 12;
            dueText += `, ${hr12}:${m} ${ampm}`;
        }

        const priority = (gTaskPriority && gTaskPriority.value.trim()) || 'New';
        const prioLower = priority.toLowerCase();

        let dotColor = 'blue';
        let badgeClass = 'drafting';
        if (prioLower.includes('urgent') || prioLower.includes('critical') || prioLower.includes('asap')) {
            dotColor = 'red'; badgeClass = 'high-priority';
        } else if (prioLower.includes('important') || prioLower.includes('moderate') || prioLower.includes('medium')) {
            dotColor = 'yellow'; badgeClass = 'medium';
        } else if (prioLower.includes('low') || prioLower.includes('chill') || prioLower.includes('optional')) {
            dotColor = 'green'; badgeClass = 'drafting';
        }

        const tasks = JSON.parse(localStorage.getItem('forteSyncTasks')) || [
            {name: "Operating Systems Assignment", dueText: "Due Tomorrow, 11:59 PM", priority: "Urgent", badgeClass: "high-priority", dotColor: "red"},
            {name: "Read Ch 4: Biology", dueText: "Due Wednesday", priority: "Moderate", badgeClass: "medium", dotColor: "yellow"},
            {name: "Group Project Meeting", dueText: "Friday at 4:00 PM", priority: "Scheduled", badgeClass: "drafting", dotColor: "green"}
        ];
        
        tasks.unshift({
            name: taskName,
            dueText: dueText,
            priority: priority,
            badgeClass: badgeClass,
            dotColor: dotColor
        });
        localStorage.setItem('forteSyncTasks', JSON.stringify(tasks));

        if (typeof window.renderTasks === 'function') {
            window.renderTasks();
        } else {
            alert(`Task "${taskName}" was added successfully! (It will appear on your Dashboard)`);
        }
        
        closeAndClearModal();
        if (window.addXP) window.addXP(15, 'Created a new task');
    });

    globalTaskBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            globalTaskModal.style.display = 'flex';
            gTaskName.focus();
        });
    });

    // Quick Admin Portal switch
    const quickAdminBtns = document.querySelectorAll('#quick-admin-btn');
    quickAdminBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (localStorage.getItem('forteSyncAdminAuth') === 'true') {
                window.location.href = 'admin.html';
            } else {
                const expectedPass = localStorage.getItem('forteSyncAdminPass') || 'admin@123';
                const pass = prompt('Admin Access Restricted. Enter Owner Password:');
                if (pass === expectedPass) {
                    localStorage.setItem('forteSyncAdminAuth', 'true');
                    window.location.href = 'admin.html';
                } else if (pass !== null) {
                    alert('Invalid owner password.');
                }
            }
        });
    });

    // --- Edit Profile Modal ---
    const editProfileBtn = document.getElementById('edit-profile-btn');
    if (editProfileBtn) {
        // Create modal
        const profileModal = document.createElement('div');
        profileModal.id = 'fs-profile-modal';
        profileModal.style.cssText = 'display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:10000; justify-content:center; align-items:center; backdrop-filter:blur(4px);';
        
        profileModal.innerHTML = `
            <div class="card" style="width: 350px; background: var(--bg-card); padding: 24px; position:relative; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
                <button id="close-profile-modal" style="position:absolute; top:12px; right:16px; background:transparent; border:none; cursor:pointer; color:var(--text-muted); font-size:16px;"><i class="fa-solid fa-xmark"></i></button>
                <h3 style="margin-bottom:16px; font-size:18px;"><i class="fa-solid fa-user-pen" style="color:var(--accent-blue); margin-right:8px;"></i> Edit Profile</h3>
                
                <p style="font-size:12px; color:var(--text-secondary); margin-bottom:4px;">Full Name</p>
                <input type="text" id="prof-name" placeholder="E.g. Alex Johnson" style="width:100%; padding:10px; margin-bottom:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                
                <p style="font-size:12px; color:var(--text-secondary); margin-bottom:4px;">Qualification / Role</p>
                <input type="text" id="prof-role" placeholder="E.g. Junior • Computer Science" style="width:100%; padding:10px; margin-bottom:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                
                <p style="font-size:12px; color:var(--text-secondary); margin-bottom:4px;">Career Target</p>
                <input type="text" id="prof-target" placeholder="E.g. AI Engineer" style="width:100%; padding:10px; margin-bottom:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                
                <p style="font-size:12px; color:var(--text-secondary); margin-bottom:4px;">Profile Picture</p>
                <div style="display:flex; align-items:center; gap:12px; margin-bottom:6px;">
                    <img id="prof-avatar-preview" src="https://i.pravatar.cc/150?img=11" alt="Preview" style="width:50px; height:50px; border-radius:50%; object-fit:cover; border:2px solid var(--border-color);">
                    <label style="flex:1; padding:10px; border-radius:8px; border:1px dashed var(--border-color); background:var(--bg-app); color:var(--accent-blue); font-size:12px; font-weight:600; text-align:center; cursor:pointer;">
                        <i class="fa-solid fa-camera" style="margin-right:4px;"></i> Upload Photo
                        <input type="file" id="prof-avatar-file" accept="image/*" style="display:none;">
                    </label>
                </div>
                <p style="font-size:10px; color:var(--text-muted); margin-bottom:4px;">Or paste image URL:</p>
                <input type="text" id="prof-avatar" placeholder="https://i.pravatar.cc/150?img=11" style="width:100%; padding:10px; margin-bottom:20px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); color:var(--text-primary); font-family:inherit;">
                
                <div style="display:flex; gap:10px;">
                    <button id="save-profile-btn" style="flex:1; padding:12px; background:linear-gradient(135deg, #3b82f6, #2563eb); color:white; border:none; border-radius:10px; font-weight:600; cursor:pointer; box-shadow: 0 4px 12px rgba(59,130,246,0.3);">Save Profile</button>
                    <button id="logout-profile-btn" style="flex:1; padding:12px; background:rgba(239,68,68,0.1); color:#ef4444; border:1px solid rgba(239,68,68,0.2); border-radius:10px; font-weight:600; cursor:pointer; transition:background 0.2s;"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</button>
                </div>
            </div>
        `;
        document.body.appendChild(profileModal);
        
        const closeBtn = document.getElementById('close-profile-modal');
        const saveBtn = document.getElementById('save-profile-btn');
        const logoutBtn = document.getElementById('logout-profile-btn');
        const iName = document.getElementById('prof-name');
        const iRole = document.getElementById('prof-role');
        const iTarget = document.getElementById('prof-target');
        const iAvatar = document.getElementById('prof-avatar');
        const iAvatarFile = document.getElementById('prof-avatar-file');
        const iAvatarPreview = document.getElementById('prof-avatar-preview');

        // File upload handler — converts to base64 data URL
        if (iAvatarFile) {
            iAvatarFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file && file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const dataUrl = ev.target.result;
                        if (iAvatarPreview) iAvatarPreview.src = dataUrl;
                        if (iAvatar) iAvatar.value = dataUrl;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
        
        editProfileBtn.addEventListener('click', () => {
            const user = JSON.parse(localStorage.getItem('forteSyncCurrentUser')) || {};
            iName.value = user.name || 'Alex Johnson';
            iRole.value = user.role || 'Junior • Computer Science';
            iTarget.value = user.target || 'AI/Machine Learning Engineer';
            iAvatar.value = user.avatar || 'https://i.pravatar.cc/150?img=11';
            if (iAvatarPreview) iAvatarPreview.src = user.avatar || 'https://i.pravatar.cc/150?img=11';
            profileModal.style.display = 'flex';
        });
        
        closeBtn.addEventListener('click', () => profileModal.style.display = 'none');
        
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('forteSyncCurrentUser');
            localStorage.removeItem('forteSyncAdminAuth');
            window.location.href = 'login.html';
        });
        
        saveBtn.addEventListener('click', () => {
            let userStr = localStorage.getItem('forteSyncCurrentUser');
            if (userStr) {
                let user = JSON.parse(userStr);
                user.name = iName.value.trim();
                user.role = iRole.value.trim();
                user.target = iTarget.value.trim();
                user.avatar = iAvatar.value.trim() || 'https://i.pravatar.cc/150?img=11';
                
                // Update current user
                localStorage.setItem('forteSyncCurrentUser', JSON.stringify(user));
                
                // Update in all users mock DB
                let users = JSON.parse(localStorage.getItem('forteSyncUsers')) || {};
                if (user.email && users[user.email]) {
                    users[user.email].name = user.name;
                    users[user.email].target = user.target;
                    localStorage.setItem('forteSyncUsers', JSON.stringify(users));
                }
                
                // Reload to reflect changes globally
                window.location.reload();
            } else {
                alert("Please log in to edit your profile.");
                profileModal.style.display = 'none';
            }
        });
    }



    /* --- 3. Expense Tracker Interactions --- */
    const addExpenseBtn = document.getElementById('add-expense-btn');
    const expenseNameInput = document.getElementById('expense-name');
    const expenseAmountInput = document.getElementById('expense-amount');
    const expenseTypeSelect = document.getElementById('expense-type');
    const expenseCategorySelect = document.getElementById('expense-category');
    const expenseDateInput = document.getElementById('expense-date');
    const transactionsContainer = document.getElementById('transactions-container');

    if (expenseTypeSelect && expenseCategorySelect) {
        expenseTypeSelect.addEventListener('change', () => {
            if (expenseTypeSelect.value === 'income') {
                expenseCategorySelect.style.display = 'none';
            } else {
                expenseCategorySelect.style.display = '';
            }
        });
        
        if (expenseTypeSelect.value === 'income') {
            expenseCategorySelect.style.display = 'none';
        }
    }

    // --- localStorage helpers for transactions ---
    const TXN_KEY = 'forteSyncTransactions';

    // Default seed transactions (shown on first load)
    const defaultTransactions = [
        { name: 'Coffee Shop',        amount: 4.50,   type: 'expense',  category: 'food',          date: '2026-04-27' },
        { name: 'Textbook (Used)',    amount: 35.00,  type: 'expense',  category: 'education',      date: '2026-04-26' },
        { name: 'Freelance Web Design', amount: 500.00, type: 'income', category: 'income',         date: '2026-04-20' },
        { name: 'Steam Sale',         amount: 24.99,  type: 'expense',  category: 'entertainment',  date: '2026-03-18' },
        { name: 'Groceries',          amount: 112.50, type: 'expense',  category: 'food',           date: '2026-03-15' }
    ];

    function loadTransactions() {
        const raw = localStorage.getItem(TXN_KEY);
        if (raw) {
            try { return JSON.parse(raw); } catch(e) {}
        }
        // First visit — seed with defaults and save
        localStorage.setItem(TXN_KEY, JSON.stringify(defaultTransactions));
        return defaultTransactions;
    }

    function saveTransactions() {
        if (!transactionsContainer) return;
        const items = transactionsContainer.querySelectorAll('.expense-item');
        const data = [];
        items.forEach(item => {
            data.push({
                name:     (item.querySelector('strong') || {}).innerText || '',
                amount:   parseFloat(item.getAttribute('data-amount')) || 0,
                type:     item.getAttribute('data-type') || 'expense',
                category: item.getAttribute('data-category') || 'other',
                date:     item.getAttribute('data-date') || ''
            });
        });
        localStorage.setItem(TXN_KEY, JSON.stringify(data));
    }

    // Build a DOM element for a transaction data object
    function buildTransactionEl(txn) {
        const { name, amount, type, category, date } = txn;

        // Visual styling by category
        let iconClass = 'fa-tag', colorClass = 'var(--accent-blue)', bgClass = 'rgba(92,104,246,0.1)';
        if (type === 'income') {
            iconClass = 'fa-money-bill-wave'; colorClass = 'var(--accent-green)'; bgClass = 'rgba(34,197,94,0.1)';
        } else {
            if (category === 'food')          { iconClass = 'fa-utensils';    colorClass = 'var(--accent-red)';    bgClass = 'rgba(239,68,68,0.1)'; }
            else if (category === 'education')    { iconClass = 'fa-book';        colorClass = 'var(--accent-blue)';   bgClass = 'rgba(92,104,246,0.1)'; }
            else if (category === 'entertainment') { iconClass = 'fa-gamepad';    colorClass = '#b56efa';              bgClass = 'rgba(181,110,250,0.1)'; }
            else if (category === 'shopping')     { iconClass = 'fa-bag-shopping';colorClass = 'var(--accent-yellow)'; bgClass = 'rgba(234,179,8,0.1)'; }
            else if (category === 'utilities')    { iconClass = 'fa-bolt';        colorClass = 'var(--accent-red)';    bgClass = 'rgba(239,68,68,0.1)'; }
        }

        // Friendly category label
        const catLabels = { food: 'Food & Dining', education: 'Education', entertainment: 'Entertainment', shopping: 'Shopping', utilities: 'Bills & Utilities', other: 'Other', income: 'Income' };
        const catText = catLabels[category] || 'Other';

        // Friendly date label
        let dateText = date;
        if (date) {
            const parts = date.split('-');
            if (parts.length === 3) {
                const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                dateText = `${months[parseInt(parts[1])-1]} ${parseInt(parts[2])}, ${parts[0]}`;
            }
        }

        const sign = type === 'income' ? '+' : '-';
        const moneyColor = type === 'income' ? 'var(--accent-green)' : 'var(--accent-red)';

        const el = document.createElement('div');
        el.className = 'expense-item hoverable';
        el.setAttribute('data-date',     date);
        el.setAttribute('data-category', category);
        el.setAttribute('data-amount',   amount.toFixed(2));
        el.setAttribute('data-type',     type);
        el.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:12px 15px;border:1px solid var(--border-color);border-radius:10px;background:white;';
        el.innerHTML = `
            <div style="display:flex;align-items:center;gap:15px;">
                <div style="width:40px;height:40px;border-radius:50%;background:${bgClass};color:${colorClass};display:flex;align-items:center;justify-content:center;font-size:16px;">
                    <i class="fa-solid ${iconClass}"></i>
                </div>
                <div>
                    <strong style="display:block;font-size:15px;margin-bottom:3px;">${name}</strong>
                    <span style="font-size:12px;color:var(--text-muted);">${catText} • ${dateText}</span>
                </div>
            </div>
            <strong style="color:${moneyColor};font-size:16px;">${sign}₹${amount.toFixed(2)}</strong>
        `;
        return el;
    }

    // Recalculate and render summary totals from all DOM transaction items
    function recalcTotals() {
        if (!transactionsContainer) return;
        const totalBalEl = document.getElementById('sm-total-balance');
        const totalIncEl = document.getElementById('sm-total-income');
        const totalExpEl = document.getElementById('sm-total-expense');
        if (!totalBalEl || !totalIncEl || !totalExpEl) return;

        let inc = 0, exp = 0;
        transactionsContainer.querySelectorAll('.expense-item').forEach(item => {
            const amt = parseFloat(item.getAttribute('data-amount')) || 0;
            if (item.getAttribute('data-type') === 'income') inc += amt;
            else exp += amt;
        });
        const bal = inc - exp;
        totalIncEl.innerText = '₹' + inc.toLocaleString('en-IN', {minimumFractionDigits: 2});
        totalExpEl.innerText = '₹' + exp.toLocaleString('en-IN', {minimumFractionDigits: 2});
        totalBalEl.innerText = '₹' + bal.toLocaleString('en-IN', {minimumFractionDigits: 2});
    }

    // --- On page load: clear hardcoded HTML and render from localStorage ---
    if (transactionsContainer) {
        transactionsContainer.innerHTML = ''; // remove hardcoded static items
        const saved = loadTransactions();
        saved.forEach(txn => transactionsContainer.appendChild(buildTransactionEl(txn)));
        recalcTotals();
    }

    // Set today's date as default
    if (expenseDateInput) {
        const today = new Date().toISOString().split('T')[0];
        expenseDateInput.value = today;
    }

    if (addExpenseBtn && expenseNameInput && expenseAmountInput && transactionsContainer) {
        addExpenseBtn.addEventListener('click', () => {
            const name = expenseNameInput.value.trim();
            const amount = parseFloat(expenseAmountInput.value);
            const type = expenseTypeSelect ? expenseTypeSelect.value : 'expense';
            const category = (type === 'income') ? 'income' : (expenseCategorySelect ? expenseCategorySelect.value : 'other');
            const date = (expenseDateInput && expenseDateInput.value) ? expenseDateInput.value : new Date().toISOString().split('T')[0];

            if (name && !isNaN(amount) && amount > 0) {
                const txn = { name, amount, type, category, date };

                // Add to DOM at the top
                transactionsContainer.prepend(buildTransactionEl(txn));

                // Persist to localStorage
                saveTransactions();

                // Recalculate totals and category breakdown
                recalcTotals();
                if (typeof updateCategoryBreakdown === 'function') updateCategoryBreakdown();
                if (typeof refreshTransactionDisplay === 'function') refreshTransactionDisplay();
                if (typeof updateBudgetUI === 'function') updateBudgetUI();

                // Clear inputs
                expenseNameInput.value = '';
                expenseAmountInput.value = '';
            } else {
                alert('Please enter a valid description and amount.');
            }
        });
    }

    // --- Category Breakdown (dynamic) ---
    const categoryBreakdownContainer = document.getElementById('category-breakdown-container');

    const categoryMeta = {
        food: { label: 'Food & Dining', color: 'var(--accent-red)' },
        education: { label: 'Education', color: 'var(--accent-blue)' },
        entertainment: { label: 'Entertainment', color: '#b56efa' },
        shopping: { label: 'Shopping', color: 'var(--accent-yellow)' },
        utilities: { label: 'Bills & Utilities', color: '#f97316' },
        other: { label: 'Other', color: '#64748b' }
    };

    function updateCategoryBreakdown() {
        if (!categoryBreakdownContainer || !transactionsContainer) return;
        const items = transactionsContainer.querySelectorAll('.expense-item');
        const catTotals = {};
        const catItems = {}; // track individual transaction names per category

        items.forEach(item => {
            const type = item.getAttribute('data-type');
            if (type === 'income') return; // skip income
            const cat = item.getAttribute('data-category') || 'other';
            const amt = parseFloat(item.getAttribute('data-amount')) || 0;
            const name = (item.querySelector('strong') || {}).innerText || 'Unknown';
            catTotals[cat] = (catTotals[cat] || 0) + amt;
            if (!catItems[cat]) catItems[cat] = [];
            catItems[cat].push(name);
        });

        // Find max for progress bar scaling
        const maxAmt = Math.max(...Object.values(catTotals), 1);

        categoryBreakdownContainer.innerHTML = '';
        if (Object.keys(catTotals).length === 0) {
            categoryBreakdownContainer.innerHTML = '<p style="font-size:12px; color:var(--text-muted); text-align:center;">No expenses yet.</p>';
            return;
        }

        // Sort by amount descending
        const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
        sorted.forEach(([cat, total]) => {
            const meta = categoryMeta[cat] || categoryMeta.other;
            const pct = Math.round((total / maxAmt) * 100);
            const itemNames = (catItems[cat] || []).join(', ');
            const row = document.createElement('div');
            row.innerHTML = `
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 13px;">
                    <span>${meta.label}</span><strong>₹${total.toFixed(2)}</strong>
                </div>
                <div class="progress-bar" style="height: 6px; background: #f1f5f9; border-radius: 3px;">
                    <div class="progress-fill" style="width: ${pct}%; background: ${meta.color}; border-radius: 3px; height: 100%; transition: width 0.4s ease;"></div>
                </div>
                <p style="font-size: 11px; color: var(--text-secondary); margin-top: 6px; margin-bottom: 0; font-style: italic; line-height: 1.4;">📋 ${itemNames}</p>
            `;
            categoryBreakdownContainer.appendChild(row);
        });
    }

    // Run on page load
    updateCategoryBreakdown();

    // --- Transaction Pagination (show 5, load more) ---
    const loadMoreBtn = document.getElementById('load-more-btn');
    let visibleCount = 5;

    // --- Unified Transaction Filter Logic ---
    const expenseTimeFilter = document.getElementById('expense-time-filter');
    const txnSearch = document.getElementById('txn-search');
    const txnDateFilter = document.getElementById('txn-date-filter');
    const txnTypeFilter = document.getElementById('txn-type-filter');
    const txnClearFilters = document.getElementById('txn-clear-filters');

    // Check if any filter is currently active
    function isAnyFilterActive() {
        const search = txnSearch ? txnSearch.value.trim() : '';
        const dateVal = txnDateFilter ? txnDateFilter.value : '';
        const typeVal = txnTypeFilter ? txnTypeFilter.value : 'all';
        const timeVal = expenseTimeFilter ? expenseTimeFilter.value : 'all';
        return !!(search || dateVal || typeVal !== 'all' || timeVal !== 'all');
    }

    // Master display function — handles both filtering and pagination
    function refreshTransactionDisplay() {
        if (!transactionsContainer) return;

        const search = txnSearch ? txnSearch.value.trim().toLowerCase() : '';
        const dateVal = txnDateFilter ? txnDateFilter.value : '';
        const typeVal = txnTypeFilter ? txnTypeFilter.value : 'all';
        const timeVal = expenseTimeFilter ? expenseTimeFilter.value : 'all';
        const filterActive = isAnyFilterActive();

        const now = new Date();
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();
        let lastMonth = thisMonth - 1;
        let lastMonthYear = thisYear;
        if (lastMonth < 0) { lastMonth = 11; lastMonthYear--; }

        const items = transactionsContainer.querySelectorAll('.expense-item');
        let matchCount = 0;
        let shownCount = 0;

        items.forEach(item => {
            let matchesFilter = true;

            // 1) Name search (optional — only applies if user typed something)
            if (search) {
                const name = (item.querySelector('strong') || {}).innerText || '';
                if (!name.toLowerCase().includes(search)) matchesFilter = false;
            }

            // 2) Specific date (optional — only applies if date was picked)
            if (matchesFilter && dateVal) {
                const itemDate = item.getAttribute('data-date') || '';
                if (itemDate !== dateVal) matchesFilter = false;
            }

            // 3) Type filter (optional — only applies if not "all")
            if (matchesFilter && typeVal !== 'all') {
                const itemType = item.getAttribute('data-type') || '';
                if (itemType !== typeVal) matchesFilter = false;
            }

            // 4) Time period (optional — only applies if not "all")
            if (matchesFilter && timeVal !== 'all') {
                const dateStr = item.getAttribute('data-date') || '';
                if (dateStr) {
                    const d = new Date(dateStr + 'T00:00:00');
                    const m = d.getMonth();
                    const y = d.getFullYear();
                    if (timeVal === 'this' && !(m === thisMonth && y === thisYear)) matchesFilter = false;
                    if (timeVal === 'last' && !(m === lastMonth && y === lastMonthYear)) matchesFilter = false;
                }
            }

            if (!matchesFilter) {
                item.style.display = 'none';
            } else {
                matchCount++;
                // If a filter is active, show ALL matching items (no pagination)
                // If no filter is active, apply pagination (show first N items)
                if (filterActive) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = matchCount <= visibleCount ? 'flex' : 'none';
                    if (matchCount <= visibleCount) shownCount++;
                }
            }
        });

        // Load More button: show only when no filters active and there are hidden items
        if (loadMoreBtn) {
            if (filterActive) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = matchCount > visibleCount ? 'block' : 'none';
            }
        }
    }

    // Run on page load (just pagination, no filters)
    refreshTransactionDisplay();

    // Attach search — fires on every keystroke for instant results
    if (txnSearch) txnSearch.addEventListener('input', refreshTransactionDisplay);
    // Attach other filters
    if (txnDateFilter) txnDateFilter.addEventListener('change', refreshTransactionDisplay);
    if (txnTypeFilter) txnTypeFilter.addEventListener('change', refreshTransactionDisplay);
    if (expenseTimeFilter) expenseTimeFilter.addEventListener('change', refreshTransactionDisplay);

    // Load More
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            visibleCount += 5;
            refreshTransactionDisplay();
        });
    }

    // Clear all filters
    if (txnClearFilters) {
        txnClearFilters.addEventListener('click', () => {
            if (txnSearch) txnSearch.value = '';
            if (txnDateFilter) txnDateFilter.value = '';
            if (txnTypeFilter) txnTypeFilter.value = 'all';
            if (expenseTimeFilter) expenseTimeFilter.value = 'all';
            visibleCount = 5;
            refreshTransactionDisplay();
        });
    }

    /* --- 5. Dashboard Simple Interactivity --- */
    const addTaskBtn = document.getElementById('add-task-btn');
    const newTaskInput = document.getElementById('new-task-input');
    const newTaskDate = document.getElementById('new-task-date');
    const newTaskTime = document.getElementById('new-task-time');
    const newTaskPriority = document.getElementById('new-task-priority');
    const dashboardTaskList = document.querySelector('.dashboard-main-grid .task-list') || document.querySelector('.dashboard-widgets-grid .task-list');

    // Set today's date as default for task date
    if (newTaskDate) {
        newTaskDate.value = new Date().toISOString().split('T')[0];
    }
    
    window.renderTasks = () => {
        if (!dashboardTaskList) return;
        const tasks = JSON.parse(localStorage.getItem('forteSyncTasks')) || [
            {name: "Operating Systems Assignment", dueText: "Due Tomorrow, 11:59 PM", priority: "Urgent", badgeClass: "high-priority", dotColor: "red"},
            {name: "Read Ch 4: Biology", dueText: "Due Wednesday", priority: "Moderate", badgeClass: "medium", dotColor: "yellow"},
            {name: "Group Project Meeting", dueText: "Friday at 4:00 PM", priority: "Scheduled", badgeClass: "drafting", dotColor: "green"}
        ];
        
        if (!localStorage.getItem('forteSyncTasks')) {
            localStorage.setItem('forteSyncTasks', JSON.stringify(tasks));
        }

        dashboardTaskList.innerHTML = '';
        tasks.forEach((task, idx) => {
            const taskEl = document.createElement('div');
            taskEl.className = 'task-item';
            taskEl.innerHTML = `
                <div class="task-details">
                    <div class="dot ${task.dotColor}"></div>
                    <div>
                        <h4>${task.name}</h4>
                        <p>${task.dueText}</p>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="badge ${task.badgeClass}">${task.priority}</span>
                    <button class="task-delete-btn" data-idx="${idx}" title="Delete" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:13px; padding:4px;"><i class="fa-solid fa-xmark"></i></button>
                </div>
            `;
            dashboardTaskList.appendChild(taskEl);
        });

        // Update deadline count
        const deadlineCountEl = document.getElementById('deadline-count');
        if (deadlineCountEl) {
            deadlineCountEl.innerText = tasks.length + " deadlines";
        }
    };

    if (dashboardTaskList) {
        renderTasks();
    }

    if (addTaskBtn && newTaskInput && dashboardTaskList) {
        const handleAddTask = () => {
            const taskName = newTaskInput.value.trim();
            if (!taskName) return;

            // Build due date string
            let dueText = 'No due date';
            if (newTaskDate && newTaskDate.value) {
                const dateObj = new Date(newTaskDate.value + 'T00:00:00');
                const today = new Date(); today.setHours(0,0,0,0);
                const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
                const diffDays = Math.ceil((dateObj - today) / (1000*60*60*24));

                if (diffDays === 0) dueText = 'Due Today';
                else if (diffDays === 1) dueText = 'Due Tomorrow';
                else if (diffDays > 1 && diffDays <= 7) dueText = 'Due ' + dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                else dueText = 'Due ' + dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
            if (newTaskTime && newTaskTime.value) {
                const [h, m] = newTaskTime.value.split(':');
                const hr = parseInt(h);
                const ampm = hr >= 12 ? 'PM' : 'AM';
                const hr12 = hr % 12 || 12;
                dueText += `, ${hr12}:${m} ${ampm}`;
            }

            // Priority / badge
            const priority = (newTaskPriority && newTaskPriority.value.trim()) || 'New';
            const prioLower = priority.toLowerCase();

            let dotColor = 'blue';
            let badgeClass = 'drafting';
            if (prioLower.includes('urgent') || prioLower.includes('critical') || prioLower.includes('asap')) {
                dotColor = 'red'; badgeClass = 'high-priority';
            } else if (prioLower.includes('important') || prioLower.includes('moderate') || prioLower.includes('medium')) {
                dotColor = 'yellow'; badgeClass = 'medium';
            } else if (prioLower.includes('low') || prioLower.includes('chill') || prioLower.includes('optional')) {
                dotColor = 'green'; badgeClass = 'drafting';
            }

            const tasks = JSON.parse(localStorage.getItem('forteSyncTasks')) || [];
            tasks.unshift({
                name: taskName,
                dueText: dueText,
                priority: priority,
                badgeClass: badgeClass,
                dotColor: dotColor
            });
            localStorage.setItem('forteSyncTasks', JSON.stringify(tasks));

            // Clear inputs
            newTaskInput.value = '';
            if (newTaskDate) newTaskDate.value = new Date().toISOString().split('T')[0];
            if (newTaskTime) newTaskTime.value = '';
            if (newTaskPriority) newTaskPriority.value = '';
            
            renderTasks();
        };

        addTaskBtn.addEventListener('click', handleAddTask);

        newTaskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTask();
            }
        });

        // Event delegation for task deletion
        dashboardTaskList.addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('.task-delete-btn');
            if (deleteBtn) {
                const i = parseInt(deleteBtn.getAttribute('data-idx'));
                const t = JSON.parse(localStorage.getItem('forteSyncTasks')) || [];
                t.splice(i, 1);
                localStorage.setItem('forteSyncTasks', JSON.stringify(t));
                renderTasks();
            }
        });
    }

    /* --- Countdown Widget Logic --- */
    const countdownEl = document.getElementById('finals-countdown');
    const countdownLabel = document.getElementById('countdown-label');
    const editCountdownBtn = document.getElementById('edit-countdown-btn');
    const deleteCountdownBtn = document.getElementById('delete-countdown-btn');
    const countdownCard = countdownEl ? countdownEl.closest('.countdown-card') : null;

    if (countdownEl) {
        // Load saved countdown from localStorage
        const saved = JSON.parse(localStorage.getItem('forteSyncCountdown'));
        if (saved && saved.targetDate) {
            const now = new Date();
            now.setHours(0,0,0,0);
            const target = new Date(saved.targetDate);
            const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
            countdownEl.innerText = diff > 0 ? diff : 0;
            if (saved.label) countdownLabel.innerText = saved.label;
            if (diff <= 0) {
                countdownEl.style.color = '#ef4444';
                countdownLabel.innerText = saved.label || 'Time\'s Up!';
            }
        } else if (!saved) {
            // First visit — seed a default 42-day countdown
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + 42);
            localStorage.setItem('forteSyncCountdown', JSON.stringify({ label: 'Finals Block In', targetDate: targetDate.toISOString() }));
        }
    }

    if (editCountdownBtn && countdownEl) {
        editCountdownBtn.addEventListener('click', () => {
            const saved = JSON.parse(localStorage.getItem('forteSyncCountdown')) || {};
            const label = prompt('Enter countdown label (e.g. "JEE Exam", "Finals"):', saved.label || 'Finals Block In');
            if (label === null) return;
            const days = prompt('Enter number of days from today:', '180');
            if (days === null) return;
            const numDays = parseInt(days);
            if (isNaN(numDays) || numDays <= 0) {
                alert('Please enter a valid positive number of days.');
                return;
            }
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + numDays);
            localStorage.setItem('forteSyncCountdown', JSON.stringify({ label: label.trim(), targetDate: targetDate.toISOString() }));
            countdownEl.innerText = numDays;
            countdownEl.style.color = '';
            countdownLabel.innerText = label.trim();
        });
    }

    if (deleteCountdownBtn && countdownCard) {
        deleteCountdownBtn.addEventListener('click', () => {
            if (confirm('Delete this countdown? You can always create a new one.')) {
                localStorage.removeItem('forteSyncCountdown');
                countdownEl.innerText = '—';
                countdownEl.style.color = 'var(--text-muted)';
                countdownLabel.innerText = 'No Countdown Set';
            }
        });
    }

    /* --- 8. Extra Interactivity (1-2 per page) --- */
    // Dashboard: Daily Goals Checklist
    // A lightweight per-day checklist. List resets each new calendar day,
    // but history is kept so nothing already checked off just vanishes mid-day.
    const dailyGoalsList = document.getElementById('daily-goals-list');
    const newGoalInput = document.getElementById('new-goal-input');
    const addGoalBtn = document.getElementById('add-goal-btn');

    const todayKey = () => new Date().toISOString().split('T')[0];

    const getGoalsStore = () => JSON.parse(localStorage.getItem('forteSyncDailyGoals')) || {};

    const getTodaysGoals = () => {
        const store = getGoalsStore();
        return store[todayKey()] || [];
    };

    const saveTodaysGoals = (goals) => {
        const store = getGoalsStore();
        store[todayKey()] = goals;
        localStorage.setItem('forteSyncDailyGoals', JSON.stringify(store));
    };

    window.renderDailyGoals = () => {
        if (!dailyGoalsList) return;
        const goals = getTodaysGoals();

        if (goals.length === 0) {
            dailyGoalsList.innerHTML = `<p style="font-size:12.5px; color:var(--text-muted); text-align:center; padding:14px 0;">No goals yet — add one below to get started.</p>`;
            return;
        }

        dailyGoalsList.innerHTML = '';
        goals.forEach((goal, idx) => {
            const item = document.createElement('div');
            item.className = 'daily-goal-item';
            item.innerHTML = `
                <label style="display:flex; align-items:center; gap:8px; flex:1; cursor:pointer;">
                    <input type="checkbox" class="goal-checkbox" data-idx="${idx}" ${goal.done ? 'checked' : ''}>
                    <span style="${goal.done ? 'text-decoration:line-through; color:var(--text-muted);' : ''}">${goal.text}</span>
                </label>
                <button class="goal-delete-btn" data-idx="${idx}" title="Remove" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:12px; padding:2px 4px;"><i class="fa-solid fa-xmark"></i></button>
            `;
            dailyGoalsList.appendChild(item);
        });
    };

    if (dailyGoalsList) renderDailyGoals();

    if (addGoalBtn && newGoalInput) {
        const handleAddGoal = () => {
            const text = newGoalInput.value.trim();
            if (!text) return;
            const goals = getTodaysGoals();
            goals.push({ text, done: false });
            saveTodaysGoals(goals);
            newGoalInput.value = '';
            renderDailyGoals();
        };
        addGoalBtn.addEventListener('click', handleAddGoal);
        newGoalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handleAddGoal();
        });
    }

    if (dailyGoalsList) {
        dailyGoalsList.addEventListener('click', (e) => {
            const checkbox = e.target.closest('.goal-checkbox');
            const delBtn = e.target.closest('.goal-delete-btn');
            if (checkbox) {
                const goals = getTodaysGoals();
                const idx = parseInt(checkbox.dataset.idx);
                if (goals[idx]) {
                    goals[idx].done = !goals[idx].done;
                    saveTodaysGoals(goals);
                    if (goals[idx].done && window.addXP) window.addXP(5, 'Completed a daily goal');
                    renderDailyGoals();
                }
            } else if (delBtn) {
                const goals = getTodaysGoals();
                const idx = parseInt(delBtn.dataset.idx);
                goals.splice(idx, 1);
                saveTodaysGoals(goals);
                renderDailyGoals();
            }
        });
    }

    // Dashboard: Study Streak / Habit Tracker
    // Student clicks "Mark Today as Studied" once per day to log a check-in.
    // Streak = consecutive days (today or yesterday onward) with a check-in.
    const habitCheckinBtn = document.getElementById('habit-checkin-btn');
    const habitCurrentStreakEl = document.getElementById('habit-current-streak');
    const habitLongestStreakEl = document.getElementById('habit-longest-streak');
    const habitWeekGrid = document.getElementById('habit-week-grid');

    const getHabitDays = () => JSON.parse(localStorage.getItem('forteSyncHabitDays')) || {};

    const calcHabitStreaks = () => {
        const days = getHabitDays();
        const dateKeys = Object.keys(days).filter(d => days[d]).sort();
        if (dateKeys.length === 0) return { current: 0, longest: 0 };

        const dateSet = new Set(dateKeys);
        const toISO = (d) => d.toISOString().split('T')[0];

        let current = 0;
        let cursor = new Date();
        cursor.setHours(0, 0, 0, 0);
        if (!dateSet.has(toISO(cursor))) cursor.setDate(cursor.getDate() - 1);
        while (dateSet.has(toISO(cursor))) {
            current++;
            cursor.setDate(cursor.getDate() - 1);
        }

        let longest = 0, run = 0, prev = null;
        dateKeys.forEach(dStr => {
            const d = new Date(dStr + 'T00:00:00');
            if (prev) {
                const diff = Math.round((d - prev) / 86400000);
                run = diff === 1 ? run + 1 : 1;
            } else {
                run = 1;
            }
            longest = Math.max(longest, run);
            prev = d;
        });

        return { current, longest };
    };

    window.renderHabitTracker = () => {
        if (!habitCurrentStreakEl) return;
        const days = getHabitDays();
        const { current, longest } = calcHabitStreaks();
        habitCurrentStreakEl.innerText = current;
        if (habitLongestStreakEl) habitLongestStreakEl.innerText = longest;

        if (habitWeekGrid) {
            habitWeekGrid.innerHTML = '';
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const key = d.toISOString().split('T')[0];
                const dayCell = document.createElement('div');
                dayCell.className = 'habit-day-cell' + (days[key] ? ' checked' : '');
                dayCell.innerHTML = `<span>${d.toLocaleDateString('en-US', { weekday: 'narrow' })}</span>`;
                habitWeekGrid.appendChild(dayCell);
            }
        }

        if (habitCheckinBtn) {
            const already = !!days[todayKey()];
            habitCheckinBtn.innerText = already ? "Checked In Today ✓" : 'Mark Today as Studied';
            habitCheckinBtn.disabled = already;
            habitCheckinBtn.style.opacity = already ? '0.6' : '1';
            habitCheckinBtn.style.cursor = already ? 'default' : 'pointer';
        }
    };

    if (habitCurrentStreakEl) renderHabitTracker();

    if (habitCheckinBtn) {
        habitCheckinBtn.addEventListener('click', () => {
            const days = getHabitDays();
            if (days[todayKey()]) return;
            days[todayKey()] = true;
            localStorage.setItem('forteSyncHabitDays', JSON.stringify(days));
            if (window.addXP) window.addXP(20, 'Logged a study day');
            renderHabitTracker();
        });
    }

    // Dashboard: Persistent Notes System
    const quickNotes = document.getElementById('quick-notes');
    const quickNoteTitle = document.getElementById('quick-note-title');
    const saveNoteBtn = document.getElementById('save-note-btn');
    const notesHistory = document.getElementById('notes-history');
    const notesDateFilter = document.getElementById('notes-date-filter');
    const notesClearFilter = document.getElementById('notes-clear-filter');

    let currentEditingNoteIndex = -1; // Track if we are editing an existing note

    const renderNotes = (filterValue = 'all') => {
        if (!notesHistory) return;
        const notes = JSON.parse(localStorage.getItem('forteSyncNotes')) || [];
        notesHistory.innerHTML = '';

        let filtered = notes;
        if (filterValue && filterValue !== 'all') {
            const now = new Date();
            const timeLimit = filterValue === '3days' ? 3 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
            
            filtered = notes.filter(n => {
                if (!n.date) return false;
                const noteDate = new Date(n.date);
                return (now - noteDate) <= timeLimit;
            });
        }

        if (filtered.length === 0) {
            let emptyMsg = 'No saved notes yet.';
            if (filterValue === '3days') emptyMsg = 'No notes in the last 3 days.';
            else if (filterValue === '7days') emptyMsg = 'No notes in the last week.';
            notesHistory.innerHTML = `<p style="font-size:12px; color:var(--text-muted); text-align:center; padding:12px 0;">${emptyMsg}</p>`;
            return;
        }

        filtered.forEach((note, idx) => {
            const realIdx = notes.indexOf(note);
            const d = new Date(note.date);
            const timeStr = d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            
            const titleHtml = note.title ? `<strong style="display:block; font-size:14px; margin-bottom:4px; color:var(--text-primary);">${note.title}</strong>` : '';
            
            const el = document.createElement('div');
            el.className = 'note-item hoverable';
            el.style.cssText = 'padding:10px 12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-app); position:relative; cursor:pointer; transition: all 0.2s;';
            el.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:start; gap:8px;">
                    <div style="flex:1; pointer-events:none;">
                        ${titleHtml}
                        <p style="font-size:12px; color:var(--text-secondary); white-space:pre-wrap; word-break:break-word; margin:0; line-height: 1.4;">${note.text}</p>
                    </div>
                    <button class="note-delete-btn" data-idx="${realIdx}" title="Delete" style="background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:12px; flex-shrink:0; padding:4px;"><i class="fa-solid fa-trash-can"></i></button>
                </div>
                <span style="font-size:10px; color:var(--text-muted); margin-top:6px; display:block;">${timeStr}</span>
            `;
            
            // Open note when clicked
            el.addEventListener('click', (e) => {
                // Don't open if clicking the delete button
                if (e.target.closest('.note-delete-btn')) return;
                
                if (quickNoteTitle) quickNoteTitle.value = note.title || '';
                if (quickNotes) quickNotes.value = note.text || '';
                currentEditingNoteIndex = realIdx; // Track which note is being edited
                
                // Highlight the textarea to indicate it's loaded
                if (quickNotes) {
                    quickNotes.style.backgroundColor = '#f1f5f9';
                    setTimeout(() => { quickNotes.style.backgroundColor = ''; }, 300);
                    quickNotes.focus();
                }
            });
            
            notesHistory.appendChild(el);
        });

        // Attach delete handlers
        notesHistory.querySelectorAll('.note-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const i = parseInt(btn.getAttribute('data-idx'));
                const allNotes = JSON.parse(localStorage.getItem('forteSyncNotes')) || [];
                allNotes.splice(i, 1);
                localStorage.setItem('forteSyncNotes', JSON.stringify(allNotes));
                
                // Reset editing state if deleting the currently open note
                if (currentEditingNoteIndex === i) {
                    currentEditingNoteIndex = -1;
                    if (quickNoteTitle) quickNoteTitle.value = '';
                    if (quickNotes) quickNotes.value = '';
                } else if (currentEditingNoteIndex > i) {
                    currentEditingNoteIndex--;
                }
                
                renderNotes(notesDateFilter ? notesDateFilter.value : null);
            });
        });
    };

    if (saveNoteBtn && quickNotes) {
        saveNoteBtn.addEventListener('click', () => {
            const text = quickNotes.value.trim();
            if (!text) { quickNotes.focus(); return; }
            const title = quickNoteTitle ? quickNoteTitle.value.trim() : '';
            
            const notes = JSON.parse(localStorage.getItem('forteSyncNotes')) || [];
            
            if (currentEditingNoteIndex !== -1 && currentEditingNoteIndex < notes.length) {
                // Update existing note
                notes[currentEditingNoteIndex].title = title;
                notes[currentEditingNoteIndex].text = text;
                notes[currentEditingNoteIndex].date = new Date().toISOString(); 
                currentEditingNoteIndex = -1; // Reset state after saving
            } else {
                // Add new note
                notes.unshift({ title: title, text: text, date: new Date().toISOString() });
            }
            
            localStorage.setItem('forteSyncNotes', JSON.stringify(notes));
            quickNotes.value = '';
            if (quickNoteTitle) quickNoteTitle.value = '';
            
            // Provide feedback
            quickNotes.style.backgroundColor = '#dcfce7';
            setTimeout(() => { quickNotes.style.backgroundColor = ''; }, 500);
            renderNotes(notesDateFilter ? notesDateFilter.value : null);
            
            if (window.addXP) window.addXP(10, 'Saved a quick note');
        });
    }

    if (notesDateFilter) {
        notesDateFilter.addEventListener('change', () => {
            renderNotes(notesDateFilter.value);
        });
    }

    // Load saved notes on page load
    renderNotes('all');

    // SpendMate: Budget Persistence & Edit
    const editBudgetBtn = document.getElementById('edit-budget-btn');
    const smSpent = document.getElementById('sm-spent');
    const smBudgetTotal = document.getElementById('sm-budget-total');
    const smTotalSpent = document.getElementById('sm-total-spent');
    const smTotalLeft = document.getElementById('sm-total-left');
    const smProgressFill = document.getElementById('sm-progress-fill');
    const smMonth = document.getElementById('spendmate-month');

    const updateBudgetUI = () => {
        const rawTxns = localStorage.getItem('forteSyncTransactions');
        
        let allTimeIncome = 0;
        let allTimeExpense = 0;
        let thisMonthIncome = 0;
        let lastMonthIncome = 0;
        let thisMonthExpense = 0;
        let lastMonthExpense = 0;

        let highestIncomeSource = '';
        let highestIncomeAmt = 0;

        const now = new Date();
        const thisM = now.getMonth();
        const thisY = now.getFullYear();
        
        let lastM = thisM - 1;
        let lastY = thisY;
        if (lastM < 0) { lastM = 11; lastY--; }

        if (rawTxns) {
            try {
                const txns = JSON.parse(rawTxns);
                txns.forEach(txn => {
                    const amt = parseFloat(txn.amount) || 0;
                    const d = new Date(txn.date + 'T00:00:00');
                    const m = d.getMonth();
                    const y = d.getFullYear();

                    if (txn.type === 'income') {
                        allTimeIncome += amt;
                        if (m === thisM && y === thisY) {
                            thisMonthIncome += amt;
                            if (amt > highestIncomeAmt) {
                                highestIncomeAmt = amt;
                                highestIncomeSource = txn.category || txn.desc;
                            }
                        }
                        if (m === lastM && y === lastY) lastMonthIncome += amt;
                    } else {
                        allTimeExpense += amt;
                        if (m === thisM && y === thisY) thisMonthExpense += amt;
                        if (m === lastM && y === lastY) lastMonthExpense += amt;
                    }
                });
            } catch(e) {}
        }

        // --- Dashboard / Expense Tracker Shared Stats ---
        const budget = thisMonthIncome;
        const spent = thisMonthExpense;
        const left = Math.max(budget - spent, 0);
        const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

        if (smSpent) smSpent.innerText = spent.toFixed(0);
        if (smBudgetTotal) smBudgetTotal.innerText = budget.toFixed(0);
        if (smTotalSpent) smTotalSpent.innerText = '₹' + spent.toFixed(2);
        if (smTotalLeft) smTotalLeft.innerText = '₹' + left.toFixed(2);
        if (smProgressFill) {
            smProgressFill.style.width = pct + '%';
            if (pct > 80) smProgressFill.style.background = '#ef4444';
            else smProgressFill.style.background = ''; // reset to default blue
        }

        // --- NEW: Update Expense Tracker Dashboard Stats ---
        const totalBalanceEl = document.getElementById('sm-total-balance');
        const totalIncomeEl = document.getElementById('sm-total-income');
        const totalExpenseEl = document.getElementById('sm-total-expense');
        const balanceTrendEl = document.getElementById('sm-balance-trend');
        const incomeTrendEl = document.getElementById('sm-income-trend');
        const expenseTrendEl = document.getElementById('sm-expense-trend');

        if (totalBalanceEl) {
            const currentBalance = allTimeIncome - allTimeExpense;
            const lastMonthBalance = (allTimeIncome - thisMonthIncome) - (allTimeExpense - thisMonthExpense);

            totalBalanceEl.innerText = '₹' + currentBalance.toFixed(2);
            totalIncomeEl.innerText = '₹' + thisMonthIncome.toFixed(2);
            totalExpenseEl.innerText = '₹' + thisMonthExpense.toFixed(2);

            // Calculate balance trend %
            if (balanceTrendEl) {
                if (lastMonthBalance === 0 && currentBalance > 0) {
                    balanceTrendEl.innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> +100% from last month`;
                    balanceTrendEl.style.color = 'var(--accent-green)';
                } else if (lastMonthBalance === 0) {
                    balanceTrendEl.innerHTML = `<i class="fa-solid fa-minus"></i> 0% from last month`;
                    balanceTrendEl.style.color = 'var(--text-muted)';
                } else {
                    const pctChange = ((currentBalance - lastMonthBalance) / Math.abs(lastMonthBalance)) * 100;
                    if (pctChange >= 0) {
                        balanceTrendEl.innerHTML = `<i class="fa-solid fa-arrow-trend-up"></i> +${pctChange.toFixed(1)}% from last month`;
                        balanceTrendEl.style.color = 'var(--accent-green)';
                    } else {
                        balanceTrendEl.innerHTML = `<i class="fa-solid fa-arrow-trend-down"></i> ${pctChange.toFixed(1)}% from last month`;
                        balanceTrendEl.style.color = 'var(--accent-red)';
                    }
                }
            }

            // Income trend info
            if (incomeTrendEl) {
                if (highestIncomeAmt > 0) {
                    incomeTrendEl.innerText = `+₹${highestIncomeAmt.toFixed(2)} from ${highestIncomeSource.toLowerCase()}`;
                } else {
                    incomeTrendEl.innerText = 'No income this month yet';
                }
            }

            // Expense trend info (income used)
            if (expenseTrendEl) {
                const budgetPct = budget > 0 ? (thisMonthExpense / budget) * 100 : 0;
                expenseTrendEl.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${budgetPct.toFixed(0)}% of income used`;
                if (budgetPct > 100) expenseTrendEl.style.color = 'var(--accent-red)';
                else if (budgetPct > 80) expenseTrendEl.style.color = 'var(--accent-red)';
                else if (budgetPct > 50) expenseTrendEl.style.color = 'var(--accent-yellow)';
                else expenseTrendEl.style.color = 'var(--accent-green)';
            }
        }
    };

    if (smMonth) {
        smMonth.innerText = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    updateBudgetUI();
    
    // editBudgetBtn logic removed to enforce dynamic Income tracking

    // SpendMate: Hover effects on stat boxes
    const statBoxes = document.querySelectorAll('.stat-box');
    statBoxes.forEach(box => {
        box.addEventListener('mouseenter', () => {
            box.style.transform = 'translateY(-2px)';
            box.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
            box.style.transition = 'all 0.2s ease';
        });
        box.addEventListener('mouseleave', () => {
            box.style.transform = 'translateY(0)';
            box.style.boxShadow = 'none';
        });
    });

    /* --- 9. Dynamic Quotes (API) --- */
    const quoteTextEl = document.getElementById('quote-text');
    const quoteAuthorEl = document.getElementById('quote-author');
    const newQuoteBtn = document.getElementById('new-quote-btn');

    const updateQuote = async () => {
        if (quoteTextEl && quoteAuthorEl) {
            quoteTextEl.style.opacity = 0;
            quoteAuthorEl.style.opacity = 0;
            
            try {
                const response = await fetch('https://dummyjson.com/quotes/random');
                const data = await response.json();
                
                setTimeout(() => {
                    quoteTextEl.innerText = `"${data.quote}"`;
                    quoteAuthorEl.innerText = `- ${data.author}`;
                    quoteTextEl.style.transition = 'opacity 0.3s ease';
                    quoteAuthorEl.style.transition = 'opacity 0.3s ease';
                    quoteTextEl.style.opacity = 1;
                    quoteAuthorEl.style.opacity = 1;
                }, 300);
            } catch (error) {
                // Fallback if offline
                setTimeout(() => {
                    quoteTextEl.innerText = `"The only way to do great work is to love what you do."`;
                    quoteAuthorEl.innerText = `- Steve Jobs`;
                    quoteTextEl.style.opacity = 1;
                    quoteAuthorEl.style.opacity = 1;
                }, 300);
            }
        }
    };

    updateQuote();
    if (newQuoteBtn) {
        newQuoteBtn.addEventListener('click', updateQuote);
    }

    // Dictionary Lookup API
    const dictSearchInput = document.getElementById('dict-search-input');
    const dictSearchBtn = document.getElementById('dict-search-btn');
    const dictResult = document.getElementById('dict-result');

    const lookupWord = async () => {
        const word = dictSearchInput.value.trim();
        if (!word) return;
        
        dictResult.style.display = 'block';
        dictResult.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Searching...`;
        
        try {
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            if (!response.ok) {
                dictResult.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color:var(--accent-yellow)"></i> Word not found.`;
                return;
            }
            const data = await response.json();
            const entry = data[0];
            const phonetic = entry.phonetic ? `<span style="color:var(--text-muted); margin-left:6px;">${entry.phonetic}</span>` : '';
            const meaning = entry.meanings[0].definitions[0].definition;
            
            dictResult.innerHTML = `<strong>${entry.word}</strong> ${phonetic}<br><span style="color:var(--text-secondary); margin-top:4px; display:inline-block;">${meaning}</span>`;
        } catch (error) {
            dictResult.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color:var(--accent-red)"></i> Error fetching definition.`;
        }
    };

    if (dictSearchBtn) dictSearchBtn.addEventListener('click', lookupWord);
    if (dictSearchInput) {
        dictSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') lookupWord();
        });
    }

    // Live Date, Time & Weather API
    const dateDisplayEl = document.getElementById('current-date-display');
    const weatherDisplayEl = document.getElementById('weather-display');

    if (dateDisplayEl) {
        const updateLiveTime = () => {
            const now = new Date();
            const options = { weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
            dateDisplayEl.innerText = now.toLocaleString('en-US', options);
        };
        updateLiveTime();
        setInterval(updateLiveTime, 1000);
    }

    if (weatherDisplayEl) {
        const fetchWeather = async () => {
            weatherDisplayEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;
            
            // Using a default coordinate (Delhi, India) since we are in a static context 
            // without explicit prompt permissions.
            const lat = 28.61;
            const lon = 77.23;
            
            try {
                const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                const data = await response.json();
                const temp = data.current_weather.temperature;
                const isDay = data.current_weather.is_day;
                const icon = isDay ? '<i class="fa-solid fa-sun" style="color:#eab308;"></i>' : '<i class="fa-solid fa-moon" style="color:#94a3b8;"></i>';
                weatherDisplayEl.innerHTML = `${icon} ${temp}°C`;
            } catch (error) {
                weatherDisplayEl.innerHTML = '';
            }
        };
        fetchWeather();
    }

    // --- Global Search Functionality ---
    const globalSearchInput = document.querySelector('.search-bar input');
    const searchBarContainer = document.querySelector('.search-bar');
    
    if (globalSearchInput && searchBarContainer) {
        const searchDropdown = document.createElement('div');
        searchDropdown.className = 'global-search-results';
        searchBarContainer.appendChild(searchDropdown);

        const pages = [
            { name: 'Dashboard', url: 'index.html', icon: 'fa-house', desc: 'Home and overview' },
            { name: 'SpendMate', url: 'expensetracker.html', icon: 'fa-wallet', desc: 'Expense tracking and budget' },
            { name: 'Timetable & Planner', url: 'timetable.html', icon: 'fa-calendar-days', desc: 'Weekly classes, pending work & due dates' },
            { name: 'AI Roadmap', url: 'roadmap.html', icon: 'fa-map-location-dot', desc: 'Career learning path' },
            { name: 'GPA Calculator', url: 'gpa.html', icon: 'fa-calculator', desc: 'Track academic progress' }
        ];

        globalSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (query.length === 0) {
                searchDropdown.classList.remove('active');
                return;
            }

            searchDropdown.innerHTML = '';
            let hasResults = false;

            // Search Pages
            const matchedPages = pages.filter(p => p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query));
            if (matchedPages.length > 0) {
                hasResults = true;
                const groupTitle = document.createElement('div');
                groupTitle.className = 'search-result-group';
                groupTitle.innerText = 'Pages & Tools';
                searchDropdown.appendChild(groupTitle);

                matchedPages.forEach(p => {
                    const item = document.createElement('a');
                    item.className = 'search-result-item';
                    item.href = p.url;
                    item.innerHTML = `
                        <div class="search-result-icon"><i class="fa-solid ${p.icon}"></i></div>
                        <div class="search-result-content">
                            <h4>${p.name}</h4>
                            <p>${p.desc}</p>
                        </div>
                    `;
                    searchDropdown.appendChild(item);
                });
            }

            // Search Tasks
            const tasks = JSON.parse(localStorage.getItem('forteSyncTasks')) || [];
            const matchedTasks = tasks.filter(t => t.title.toLowerCase().includes(query));
            if (matchedTasks.length > 0) {
                hasResults = true;
                const groupTitle = document.createElement('div');
                groupTitle.className = 'search-result-group';
                groupTitle.innerText = 'Your Tasks';
                searchDropdown.appendChild(groupTitle);

                matchedTasks.forEach(t => {
                    const item = document.createElement('div');
                    item.className = 'search-result-item';
                    item.addEventListener('click', () => { window.location.href = 'index.html'; });
                    item.innerHTML = `
                        <div class="search-result-icon" style="color:var(--accent-red); background:rgba(239,68,68,0.1)"><i class="fa-solid fa-list-check"></i></div>
                        <div class="search-result-content">
                            <h4>${t.title}</h4>
                            <p>Priority: ${t.priority || 'Normal'}</p>
                        </div>
                    `;
                    searchDropdown.appendChild(item);
                });
            }

            // Search Notes
            const notes = JSON.parse(localStorage.getItem('forteSyncNotes')) || [];
            const matchedNotes = notes.filter(n => (n.title && n.title.toLowerCase().includes(query)) || n.text.toLowerCase().includes(query));
            if (matchedNotes.length > 0) {
                hasResults = true;
                const groupTitle = document.createElement('div');
                groupTitle.className = 'search-result-group';
                groupTitle.innerText = 'Quick Notes';
                searchDropdown.appendChild(groupTitle);

                matchedNotes.forEach(n => {
                    const item = document.createElement('div');
                    item.className = 'search-result-item';
                    item.addEventListener('click', () => { window.location.href = 'index.html'; });
                    item.innerHTML = `
                        <div class="search-result-icon" style="color:var(--accent-yellow); background:rgba(234,179,8,0.1)"><i class="fa-solid fa-note-sticky"></i></div>
                        <div class="search-result-content">
                            <h4>${n.title || 'Untitled Note'}</h4>
                            <p>${n.text.substring(0, 30)}...</p>
                        </div>
                    `;
                    searchDropdown.appendChild(item);
                });
            }

            if (!hasResults) {
                searchDropdown.innerHTML = '<div class="search-empty"><i class="fa-solid fa-magnifying-glass" style="font-size:24px; margin-bottom:10px; opacity:0.5; display:block;"></i>No results found for "' + query + '"</div>';
            }

            searchDropdown.classList.add('active');
        });

        document.addEventListener('click', (e) => {
            if (!searchBarContainer.contains(e.target)) {
                searchDropdown.classList.remove('active');
            }
        });
    }
});
document.addEventListener('DOMContentLoaded', () => {
    // Dashboard: Today's Schedule widget
    // Pulls today's recurring classes + tasks due today from the
    // Timetable & Planner page's storage (forteSyncClasses / forteSyncPlannerTasks).
    const scheduleListEl = document.getElementById('today-schedule-list');
    if (scheduleListEl) {
        const getClasses = () => JSON.parse(localStorage.getItem('forteSyncClasses')) || [];
        const getPlannerTasks = () => JSON.parse(localStorage.getItem('forteSyncPlannerTasks')) || [];

        const fmtTime = (t) => {
            if (!t) return '';
            const [h, m] = t.split(':');
            const hr = parseInt(h);
            const ampm = hr >= 12 ? 'PM' : 'AM';
            const hr12 = hr % 12 || 12;
            return `${hr12}:${m} ${ampm}`;
        };

        window.renderTodaySchedule = () => {
            const today = new Date();
            const dayIdx = (today.getDay() + 6) % 7; // 0 = Monday ... 6 = Sunday
            const todayStr = today.toISOString().split('T')[0];

            const todaysClasses = getClasses()
                .filter(c => c.day === dayIdx)
                .sort((a, b) => (a.start || '').localeCompare(b.start || ''));
            const todaysTasks = getPlannerTasks().filter(t => !t.done && t.dueDate === todayStr);

            scheduleListEl.innerHTML = '';

            if (todaysClasses.length === 0 && todaysTasks.length === 0) {
                scheduleListEl.innerHTML = `<p style="font-size:12.5px; color:var(--text-muted); text-align:center; padding:14px 0;">Nothing scheduled for today. <a href="timetable.html" style="color:var(--accent-purple); font-weight:600;">Set up your weekly timetable</a></p>`;
                return;
            }

            todaysClasses.forEach(c => {
                const row = document.createElement('div');
                row.className = 'task-item';
                row.innerHTML = `
                    <div class="task-details">
                        <div class="dot" style="background:${c.color || '#3b82f6'};"></div>
                        <div>
                            <h4>${c.subject}</h4>
                            <p>${fmtTime(c.start)}${c.end ? ' - ' + fmtTime(c.end) : ''}${c.room ? ' • ' + c.room : ''}</p>
                        </div>
                    </div>
                    <span class="badge drafting">Class</span>
                `;
                scheduleListEl.appendChild(row);
            });

            todaysTasks.forEach(t => {
                const row = document.createElement('div');
                row.className = 'task-item';
                row.innerHTML = `
                    <div class="task-details">
                        <div class="dot red"></div>
                        <div>
                            <h4>${t.title}</h4>
                            <p>Due today${t.dueTime ? ' • ' + fmtTime(t.dueTime) : ''} • ${t.type}</p>
                        </div>
                    </div>
                    <span class="badge high-priority">Due</span>
                `;
                scheduleListEl.appendChild(row);
            });
        };

        renderTodaySchedule();
    }
});
document.addEventListener("DOMContentLoaded", () => {
    // 1. SIMPLE ALERT ON CONNECT
    const connectButtons = document.querySelectorAll(".btn-chat-connect");
    const pendingCountElement = document.getElementById("pending-requests-count");
    
    connectButtons.forEach(button => {
        button.addEventListener("click", (e) => {
            // Read the data-name attribute
            const name = e.target.getAttribute("data-name") || "this user";
            
            // Show simple alert
            alert(`Connection request sent to ${name}!`);
            
            // Increment pending requests
            if (pendingCountElement) {
                let currentCount = parseInt(pendingCountElement.innerText);
                if (!isNaN(currentCount)) {
                    pendingCountElement.innerText = currentCount + 1;
                }
            }
            
            // Update button UI
            const btn = e.target;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Request Sent';
            btn.style.background = '#10b981'; // Green success color
            btn.style.boxShadow = 'none';
            btn.disabled = true;
        });
    });
});
