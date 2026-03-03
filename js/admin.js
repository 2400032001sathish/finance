// Admin Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setUserInfo();
    initAdminDashboard();
});

function initAdminDashboard() {
    setupNavigation();
    loadDashboardData();
    setupModalHandlers();
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    // Hide all pages
    document.querySelectorAll('.page-content').forEach(p => {
        p.style.display = 'none';
    });

    // Convert hyphenated page names to camelCase (e.g., 'my-loans' -> 'myLoans')
    const camelCasePage = page.split('-').map((word, index) => {
        return index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1);
    }).join('');
    
    // Show selected page
    const pageId = camelCasePage + 'Page';
    const pageElement = document.getElementById(pageId);
    if (pageElement) {
        pageElement.style.display = 'block';
    }

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        users: 'Manage Users',
        loans: 'All Loans',
        transactions: 'Transactions',
        security: 'Security Dashboard',
        reports: 'Reports',
        settings: 'System Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

    // Load page-specific data
    loadPageData(page);
}

function loadDashboardData() {
    const metrics = db.calculatePortfolioMetrics();
    const users = authManager.users;

    // Update stats
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalLoans').textContent = metrics.totalLoans;
    document.getElementById('totalOutstanding').textContent = '$' + metrics.totalOutstanding.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    document.getElementById('platformRevenue').textContent = '$' + (metrics.totalAmount * 0.025).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    // Populate activity table
    const activityTableBody = document.getElementById('activityTableBody');
    const recentTransactions = db.transactions.slice(-5).reverse();
    
    activityTableBody.innerHTML = recentTransactions.map(txn => {
        const user = authManager.users.find(u => u.id === txn.userId);
        return `
            <tr>
                <td>${new Date(txn.date).toLocaleTimeString()}</td>
                <td>${user?.name || 'Unknown'}</td>
                <td>${txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}</td>
                <td><span class="badge badge-success">${txn.status}</span></td>
            </tr>
        `;
    }).join('');
}

function loadPageData(page) {
    switch(page) {
        case 'users':
            loadUsersPage();
            break;
        case 'loans':
            loadLoansPage();
            break;
        case 'transactions':
            loadTransactionsPage();
            break;
        case 'security':
            loadSecurityPage();
            break;
        case 'reports':
            loadReportsPage();
            break;
    }
}

function loadUsersPage() {
    const usersTableBody = document.getElementById('usersTableBody');
    usersTableBody.innerHTML = authManager.users.map(user => `
        <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</td>
            <td><span class="badge badge-success">${user.status}</span></td>
            <td>${new Date(user.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-small btn-primary" onclick="editUser('${user.id}')">Edit</button>
                <button class="btn btn-small btn-danger" onclick="deleteUser('${user.id}')">Delete</button>
            </td>
        </tr>
    `).join('');

    // Add User Button
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.onclick = () => showUserModal();
    }
}

function loadLoansPage() {
    const loansTableBody = document.getElementById('loansTableBody');
    loansTableBody.innerHTML = db.loans.map(loan => {
        const borrower = authManager.users.find(u => u.id === loan.borrowerId);
        const lender = authManager.users.find(u => u.id === loan.lenderId);
        const progress = (loan.paidAmount / loan.amount) * 100;

        return `
            <tr>
                <td>${loan.id}</td>
                <td>${borrower?.name || 'Unknown'}</td>
                <td>${lender?.name || 'Unknown'}</td>
                <td>$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge badge-info">${loan.status}</span></td>
                <td>
                    <div style="width: 100px; background-color: #e2e8f0; border-radius: 4px; overflow: hidden;">
                        <div style="width: ${progress}%; height: 6px; background-color: #2563eb;"></div>
                    </div>
                    ${progress.toFixed(1)}%
                </td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewLoanDetails('${loan.id}')">View</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadTransactionsPage() {
    const transTableBody = document.getElementById('transTableBody');
    transTableBody.innerHTML = db.transactions.slice().reverse().map(txn => {
        const user = authManager.users.find(u => u.id === txn.userId);
        return `
            <tr>
                <td>${txn.id}</td>
                <td>${user?.name || 'Unknown'}</td>
                <td>${txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}</td>
                <td>$${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge badge-success">${txn.status}</span></td>
                <td>${new Date(txn.date).toLocaleDateString()}</td>
                <td>${txn.description}</td>
            </tr>
        `;
    }).join('');
}

function loadSecurityPage() {
    // Security page displays static data
    console.log('Security page loaded');
}

function loadReportsPage() {
    const metrics = db.calculatePortfolioMetrics();
    const activeUsers = authManager.users.filter(u => u.status === 'active').length;
    const newUsers = authManager.users.filter(u => {
        const createdDate = new Date(u.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return createdDate > thirtyDaysAgo;
    }).length;

    document.getElementById('reportRevenue').textContent = '$' + (metrics.totalAmount * 0.025).toLocaleString('en-US', { minimumFractionDigits: 2 });
    document.getElementById('reportLoans').textContent = metrics.totalLoans;
    document.getElementById('reportActiveUsers').textContent = activeUsers;
    document.getElementById('reportNewUsers').textContent = newUsers;
    document.getElementById('reportHighRiskLoans').textContent = Math.floor(metrics.totalLoans * 0.15);
}

function showUserModal() {
    const modal = document.getElementById('userModal');
    document.getElementById('userForm').reset();
    modal.classList.add('active');
}

function editUser(userId) {
    const user = authManager.users.find(u => u.id === userId);
    if (user) {
        const form = document.getElementById('userForm');
        form.elements['name'].value = user.name;
        form.elements['email'].value = user.email;
        form.elements['role'].value = user.role;
        form.elements['status'].value = user.status;
        
        const modal = document.getElementById('userModal');
        modal.classList.add('active');
        
        // Store user id for update
        form.dataset.userId = userId;
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        authManager.deleteUser(userId);
        loadUsersPage();
        alert('User deleted successfully');
    }
}

function viewLoanDetails(loanId) {
    const loan = db.loans.find(l => l.id === loanId);
    const borrower = authManager.users.find(u => u.id === loan.borrowerId);
    
    console.log('Viewing loan details:', loan);
    alert(`Loan: ${loan.title}\nBorrower: ${borrower?.name}\nAmount: $${loan.amount}\nStatus: ${loan.status}`);
}

function setupModalHandlers() {
    const modal = document.getElementById('userModal');
    const closeBtn = modal?.querySelector('.close-btn');
    const closeModal = modal?.querySelectorAll('.close-modal');
    const userForm = document.getElementById('userForm');

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    closeModal?.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    });

    if (userForm) {
        userForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userId = userForm.dataset.userId;
            const formData = {
                name: userForm.elements['name'].value,
                email: userForm.elements['email'].value,
                role: userForm.elements['role'].value,
                status: userForm.elements['status'].value
            };

            if (userId) {
                authManager.updateUser(userId, formData);
            } else {
                authManager.addUser(formData);
            }

            modal.classList.remove('active');
            loadUsersPage();
            alert('User saved successfully');
        });
    }
}
