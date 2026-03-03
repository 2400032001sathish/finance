// Borrower Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setUserInfo();
    initBorrowerDashboard();
});

function initBorrowerDashboard() {
    setupNavigation();
    loadDashboardData();
    setupPaymentModal();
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
    document.querySelectorAll('.page-content').forEach(p => {
        p.style.display = 'none';
    });

    // Convert hyphenated page names to camelCase (e.g., 'active-loans' -> 'activeLoans')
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
        apply: 'Apply for a Loan',
        'active-loans': 'My Active Loans',
        applications: 'My Applications',
        payments: 'Payment Schedule',
        documents: 'Loan Documents',
        profile: 'My Profile',
        settings: 'Account Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

    loadPageData(page);
}

function loadDashboardData() {
    const currentUser = authManager.getSessionUser();
    const borrowerLoans = db.getLoansByBorrower(currentUser.id);
    const upcomingPayments = db.payments.filter(p => p.status === 'pending').length;

    // Update stats
    document.getElementById('activeLoansCount').textContent = borrowerLoans.filter(l => l.status === 'active').length;
    document.getElementById('totalBorrowed').textContent = '$' + borrowerLoans.reduce((sum, l) => sum + l.amount, 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
    
    const nextPayment = db.payments.find(p => p.status === 'pending' && borrowerLoans.some(l => l.id === p.loanId));
    document.getElementById('nextPayment').textContent = nextPayment ? 
        '$' + nextPayment.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '-';
    
    document.getElementById('creditScore').textContent = '720';
    document.getElementById('pendingPayments').textContent = upcomingPayments;

    // Load loans overview
    loadLoansOverview(borrowerLoans);
    
    // Load upcoming payments
    loadUpcomingPayments(borrowerLoans);
}

function loadLoansOverview(loans) {
    const container = document.getElementById('loansOverviewContainer');
    if (!container) return;

    container.innerHTML = loans.map(loan => {
        const progress = (loan.paidAmount / loan.amount) * 100;
        return `
            <div class="loan-card">
                <div class="loan-card-header">
                    <h3>${loan.title}</h3>
                    <span class="badge badge-info">${loan.status}</span>
                </div>
                <div class="loan-progress">
                    <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px;">
                        <span>Progress</span>
                        <span>${progress.toFixed(1)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-bar-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border-color);">
                    <div>
                        <p style="color: var(--text-light); font-size: 12px;">Amount</p>
                        <strong>$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 12px;">Interest Rate</p>
                        <strong>${loan.interestRate.toFixed(2)}%</strong>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 12px;">Paid</p>
                        <strong>$${loan.paidAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                    </div>
                    <div>
                        <p style="color: var(--text-light); font-size: 12px;">Remaining</p>
                        <strong>$${loan.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                    </div>
                </div>
                <button class="btn btn-small btn-primary" style="width: 100%; margin-top: 15px;" onclick="viewLoanDetail('${loan.id}')">View Details</button>
            </div>
        `;
    }).join('');
}

function loadUpcomingPayments(loans) {
    const tableBody = document.getElementById('upcomingPaymentsBody');
    const upcomingPayments = db.payments.filter(p => p.status === 'pending' && loans.some(l => l.id === p.loanId));

    tableBody.innerHTML = upcomingPayments.map(payment => {
        const loan = db.loans.find(l => l.id === payment.loanId);
        return `
            <tr>
                <td>${payment.loanId}</td>
                <td>${new Date(payment.dueDate).toLocaleDateString()}</td>
                <td>$${payment.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>$${payment.principal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>$${payment.interest.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge" style="background-color: rgba(245, 158, 11, 0.1); color: var(--warning-color);">Pending</span></td>
            </tr>
        `;
    }).join('');
}

function loadPageData(page) {
    const currentUser = authManager.getSessionUser();
    const borrowerLoans = db.getLoansByBorrower(currentUser.id);

    switch(page) {
        case 'apply':
            loadLoanOffers();
            break;
        case 'active-loans':
            loadActiveLoans(borrowerLoans);
            break;
        case 'applications':
            loadBorrowerApplications(currentUser.id);
            break;
        case 'payments':
            loadPaymentSchedule(borrowerLoans);
            break;
        case 'documents':
            loadDocuments();
            break;
        case 'profile':
            loadProfile(currentUser);
            break;
    }
}

function loadLoanOffers() {
    const offers = [
        {
            id: 'OFFER001',
            title: 'Personal Loan',
            amount: 10000,
            interestRate: 8.5,
            duration: 24,
            minCredit: 600,
            lender: 'John Lender'
        },
        {
            id: 'OFFER002',
            title: 'Education Loan',
            amount: 25000,
            interestRate: 6.5,
            duration: 60,
            minCredit: 650,
            lender: 'John Lender'
        },
        {
            id: 'OFFER003',
            title: 'Business Loan',
            amount: 50000,
            interestRate: 10,
            duration: 36,
            minCredit: 700,
            lender: 'John Lender'
        }
    ];

    const container = document.getElementById('loanOffersContainer');
    container.innerHTML = offers.map(offer => `
        <div class="loan-offer-card">
            <div class="loan-offer-title">${offer.title}</div>
            <p style="color: var(--text-light); font-size: 13px; margin: 5px 0;">By ${offer.lender}</p>
            <div class="loan-offer-details">
                <div class="loan-detail">
                    <span class="loan-detail-label">Amount</span>
                    <span class="loan-detail-value">$${offer.amount.toLocaleString()}</span>
                </div>
                <div class="loan-detail">
                    <span class="loan-detail-label">Interest Rate</span>
                    <span class="loan-detail-value">${offer.interestRate}%</span>
                </div>
                <div class="loan-detail">
                    <span class="loan-detail-label">Duration</span>
                    <span class="loan-detail-value">${offer.duration}m</span>
                </div>
                <div class="loan-detail">
                    <span class="loan-detail-label">Min Credit</span>
                    <span class="loan-detail-value">${offer.minCredit}</span>
                </div>
            </div>
            <button class="btn btn-primary" style="width: 100%; margin-top: 15px;" onclick="applyForLoan('${offer.id}')">Apply Now</button>
        </div>
    `).join('');
}

function loadActiveLoans(loans) {
    const tableBody = document.getElementById('activeLoansTableBody');
    tableBody.innerHTML = loans.filter(l => l.status === 'active').map(loan => {
        const lender = authManager.users.find(u => u.id === loan.lenderId);
        const progress = (loan.paidAmount / loan.amount) * 100;
        return `
            <tr>
                <td>${loan.id}</td>
                <td>${lender?.name || 'Unknown'}</td>
                <td>$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>${loan.interestRate.toFixed(2)}%</td>
                <td>
                    <div style="width: 100px; background-color: #e2e8f0; border-radius: 4px; overflow: hidden; margin-bottom: 5px;">
                        <div style="width: ${progress}%; height: 6px; background-color: #2563eb;"></div>
                    </div>
                    ${progress.toFixed(1)}%
                </td>
                <td><span class="badge badge-success">${loan.status}</span></td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewLoanDetail('${loan.id}')">View</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadBorrowerApplications(borrowerId) {
    const applications = db.getApplicationsByBorrower(borrowerId);
    const tableBody = document.getElementById('applicationsTableBody');

    tableBody.innerHTML = applications.map(app => `
        <tr>
            <td>${app.id}</td>
            <td>John Lender</td>
            <td>$${app.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td><span class="badge" style="background-color: rgba(245, 158, 11, 0.1); color: var(--warning-color);">${app.status}</span></td>
            <td>${new Date(app.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-small btn-primary" onclick="viewApplication('${app.id}')">View</button>
            </td>
        </tr>
    `).join('');
}

function loadPaymentSchedule(loans) {
    const tableBody = document.getElementById('paymentsTableBody');
    const payments = [];

    loans.forEach(loan => {
        const loanPayments = db.getPaymentsByLoan(loan.id);
        payments.push(...loanPayments.map(p => ({ ...p, loanName: loan.title })));
    });

    tableBody.innerHTML = payments.map(payment => `
        <tr>
            <td>${payment.loanId}</td>
            <td>${payment.paymentNumber}</td>
            <td>${new Date(payment.dueDate).toLocaleDateString()}</td>
            <td>$${payment.principal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td>$${payment.interest.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td>$${payment.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            <td><span class="badge ${payment.status === 'paid' ? 'badge-success' : 'badge-warning'}">${payment.status}</span></td>
            <td>
                ${payment.status === 'pending' ? `<button class="btn btn-small btn-primary" onclick="makePayment('${payment.id}', ${payment.totalAmount})">Pay</button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function loadDocuments() {
    const tableBody = document.getElementById('documentsTableBody');
    tableBody.innerHTML = `
        <tr>
            <td>ID Card</td>
            <td>LOAN001</td>
            <td>2024-02-01</td>
            <td><span class="badge badge-success">Verified</span></td>
        </tr>
        <tr>
            <td>Income Proof</td>
            <td>LOAN001</td>
            <td>2024-02-01</td>
            <td><span class="badge badge-success">Verified</span></td>
        </tr>
    `;
}

function loadProfile(user) {
    document.getElementById('profileName').value = user.name;
    document.getElementById('profileEmail').value = user.email;
}

function setupPaymentModal() {
    const closeBtn = document.querySelector('#paymentModal .close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            document.getElementById('paymentModal').classList.remove('active');
        });
    }

    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Payment submitted successfully!');
            document.getElementById('paymentModal').classList.remove('active');
        });
    }
}

function makePayment(paymentId, amount) {
    const modal = document.getElementById('paymentModal');
    document.getElementById('paymentForm').reset();
    document.getElementById('paymentForm').elements['amount'].value = amount;
    modal.classList.add('active');
}

function applyForLoan(offerId) {
    const currentUser = authManager.getSessionUser();
    const application = {
        borrowerId: currentUser.id,
        loanOfferId: offerId,
        amount: 5000,
        creditScore: 720
    };
    db.createApplication(application);
    alert('Application submitted! Our lenders will review it soon.');
}

function viewLoanDetail(loanId) {
    const loan = db.loans.find(l => l.id === loanId);
    alert(`Loan: ${loan.title}\nAmount: $${loan.amount}\nRate: ${loan.interestRate}%\nStatus: ${loan.status}`);
}
