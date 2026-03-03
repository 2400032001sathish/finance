// Database Module - Local Storage based data management
class LoanDatabase {
    constructor() {
        this.loans = this.loadLoans();
        this.applications = this.loadApplications();
        this.transactions = this.loadTransactions();
        this.payments = this.loadPayments();
    }

    // ============ LOANS ============
    loadLoans() {
        const stored = localStorage.getItem('loanbault_loans');
        return stored ? JSON.parse(stored) : this.generateSampleLoans();
    }

    generateSampleLoans() {
        return [
            {
                id: 'LOAN001',
                title: 'Personal Loan',
                lenderId: '2',
                borrowerId: '3',
                amount: 5000,
                interestRate: 8.5,
                duration: 24,
                status: 'active',
                createdAt: new Date('2024-01-15'),
                startDate: new Date('2024-02-01'),
                dueDate: new Date('2026-02-01'),
                monthlyPayment: 250,
                paidAmount: 500,
                remainingBalance: 4500,
                description: 'General purpose personal loan'
            },
            {
                id: 'LOAN002',
                title: 'Education Loan',
                lenderId: '2',
                borrowerId: '3',
                amount: 15000,
                interestRate: 6.5,
                duration: 60,
                status: 'active',
                createdAt: new Date('2024-02-10'),
                startDate: new Date('2024-03-01'),
                dueDate: new Date('2029-03-01'),
                monthlyPayment: 300,
                paidAmount: 600,
                remainingBalance: 14400,
                description: 'Education and skill development'
            }
        ];
    }

    saveLoans() {
        localStorage.setItem('loanbault_loans', JSON.stringify(this.loans));
    }

    createLoan(loanData) {
        const loan = {
            id: 'LOAN' + String(this.loans.length + 1).padStart(3, '0'),
            ...loanData,
            createdAt: new Date(),
            status: 'active',
            paidAmount: 0,
            remainingBalance: loanData.amount
        };
        this.loans.push(loan);
        this.saveLoans();
        return loan;
    }

    getLoansByLender(lenderId) {
        return this.loans.filter(l => l.lenderId === lenderId);
    }

    getLoansByBorrower(borrowerId) {
        return this.loans.filter(l => l.borrowerId === borrowerId);
    }

    updateLoan(loanId, updates) {
        const loan = this.loans.find(l => l.id === loanId);
        if (loan) {
            Object.assign(loan, updates);
            this.saveLoans();
        }
        return loan;
    }

    // ============ APPLICATIONS ============
    loadApplications() {
        const stored = localStorage.getItem('loanbault_applications');
        return stored ? JSON.parse(stored) : this.generateSampleApplications();
    }

    generateSampleApplications() {
        return [
            {
                id: 'APP001',
                borrowerId: '3',
                loanOfferId: 'OFFER001',
                amount: 3000,
                status: 'pending',
                creditScore: 720,
                createdAt: new Date('2024-10-01')
            }
        ];
    }

    saveApplications() {
        localStorage.setItem('loanbault_applications', JSON.stringify(this.applications));
    }

    createApplication(appData) {
        const app = {
            id: 'APP' + String(this.applications.length + 1).padStart(3, '0'),
            ...appData,
            createdAt: new Date(),
            status: 'pending'
        };
        this.applications.push(app);
        this.saveApplications();
        return app;
    }

    getApplicationsByBorrower(borrowerId) {
        return this.applications.filter(a => a.borrowerId === borrowerId);
    }

    getApplicationsByLender(lenderId) {
        return this.applications.filter(a => a.lenderId === lenderId);
    }

    updateApplication(appId, status) {
        const app = this.applications.find(a => a.id === appId);
        if (app) {
            app.status = status;
            this.saveApplications();
        }
        return app;
    }

    // ============ PAYMENTS ============
    loadPayments() {
        const stored = localStorage.getItem('loanbault_payments');
        return stored ? JSON.parse(stored) : this.generateSamplePayments();
    }

    generateSamplePayments() {
        return [
            {
                id: 'PAY001',
                loanId: 'LOAN001',
                paymentNumber: 1,
                dueDate: new Date('2024-03-01'),
                principal: 200,
                interest: 35.42,
                totalAmount: 235.42,
                status: 'paid',
                paidDate: new Date('2024-02-28')
            },
            {
                id: 'PAY002',
                loanId: 'LOAN001',
                paymentNumber: 2,
                dueDate: new Date('2024-04-01'),
                principal: 200,
                interest: 34.04,
                totalAmount: 234.04,
                status: 'paid',
                paidDate: new Date('2024-03-31')
            },
            {
                id: 'PAY003',
                loanId: 'LOAN001',
                paymentNumber: 3,
                dueDate: new Date('2024-11-01'),
                principal: 200,
                interest: 32.67,
                totalAmount: 232.67,
                status: 'pending',
                paidDate: null
            }
        ];
    }

    savePayments() {
        localStorage.setItem('loanbault_payments', JSON.stringify(this.payments));
    }

    getPaymentsByLoan(loanId) {
        return this.payments.filter(p => p.loanId === loanId);
    }

    recordPayment(paymentId, amount) {
        const payment = this.payments.find(p => p.id === paymentId);
        if (payment) {
            payment.status = 'paid';
            payment.paidDate = new Date();
            this.savePayments();
        }
        return payment;
    }

    // ============ TRANSACTIONS ============
    loadTransactions() {
        const stored = localStorage.getItem('loanbault_transactions');
        return stored ? JSON.parse(stored) : this.generateSampleTransactions();
    }

    generateSampleTransactions() {
        return [
            {
                id: 'TXN001',
                userId: '3',
                type: 'payment',
                amount: 235.42,
                status: 'completed',
                date: new Date('2024-02-28'),
                description: 'Loan Payment - LOAN001'
            },
            {
                id: 'TXN002',
                userId: '2',
                type: 'deposit',
                amount: 5000,
                status: 'completed',
                date: new Date('2024-02-01'),
                description: 'Loan Disbursement - LOAN001'
            },
            {
                id: 'TXN003',
                userId: '3',
                type: 'payment',
                amount: 234.04,
                status: 'completed',
                date: new Date('2024-03-31'),
                description: 'Loan Payment - LOAN001'
            }
        ];
    }

    saveTransactions() {
        localStorage.setItem('loanbault_transactions', JSON.stringify(this.transactions));
    }

    recordTransaction(txnData) {
        const txn = {
            id: 'TXN' + String(this.transactions.length + 1).padStart(3, '0'),
            ...txnData,
            date: new Date(),
            status: 'completed'
        };
        this.transactions.push(txn);
        this.saveTransactions();
        return txn;
    }

    getTransactionsByUser(userId) {
        return this.transactions.filter(t => t.userId === userId);
    }

    // ============ ANALYTICS ============
    calculatePortfolioMetrics() {
        const activeLoanStats = {
            totalLoans: this.loans.length,
            totalAmount: this.loans.reduce((sum, l) => sum + l.amount, 0),
            totalOutstanding: this.loans.reduce((sum, l) => sum + l.remainingBalance, 0),
            avgInterestRate: this.loans.reduce((sum, l) => sum + l.interestRate, 0) / this.loans.length,
            completedLoans: this.loans.filter(l => l.status === 'completed').length,
            defaultedLoans: this.loans.filter(l => l.status === 'defaulted').length,
            totalPaidAmount: this.loans.reduce((sum, l) => sum + l.paidAmount, 0)
        };

        return activeLoanStats;
    }

    calculateInterestEarned() {
        return this.payments
            .filter(p => p.status === 'paid')
            .reduce((sum, p) => sum + p.interest, 0);
    }

    getMonthlyStats() {
        const stats = {};
        this.loans.forEach(loan => {
            const month = loan.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            stats[month] = (stats[month] || 0) + 1;
        });
        return stats;
    }
}

// Initialize Database
const db = new LoanDatabase();
