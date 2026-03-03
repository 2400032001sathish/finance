// Sample Data Structure Reference
// This file documents the data structures used in LoanVault

// ============ USERS ============
const userExample = {
    id: '1',
    name: 'Admin User',
    email: 'admin@loanbault.com',
    password: 'password123',
    role: 'admin', // 'admin', 'lender', 'borrower', 'analyst'
    status: 'active', // 'active', 'inactive', 'suspended'
    createdAt: new Date('2024-01-01')
};

// ============ LOANS ============
const loanExample = {
    id: 'LOAN001',
    title: 'Personal Loan',
    lenderId: '2',          // ID of the lending user
    borrowerId: '3',        // ID of the borrowing user
    amount: 5000,           // Loan principal amount
    interestRate: 8.5,      // Annual interest rate (%)
    duration: 24,           // Loan duration in months
    status: 'active',       // 'pending', 'active', 'completed', 'defaulted'
    createdAt: new Date('2024-01-15'),
    startDate: new Date('2024-02-01'),
    dueDate: new Date('2026-02-01'),
    monthlyPayment: 250,    // Calculated monthly payment
    paidAmount: 500,        // Total amount paid so far
    remainingBalance: 4500, // Remaining balance
    description: 'General purpose personal loan'
};

// ============ APPLICATIONS ============
const applicationExample = {
    id: 'APP001',
    borrowerId: '3',        // ID of applicant
    lenderId: '2',          // ID of lender (optional)
    loanOfferId: 'OFFER001', // ID of loan offer being applied for
    amount: 3000,           // Amount requested
    status: 'pending',      // 'pending', 'approved', 'rejected'
    creditScore: 720,       // Applicant's credit score
    createdAt: new Date('2024-10-01')
};

// ============ PAYMENTS ============
const paymentExample = {
    id: 'PAY001',
    loanId: 'LOAN001',
    paymentNumber: 1,       // Which payment number in sequence
    dueDate: new Date('2024-03-01'),
    principal: 200,         // Principal portion of payment
    interest: 35.42,        // Interest portion of payment
    totalAmount: 235.42,    // Total payment amount
    status: 'paid',         // 'paid', 'pending', 'overdue'
    paidDate: new Date('2024-02-28') // null if not yet paid
};

// ============ TRANSACTIONS ============
const transactionExample = {
    id: 'TXN001',
    userId: '3',
    type: 'payment',        // 'deposit', 'payment', 'interest', 'fee'
    amount: 235.42,
    status: 'completed',    // 'completed', 'pending', 'failed'
    date: new Date('2024-02-28'),
    description: 'Loan Payment - LOAN001'
};

// ============ LOAN OFFERS ============
const loanOfferExample = {
    id: 'OFFER001',
    lenderId: '2',
    title: 'Personal Loan',
    amount: 10000,          // Amount to be lent
    interestRate: 8.5,      // Annual interest rate
    duration: 24,           // Duration in months
    minCreditScore: 600,    // Minimum credit score required
    maxPerBorrower: 50000,  // Maximum per single borrower
    status: 'active',       // 'active', 'closed', 'draft'
    description: 'Flexible personal loan for various purposes',
    autoApprove: false,     // Auto-approve if criteria met
    createdAt: new Date('2024-01-01'),
    borrowersCount: 1       // Number of active borrowers
};

// ============ PORTFOLIO METRICS ============
const portfolioMetricsExample = {
    totalLoans: 2,
    totalAmount: 20000,
    totalOutstanding: 18900,  // Amount still owed
    avgInterestRate: 7.5,
    completedLoans: 0,
    defaultedLoans: 0,
    totalPaidAmount: 1100,
    defaultRate: 0,           // Percentage
    portfolioGrowth: '+12.5%',
    ltvRatio: '82%',          // Loan-to-Value
    collectionRate: '94%',
    riskAdjustedReturn: '8.3%'
};

// ============ RISK ASSESSMENT ============
const riskAssessmentExample = {
    loanId: 'LOAN001',
    creditScore: 720,
    dtiRatio: 0.35,
    loanToIncome: 0.22,
    riskScore: 35,            // 0-100 scale
    riskLevel: 'low',         // 'low', 'medium', 'high'
    recommendations: [
        'Monitor borrower payment history',
        'Review annual income verification',
        'Consider rate adjustment based on market'
    ]
};

// ============ BORROWER PROFILE ============
const borrowerProfileExample = {
    id: '3',
    name: 'Jane Borrower',
    email: 'borrower@loanbault.com',
    phone: '(555) 123-4567',
    dateOfBirth: '1990-05-15',
    annualIncome: 60000,
    employmentStatus: 'employed',
    creditScore: 720,
    address: '123 Main St',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62701'
};

// ============ LENDER PROFILE ============
const lenderProfileExample = {
    id: '2',
    name: 'John Lender',
    email: 'lender@loanbault.com',
    phone: '(555) 987-6543',
    companyName: 'LoanCorp Inc.',
    totalLoansIssued: 2,
    totalAmountIssued: 20000,
    interestEarned: 1200,
    portfolioValue: 18900
};

// ============ DOCUMENT ============
const documentExample = {
    id: 'DOC001',
    borrowerId: '3',
    loanId: 'LOAN001',
    type: 'id_card',        // 'id_card', 'income_proof', 'bank_statement', 'employment_letter'
    fileName: 'id_card.pdf',
    uploadDate: new Date('2024-02-01'),
    status: 'verified',     // 'uploaded', 'verified', 'rejected'
    fileSize: '2.5 MB'
};

// ============ SETTINGS ============
const platformSettingsExample = {
    commissionRate: 2.5,        // Platform fee percentage
    minLoanAmount: 100,
    maxLoanAmount: 1000000,
    minInterestRate: 2,
    maxInterestRate: 30,
    emailNotifications: true,
    smsAlerts: true,
    dailyReports: false
};

// ============ KEY FORMULAS ============

// Monthly Payment Calculation (Amortization)
function calculateMonthlyPayment(principal, annualRate, months) {
    const monthlyRate = annualRate / 100 / 12;
    if (monthlyRate === 0) return principal / months;
    return (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) / 
           (Math.pow(1 + monthlyRate, months) - 1);
}

// Interest for a month
function calculateMonthInterest(remainingBalance, annualRate) {
    const monthlyRate = annualRate / 100 / 12;
    return remainingBalance * monthlyRate;
}

// Principal for a month
function calculateMonthPrincipal(monthlyPayment, monthlyInterest) {
    return monthlyPayment - monthlyInterest;
}

// Default Rate
function calculateDefaultRate(defaultedLoans, totalLoans) {
    return totalLoans > 0 ? (defaultedLoans / totalLoans) * 100 : 0;
}

// Collection Rate
function calculateCollectionRate(amountCollected, amountDue) {
    return amountDue > 0 ? (amountCollected / amountDue) * 100 : 0;
}

// Loan-to-Value Ratio
function calculateLTV(loanAmount, collateralValue) {
    return (loanAmount / collateralValue) * 100;
}

// Debt-to-Income Ratio
function calculateDTI(totalDebtPayments, monthlyIncome) {
    return (totalDebtPayments / monthlyIncome) * 100;
}

// Risk Score (simplified)
function calculateRiskScore(creditScore, dtiRatio, loanToValueRatio) {
    let score = 0;
    // Credit score component (0-40 points)
    if (creditScore >= 750) score += 0;
    else if (creditScore >= 700) score += 10;
    else if (creditScore >= 650) score += 20;
    else if (creditScore >= 600) score += 30;
    else score += 40;
    
    // DTI component (0-30 points)
    if (dtiRatio <= 0.20) score += 0;
    else if (dtiRatio <= 0.35) score += 10;
    else if (dtiRatio <= 0.50) score += 20;
    else score += 30;
    
    // LTV component (0-30 points)
    if (loanToValueRatio <= 0.70) score += 0;
    else if (loanToValueRatio <= 0.85) score += 10;
    else if (loanToValueRatio <= 1.00) score += 20;
    else score += 30;
    
    return score;
}

// Export structures for reference
export {
    userExample,
    loanExample,
    applicationExample,
    paymentExample,
    transactionExample,
    loanOfferExample,
    portfolioMetricsExample,
    riskAssessmentExample,
    borrowerProfileExample,
    lenderProfileExample,
    documentExample,
    platformSettingsExample
};
