document.addEventListener('DOMContentLoaded', () => {
    // Check if the user is verified as admin
    const isAdmin = localStorage.getItem('forteSyncAdminAuth');
    if (!isAdmin) {
        window.location.href = 'login.html';
        return;
    }

    const tbody = document.getElementById('users-table-body');
    // Fetch users securely stored in localStorage
    const users = JSON.parse(localStorage.getItem('forteSyncUsers')) || {};

    tbody.innerHTML = '';

    const userKeys = Object.keys(users);
    
    // Add Owner Credentials Row
    const adminPass = localStorage.getItem('forteSyncAdminPass') || 'admin@123';
    const ownerTr = document.createElement('tr');
    ownerTr.style.borderBottom = '1px solid var(--border-color)';
    ownerTr.style.background = 'rgba(139, 92, 246, 0.05)';
    ownerTr.innerHTML = `
        <td style="padding: 16px 20px; font-weight:700; color:var(--accent-purple);">
            <i class="fa-solid fa-crown" style="margin-right:6px;"></i> ForteSync Owner
        </td>
        <td style="padding: 16px 20px; color:var(--accent-blue); font-weight:600;">admin@fortesync.com</td>
        <td style="padding: 16px 20px;">
            <span class="badge" style="background:var(--accent-purple); color:white; font-size: 11px;">
                <i class="fa-solid fa-shield-halved" style="margin-right:4px;"></i> Administrator
            </span>
        </td>
        <td style="padding: 16px 20px; color:var(--accent-red); font-family:monospace; letter-spacing: 1px; font-weight:700;">
            <i class="fa-solid fa-key" style="font-size: 10px; margin-right: 4px; opacity: 0.5;"></i> ${adminPass}
        </td>
    `;
    tbody.appendChild(ownerTr);

    if (userKeys.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="4" style="padding:30px; text-align:center; color:var(--text-muted); font-style: italic;">No users have registered on your site yet.</td>`;
        tbody.appendChild(tr);
    } else {
        userKeys.forEach(email => {
            const user = users[email];
            const targetText = user.target ? user.target : 'Not Specified';

            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid var(--border-color)';
            tr.innerHTML = `
                <td style="padding: 16px 20px; font-weight:600; color:var(--text-primary);">${user.name || 'Unknown'}</td>
                <td style="padding: 16px 20px; color:var(--accent-blue);">${user.email}</td>
                <td style="padding: 16px 20px;">
                    <span class="badge" style="background:var(--bg-app); border: 1px solid var(--border-color); color:var(--text-secondary); font-size: 11px;">
                        <i class="fa-solid fa-bullseye" style="margin-right:4px;"></i> ${targetText}
                    </span>
                </td>
                <td style="padding: 16px 20px; color:var(--accent-red); font-family:monospace; letter-spacing: 1px; font-weight:700;">
                    <i class="fa-solid fa-key" style="font-size: 10px; margin-right: 4px; opacity: 0.5;"></i> ${user.password}
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Handle switching back to user portal safely
    document.getElementById('admin-switch-btn').addEventListener('click', () => {
        // Keeps admin authentication active but goes to dashboard
        window.location.href = 'index.html';
    });

    // Change Admin Password
    document.getElementById('change-admin-pass-btn').addEventListener('click', () => {
        const newPass = prompt("Enter a new Admin Password:\n(Leave blank to cancel)");
        if (newPass && newPass.trim() !== '') {
            localStorage.setItem('forteSyncAdminPass', newPass.trim());
            alert("Admin password updated successfully! Next time you login, use the new password.");
        }
    });
});
