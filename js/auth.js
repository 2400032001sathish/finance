// Authentication Module
class AuthManager {
    constructor() {
        this.users = this.loadUsers();
        this.currentUser = this.getSessionUser();
    }

    loadUsers() {
        const stored = localStorage.getItem('loanbault_users');
        if (stored) return JSON.parse(stored);
        
        // Start with empty user list - no demo accounts
        // Users must create their own accounts
        return [];
    }

    login(email, password, role) {
        const user = this.users.find(u => 
            u.email === email && u.password === password && u.role === role
        );

        if (user) {
            const session = {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                loginTime: new Date()
            };
            sessionStorage.setItem('loanbault_session', JSON.stringify(session));
            return true;
        }
        return false;
    }

    logout() {
        sessionStorage.removeItem('loanbault_session');
        window.location.href = 'index.html';
    }

    getSessionUser() {
        const session = sessionStorage.getItem('loanbault_session');
        return session ? JSON.parse(session) : null;
    }

    isAuthenticated() {
        return this.getSessionUser() !== null;
    }

    saveUsers() {
        localStorage.setItem('loanbault_users', JSON.stringify(this.users));
    }

    addUser(user) {
        user.id = String(this.users.length + 1);
        user.createdAt = new Date();
        this.users.push(user);
        this.saveUsers();
        return user;
    }

    updateUser(id, updates) {
        const user = this.users.find(u => u.id === id);
        if (user) {
            Object.assign(user, updates);
            this.saveUsers();
        }
        return user;
    }

    deleteUser(id) {
        this.users = this.users.filter(u => u.id !== id);
        this.saveUsers();
    }
}

// Initialize Auth Manager
const authManager = new AuthManager();

// Logout handler for all dashboards
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            authManager.logout();
        });
    }
});

// Check authentication on dashboard pages
function checkAuth() {
    if (!authManager.isAuthenticated()) {
        window.location.href = 'index.html';
    }
}

// Set user info on dashboard
function setUserInfo() {
    const user = authManager.getSessionUser();
    if (user) {
        const userNameElements = document.querySelectorAll('#userName');
        userNameElements.forEach(el => {
            el.textContent = user.name || 'User';
        });
    }
}
