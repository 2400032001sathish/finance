// Lender Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setUserInfo();
    initLenderDashboard();
});

function initLenderDashboard() {
    setupNavigation();
    loadDashboardData();
    setupEventHandlers();
}

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const currentUser = authManager.getSessionUser();
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    document.querySelectorAll('.page-content').forEach(p => {
        p.style.display = 'none';
    });

    // Convert hyphenated page names to camelCase (e.g., 'my-loans' -> 'myLoans')
    const camelCasePage = page.split('-').map((word, index) => {
        return index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1);
    }).join('');
    
    const pageId = camelCasePage + 'Page';
    const pageElement = document.getElementById(pageId);
    if (pageElement) {
        pageElement.style.display = 'block';
    }

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    const titles = {
        dashboard: 'Dashboard',
        'create-loan': 'Create Loan Offer',
        'my-loans': 'My Loan Offers',
        applications: 'Loan Applications',
        payments: 'Payment Tracking',
        borrowers: 'My Borrowers',
        analytics: 'Analytics & Reports',
        settings: 'Account Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

    loadPageData(page);
}

function loadDashboardData() {
    const currentUser = authManager.getSessionUser();
    const lenderLoans = db.getLoansByLender(currentUser.id);
    const metrics = db.calculatePortfolioMetrics();
    const interestEarned = db.calculateInterestEarned();

    // Update stats
    document.getElementById('activeLoans').textContent = lenderLoans.filter(l => l.status === 'active').length;
    document.getElementById('totalLent').textContent = '$' + lenderLoans.reduce((sum, l) => sum + l.amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
    document.getElementById('interestEarned').textContent = '$' + interestEarned.toLocaleString('en-US', { minimumFractionDigits: 2 });
    
    const uniqueBorrowers = new Set(lenderLoans.map(l => l.borrowerId)).size;
    document.getElementById('activeBorrowers').textContent = uniqueBorrowers;

    // Populate activity table
    const activityTableBody = document.getElementById('activityTableBody');
    const recentTransactions = db.transactions
        .filter(t => lenderLoans.some(l => t.description.includes(l.id)))
        .slice(-5)
        .reverse();
    
    activityTableBody.innerHTML = recentTransactions.map(txn => {
        const user = authManager.users.find(u => u.id === txn.userId);
        return `
            <tr>
                <td>${user?.name || 'Unknown'}</td>
                <td>${txn.description.match(/LOAN\d+/)?.[0] || 'N/A'}</td>
                <td>$${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>${txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}</td>
                <td>${new Date(txn.date).toLocaleDateString()}</td>
            </tr>
        `;
    }).join('');
}

function loadPageData(page) {
    switch(page) {
        case 'create-loan':
            setupCreateLoanForm();
            break;
        case 'my-loans':
            loadMyLoans();
            break;
        case 'applications':
            loadApplications();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'borrowers':
            loadBorrowers();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

function setupCreateLoanForm() {
    const form = document.getElementById('createLoanForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const currentUser = authManager.getSessionUser();

        const loanData = {
            title: form.elements['title'].value,
            amount: parseFloat(form.elements['amount'].value),
            duration: parseInt(form.elements['duration'].value),
            interestRate: parseFloat(form.elements['interestRate'].value),
            minCreditScore: parseInt(form.elements['minCreditScore'].value),
            maxPerBorrower: parseFloat(form.elements['maxPerBorrower'].value),
            description: form.elements['description'].value,
            lenderId: currentUser.id,
            borrowerId: null,
            status: 'pending',
            monthlyPayment: calculateMonthlyPayment(
                parseFloat(form.elements['amount'].value),
                parseFloat(form.elements['interestRate'].value) / 100 / 12,
                parseInt(form.elements['duration'].value)
            )
        };

        db.createLoan(loanData);
        form.reset();
        alert('Loan offer created successfully!');
    });
}

function calculateMonthlyPayment(principal, monthlyRate, months) {
    if (monthlyRate === 0) return principal / months;
    return (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) / 
           (Math.pow(1 + monthlyRate, months) - 1);
}

function loadMyLoans() {
    const currentUser = authManager.getSessionUser();
    const myLoans = db.getLoansByLender(currentUser.id);
    const tableBody = document.getElementById('myLoansTableBody');

    tableBody.innerHTML = myLoans.map(loan => `
        <tr>
            <td>${loan.title}</td>
            <td>$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td>${loan.interestRate.toFixed(2)}%</td>
            <td>${loan.duration} months</td>
            <td><span class="badge badge-info">${loan.status}</span></td>
            <td>1</td>
            <td>
                <button class="btn btn-small btn-primary" onclick="viewLoanDetail('${loan.id}')">View</button>
                <button class="btn btn-small btn-secondary" onclick="editLoan('${loan.id}')">Edit</button>
            </td>
        </tr>
    `).join('');
}

function loadApplications() {
    const currentUser = authManager.getSessionUser();
    const applications = db.applications.filter(a => {
        const loan = db.loans.find(l => l.id === a.loanOfferId && l.lenderId === currentUser.id);
        return !!loan;
    });

    const tableBody = document.getElementById('applicationsTableBody');
    tableBody.innerHTML = applications.map(app => {
        const borrower = authManager.users.find(u => u.id === app.borrowerId);
        return `
            <tr>
                <td>${borrower?.name || 'Unknown'}</td>
                <td>Personal Loan</td>
                <td>$${app.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>${app.creditScore}</td>
                <td><span class="badge badge-warning" style="background-color: rgba(245, 158, 11, 0.1); color: var(--warning-color);">${app.status}</span></td>
                <td>${new Date(app.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn-small btn-success" onclick="approveApplication('${app.id}')">Approve</button>
                    <button class="btn btn-small btn-danger" onclick="rejectApplication('${app.id}')">Reject</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadPayments() {
    const currentUser = authManager.getSessionUser();
    const lenderLoans = db.getLoansByLender(currentUser.id);
    const payments = [];

    lenderLoans.forEach(loan => {
        const loanPayments = db.getPaymentsByLoan(loan.id);
        payments.push(...loanPayments);
    });

    const tableBody = document.getElementById('paymentsTableBody');
    tableBody.innerHTML = payments.map(payment => {
        const loan = db.loans.find(l => l.id === payment.loanId);
        const borrower = authManager.users.find(u => u.id === loan?.borrowerId);
        const daysOverdue = payment.status === 'pending' ? 
            Math.floor((new Date() - new Date(payment.dueDate)) / (1000 * 60 * 60 * 24)) : 0;

        return `
            <tr>
                <td>${borrower?.name || 'Unknown'}</td>
                <td>${payment.loanId}</td>
                <td>${new Date(payment.dueDate).toLocaleDateString()}</td>
                <td>$${payment.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge ${payment.status === 'paid' ? 'badge-success' : 'badge-warning'}">${payment.status}</span></td>
                <td>${daysOverdue > 0 ? daysOverdue : 0}</td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewPaymentDetail('${payment.id}')">View</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadBorrowers() {
    const currentUser = authManager.getSessionUser();
    const lenderLoans = db.getLoansByLender(currentUser.id);
    const borrowerSet = new Set(lenderLoans.map(l => l.borrowerId));
    const borrowers = Array.from(borrowerSet).map(id => authManager.users.find(u => u.id === id)).filter(Boolean);

    const container = document.querySelector('.borrowers-grid');
    if (container) {
        container.innerHTML = borrowers.map(borrower => `
            <div class="borrower-card">
                <img src="https://via.placeholder.com/80" alt="${borrower.name}">
                <h4>${borrower.name}</h4>
                <p>${borrower.email}</p>
                <p style="font-weight: 600; color: var(--primary-color);">Active Loans: ${lenderLoans.filter(l => l.borrowerId === borrower.id).length}</p>
                <button class="btn btn-small btn-primary" onclick="viewBorrowerDetail('${borrower.id}')">View Profile</button>
            </div>
        `).join('');
    }
}

function loadAnalytics() {
    const currentUser = authManager.getSessionUser();
    const lenderLoans = db.getLoansByLender(currentUser.id);
    const metrics = db.calculatePortfolioMetrics();

    document.getElementById('portfolioValue').textContent = '$' + lenderLoans.reduce((sum, l) => sum + l.amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
    document.getElementById('defaultRate').textContent = ((lenderLoans.filter(l => l.status === 'defaulted').length / lenderLoans.length || 0) * 100).toFixed(2) + '%';
    document.getElementById('avgROI').textContent = metrics.avgInterestRate.toFixed(2) + '%';
    document.getElementById('avgCredit').textContent = '720';
    document.getElementById('repeatBorrowers').textContent = '2';
    document.getElementById('newBorrowers').textContent = '1';
}

function setupEventHandlers() {
    const createLoanForm = document.getElementById('createLoanForm');
    if (createLoanForm) {
        createLoanForm.addEventListener('submit', setupCreateLoanForm);
    }
}

function approveApplication(appId) {
    db.updateApplication(appId, 'approved');
    alert('Application approved!');
    loadApplications();
}

function rejectApplication(appId) {
    db.updateApplication(appId, 'rejected');
    alert('Application rejected!');
    loadApplications();
}
