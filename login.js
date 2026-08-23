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
        body, .login-body {
            background-image: url('${savedBg}') !important;
            background-size: cover !important;
            background-position: center !important;
            background-attachment: fixed !important;
        }
        .auth-card {
            background-color: var(--bg-card) !important;
            backdrop-filter: blur(16px);
            opacity: 0.9;
        }
    `;
    document.head.appendChild(bgStyle);
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const adminForm = document.getElementById('admin-form');
    const switchToSignupBtn = document.getElementById('switch-to-signup');
    const switchToLoginBtn = document.getElementById('switch-to-login');
    const switchToAdminBtn = document.getElementById('switch-to-admin');
    const switchAdminToLoginBtn = document.getElementById('switch-admin-to-login');
    const authSubtitle = document.getElementById('auth-subtitle');

    const loginError = document.getElementById('login-error');
    const signupError = document.getElementById('signup-error');
    const signupSuccess = document.getElementById('signup-success');

    // Toggle forms
    switchToSignupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        adminForm.classList.remove('active');
        signupForm.classList.add('active');
        authSubtitle.textContent = 'Create a new account to join ForteSync.';
        loginError.textContent = '';
    });

    switchToLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.classList.remove('active');
        adminForm.classList.remove('active');
        loginForm.classList.add('active');
        authSubtitle.textContent = 'Welcome back! Please login to your account.';
        signupError.textContent = '';
        signupSuccess.textContent = '';
    });

    if (switchToAdminBtn) {
        switchToAdminBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.classList.remove('active');
            signupForm.classList.remove('active');
            adminForm.classList.add('active');
            authSubtitle.textContent = 'Restricted Owner Portal. Please authenticate.';
            document.getElementById('admin-error').textContent = '';
        });
    }

    if (switchAdminToLoginBtn) {
        switchAdminToLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminForm.classList.remove('active');
            loginForm.classList.add('active');
            authSubtitle.textContent = 'Welcome back! Please login to your account.';
        });
    }

    // Handle Sign Up
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const target = document.getElementById('signup-target').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm').value;

        signupError.textContent = '';
        signupSuccess.textContent = '';

        if (password !== confirmPassword) {
            signupError.textContent = 'Passwords do not match.';
            return;
        }

        // Get existing users from mock db
        let users = JSON.parse(localStorage.getItem('forteSyncUsers')) || {};

        if (users[email]) {
            signupError.textContent = 'An account with this email already exists.';
            return;
        }

        // Save new user
        users[email] = {
            name: name,
            email: email,
            target: target,
            password: password // Very basic plain text storage for mock purposes
        };

        localStorage.setItem('forteSyncUsers', JSON.stringify(users));

        signupSuccess.textContent = 'Account created successfully! You can now login.';
        signupForm.reset();

        // Optionally auto-switch to login after a delay
        setTimeout(() => {
            switchToLoginBtn.click();
        }, 2000);
    });

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        loginError.textContent = '';

        let users = JSON.parse(localStorage.getItem('forteSyncUsers')) || {};

        if (users[email] && users[email].password === password) {
            // Success
            localStorage.setItem('forteSyncCurrentUser', JSON.stringify(users[email]));
            window.location.href = 'index.html';
        } else {
            // Error
            loginError.textContent = 'Invalid email or password.';
        }
    });

    // Handle Admin Login
    if (adminForm) {
        adminForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email').value;
            const password = document.getElementById('admin-password').value;
            const adminError = document.getElementById('admin-error');

            adminError.textContent = '';

            const expectedPass = localStorage.getItem('forteSyncAdminPass') || 'admin@123';

            if (email === 'admin@fortesync.com' && password === expectedPass) {
                // Success
                localStorage.setItem('forteSyncAdminAuth', 'true');
                window.location.href = 'admin.html';
            } else {
                adminError.textContent = 'Invalid administrator credentials.';
            }
        });
    }
});
