// Financial Analyst Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    setUserInfo();
    initAnalystDashboard();
});

function initAnalystDashboard() {
    setupNavigation();
    loadDashboardData();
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

    // Convert hyphenated page names to camelCase (e.g., 'loan-performance' -> 'loanPerformance')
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
        'portfolio-analysis': 'Portfolio Analysis',
        'risk-assessment': 'Risk Assessment',
        'borrower-analysis': 'Borrower Analysis',
        'loan-performance': 'Loan Performance',
        'financial-reports': 'Financial Reports',
        'market-trends': 'Market Trends',
        settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';

    loadPageData(page);
}

function loadDashboardData() {
    const metrics = db.calculatePortfolioMetrics();
    
    // Update stats
    document.getElementById('portfolioValue').textContent = '$' + metrics.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 });
    document.getElementById('totalActiveLoans').textContent = metrics.totalLoans;
    document.getElementById('avgInterestRate').textContent = metrics.avgInterestRate.toFixed(2) + '%';
    document.getElementById('defaultRate').textContent = ((metrics.defaultedLoans / metrics.totalLoans || 0) * 100).toFixed(2) + '%';

    // KPIs
    document.getElementById('portfolioGrowth').textContent = '+12.5%';
    document.getElementById('ltvRatio').textContent = '82%';
    document.getElementById('collectionRate').textContent = '94%';
    document.getElementById('rarr').textContent = '8.3%';

    // Generate sample charts data (would use Chart.js in production)
    console.log('Portfolio Metrics:', metrics);
}

function loadPageData(page) {
    switch(page) {
        case 'portfolio-analysis':
            loadPortfolioAnalysis();
            break;
        case 'risk-assessment':
            loadRiskAssessment();
            break;
        case 'borrower-analysis':
            loadBorrowerAnalysis();
            break;
        case 'loan-performance':
            loadLoanPerformance();
            break;
        case 'financial-reports':
            loadFinancialReports();
            break;
        case 'market-trends':
            loadMarketTrends();
            break;
    }
}

function loadPortfolioAnalysis() {
    const metrics = db.calculatePortfolioMetrics();
    const tableBody = document.getElementById('portfolioTableBody');

    const portfolioData = [
        {
            type: 'Personal Loan',
            count: 2,
            amount: db.loans.filter(l => l.title.includes('Personal')).reduce((sum, l) => sum + l.amount, 0),
            rate: 8.5,
            defaultRate: 1.2
        },
        {
            type: 'Education Loan',
            count: 1,
            amount: db.loans.filter(l => l.title.includes('Education')).reduce((sum, l) => sum + l.amount, 0),
            rate: 6.5,
            defaultRate: 0.8
        }
    ];

    tableBody.innerHTML = portfolioData.map(item => {
        const percentage = (item.amount / metrics.totalAmount * 100).toFixed(1);
        return `
            <tr>
                <td>${item.type}</td>
                <td>${item.count}</td>
                <td>$${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>${percentage}%</td>
                <td>${item.rate}%</td>
                <td>${item.defaultRate}%</td>
            </tr>
        `;
    }).join('');

    // Portfolio Metrics
    document.getElementById('wavMaturity').textContent = '24 months';
    document.getElementById('wavCoupon').textContent = '7.8%';
    document.getElementById('duration').textContent = '18.5 years';
    document.getElementById('creditQuality').textContent = 'BB';
}

function loadRiskAssessment() {
    const metrics = db.calculatePortfolioMetrics();
    
    // Risk Distribution
    const highRisk = Math.ceil(metrics.totalLoans * 0.15);
    const mediumRisk = Math.ceil(metrics.totalLoans * 0.35);
    const lowRisk = metrics.totalLoans - highRisk - mediumRisk;

    document.getElementById('highRiskCount').textContent = highRisk;
    document.getElementById('mediumRiskCount').textContent = mediumRisk;
    document.getElementById('lowRiskCount').textContent = lowRisk;
    document.getElementById('highRiskPercent').textContent = ((highRisk / metrics.totalLoans) * 100).toFixed(1) + '%';
    document.getElementById('mediumRiskPercent').textContent = ((mediumRisk / metrics.totalLoans) * 100).toFixed(1) + '%';
    document.getElementById('lowRiskPercent').textContent = ((lowRisk / metrics.totalLoans) * 100).toFixed(1) + '%';

    // Risk Table
    const riskTableBody = document.getElementById('riskTableBody');
    riskTableBody.innerHTML = db.loans.map(loan => `
        <tr>
            <td>${loan.id}</td>
            <td>720</td>
            <td>35%</td>
            <td>22%</td>
            <td style="text-align: right;">
                <span class="badge" style="background-color: rgba(16, 185, 129, 0.1); color: var(--success-color);">Low</span>
            </td>
        </tr>
    `).join('');

    // Risk Recommendations
    const recommendations = document.getElementById('riskRecommendations');
    recommendations.innerHTML = `
        <li>Monitor high-risk portfolio segment weekly</li>
        <li>Increase collateral requirements for borrowers with DTI > 40%</li>
        <li>Implement early warning system for payment defaults</li>
        <li>Review interest rates based on credit quality</li>
        <li>Consider portfolio diversification by loan type</li>
    `;
}

function loadBorrowerAnalysis() {
    const uniqueBorrowers = new Set(db.loans.map(l => l.borrowerId)).size;
    const creditScores = [720, 650, 700]; // Sample data
    const avgCredit = Math.round(creditScores.reduce((a, b) => a + b) / creditScores.length);

    document.getElementById('totalBorrowers').textContent = uniqueBorrowers;
    document.getElementById('avgCreditScore').textContent = avgCredit;
    document.getElementById('repeatBorrowers').textContent = '2';
    document.getElementById('borrowerDefaultRate').textContent = '2.1%';

    // Segments
    const segmentTableBody = document.getElementById('segmentTableBody');
    segmentTableBody.innerHTML = `
        <tr>
            <td>High Credit (700+)</td>
            <td>1</td>
            <td>$15,000</td>
            <td>0.5%</td>
            <td>95%</td>
        </tr>
        <tr>
            <td>Medium Credit (650-699)</td>
            <td>2</td>
            <td>$7,500</td>
            <td>2.0%</td>
            <td>88%</td>
        </tr>
        <tr>
            <td>Low Credit (600-649)</td>
            <td>0</td>
            <td>$0</td>
            <td>5.0%</td>
            <td>75%</td>
        </tr>
    `;
}

function loadLoanPerformance() {
    const metrics = db.calculatePortfolioMetrics();
    const performingLoans = db.loans.filter(l => l.status !== 'defaulted').length;
    const late30 = Math.floor(performingLoans * 0.05);
    const late60 = Math.floor(performingLoans * 0.02);

    document.getElementById('performingLoans').textContent = performingLoans;
    document.getElementById('daysLate30').textContent = late30;
    document.getElementById('daysLate60').textContent = late60;
    document.getElementById('defaultedLoans').textContent = metrics.defaultedLoans;

    // Performance Table
    const performanceTableBody = document.getElementById('performanceTableBody');
    performanceTableBody.innerHTML = db.loans.map(loan => {
        const borrower = authManager.users.find(u => u.id === loan.borrowerId);
        return `
            <tr>
                <td>${loan.id}</td>
                <td>${borrower?.name || 'Unknown'}</td>
                <td>$${loan.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td>$${loan.remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge badge-success">${loan.status}</span></td>
                <td>0</td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="viewLoanAnalysis('${loan.id}')">Analyze</button>
                </td>
            </tr>
        `;
    }).join('');
}

function loadFinancialReports() {
    const recentReportsBody = document.getElementById('recentReportsBody');
    const reports = [
        {
            name: 'October 2024 Financial Summary',
            date: '2024-10-31',
            period: 'Oct 2024',
            size: '2.4 MB'
        },
        {
            name: 'Q3 2024 Risk Assessment',
            date: '2024-09-30',
            period: 'Q3 2024',
            size: '3.1 MB'
        },
        {
            name: 'September 2024 Portfolio Analysis',
            date: '2024-09-30',
            period: 'Sep 2024',
            size: '1.9 MB'
        }
    ];

    recentReportsBody.innerHTML = reports.map(report => `
        <tr>
            <td>${report.name}</td>
            <td>${new Date(report.date).toLocaleDateString()}</td>
            <td>${report.period}</td>
            <td>${report.size}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="downloadReport('${report.name}')">Download</button>
            </td>
        </tr>
    `).join('');
}

function loadMarketTrends() {
    console.log('Market trends loaded');
}

function viewLoanAnalysis(loanId) {
    const loan = db.loans.find(l => l.id === loanId);
    alert(`Loan Analysis for ${loan.id}:\nStatus: ${loan.status}\nInterest Rate: ${loan.interestRate}%\nProgress: ${(loan.paidAmount / loan.amount * 100).toFixed(1)}%`);
}

function downloadReport(reportName) {
    alert(`Report "${reportName}" would be downloaded here.`);
}
