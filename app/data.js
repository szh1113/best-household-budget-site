// Hearth & Ledger — seed data for the Rivera household.
// Maya & Daniel Rivera, two kids (Sofia, 9, and Leo, 6). All figures are
// the household's own demo data, written for this site. Money is in USD.
window.HL = window.HL || {};

HL.SEED = {
  household: 'The Rivera Household',
  members: ['Maya', 'Daniel', 'Sofia', 'Leo'],
  startingBalance: 4318, // balance on 2026-11-01, before November's activity
  currency: 'USD',
  months: ['2026-10', '2026-11'],
  categories: [
    'Groceries', 'Dining Out', 'Housing', 'Utilities', 'Transport',
    'Kids', 'Health', 'Entertainment', 'Shopping', 'Subscriptions', 'Other',
  ],
  // Monthly spending limits, November 2026. Housing is the mortgage, fixed.
  budgets: {
    'Groceries': 750, 'Dining Out': 220, 'Housing': 1650, 'Utilities': 310,
    'Transport': 260, 'Kids': 300, 'Health': 180, 'Entertainment': 150,
    'Shopping': 200, 'Subscriptions': 95, 'Other': 120,
  },
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of essentials, kept in a high-yield savings account.' },
    { id: 'g2', name: 'Summer road trip', target: 2400, saved: 980, note: 'Two weeks down the coast in July — gas, motels, and ice cream.' },
    { id: 'g3', name: 'New bikes for the kids', target: 650, saved: 210, note: 'Sofia outgrew hers; Leo wants one with a bell.' },
  ],
  bills: [
    { id: 'b1', name: 'Mortgage', amount: 1650, dueDay: 1, category: 'Housing', autopay: true },
    { id: 'b2', name: 'Electric — City Power', amount: 132, dueDay: 8, category: 'Utilities', autopay: true },
    { id: 'b3', name: 'Water & sewer', amount: 58, dueDay: 12, category: 'Utilities', autopay: false },
    { id: 'b4', name: 'Internet — Fiber 500', amount: 79, dueDay: 15, category: 'Utilities', autopay: true },
    { id: 'b5', name: 'Phones — two lines', amount: 96, dueDay: 18, category: 'Utilities', autopay: true },
    { id: 'b6', name: 'Streaming bundle', amount: 16, dueDay: 9, category: 'Subscriptions', autopay: true },
    { id: 'b7', name: 'Music family plan', amount: 11, dueDay: 22, category: 'Subscriptions', autopay: true },
    { id: 'b8', name: 'Gym — Riverside Fitness', amount: 45, dueDay: 5, category: 'Health', autopay: false },
  ],
  // paidBills: bill id -> the months ('YYYY-MM') it was paid for. October
  // is a finished month, so every bill is settled there; in November the
  // mortgage, electric, internet, phones, streaming and gym are paid, and
  // only the water bill and the music plan are still outstanding — both
  // past their due days, which is why they show as overdue.
  paidBills: {
    b1: ['2026-10', '2026-11'], b2: ['2026-10', '2026-11'],
    b3: ['2026-10'], b4: ['2026-10', '2026-11'],
    b5: ['2026-10', '2026-11'], b6: ['2026-10', '2026-11'],
    b7: ['2026-10'], b8: ['2026-10', '2026-11'],
  },
  transactions: [
    // ---- November 2026: income ----
    { id: 't101', date: '2026-11-01', desc: 'Daniel — salary (Nov)', category: 'Other', amount: 4600, kind: 'income' },
    { id: 't102', date: '2026-11-01', desc: 'Mortgage payment', category: 'Housing', amount: -1650, kind: 'expense' },
    { id: 't103', date: '2026-11-02', desc: 'Green Market groceries', category: 'Groceries', amount: -142.60, kind: 'expense' },
    { id: 't104', date: '2026-11-03', desc: 'School lunch money — Sofia & Leo', category: 'Kids', amount: -48, kind: 'expense' },
    { id: 't105', date: '2026-11-05', desc: 'Gym — Riverside Fitness', category: 'Health', amount: -45, kind: 'expense' },
    { id: 't106', date: '2026-11-06', desc: 'Pizza night (takeout)', category: 'Dining Out', amount: -38.40, kind: 'expense' },
    { id: 't107', date: '2026-11-07', desc: 'Gas — Shell, Daniel’s car', category: 'Transport', amount: -52.10, kind: 'expense' },
    { id: 't108', date: '2026-11-08', desc: 'Electric — City Power', category: 'Utilities', amount: -132, kind: 'expense' },
    { id: 't109', date: '2026-11-09', desc: 'Streaming bundle', category: 'Subscriptions', amount: -16, kind: 'expense' },
    { id: 't110', date: '2026-11-09', desc: 'Green Market groceries', category: 'Groceries', amount: -118.25, kind: 'expense' },
    { id: 't111', date: '2026-11-11', desc: 'Kids’ winter coats (2)', category: 'Shopping', amount: -96.80, kind: 'expense' },
    { id: 't112', date: '2026-11-12', desc: 'Pharmacy — flu shots & vitamins', category: 'Health', amount: -64.50, kind: 'expense' },
    { id: 't113', date: '2026-11-13', desc: 'Bus passes — monthly', category: 'Transport', amount: -72, kind: 'expense' },
    { id: 't114', date: '2026-11-14', desc: 'Saturday market — vegetables & bread', category: 'Groceries', amount: -86.40, kind: 'expense' },
    { id: 't115', date: '2026-11-15', desc: 'Maya — salary (Nov)', category: 'Other', amount: 2850, kind: 'income' },
    { id: 't116', date: '2026-11-15', desc: 'Internet — Fiber 500', category: 'Utilities', amount: -79, kind: 'expense' },
    { id: 't117', date: '2026-11-16', desc: 'Sofia — piano lessons (Nov)', category: 'Kids', amount: -120, kind: 'expense' },
    { id: 't118', date: '2026-11-17', desc: 'Movie night — tickets & popcorn', category: 'Entertainment', amount: -54, kind: 'expense' },
    { id: 't119', date: '2026-11-18', desc: 'Phones — two lines', category: 'Utilities', amount: -96, kind: 'expense' },
    { id: 't120', date: '2026-11-19', desc: 'Green Market groceries', category: 'Groceries', amount: -131.90, kind: 'expense' },
    { id: 't121', date: '2026-11-20', desc: 'Leo — birthday gift (bike helmet)', category: 'Kids', amount: -42.30, kind: 'expense' },
    { id: 't122', date: '2026-11-21', desc: 'Lunch out — Maya & Daniel', category: 'Dining Out', amount: -47.60, kind: 'expense' },
    { id: 't123', date: '2026-11-22', desc: 'Freelance — Maya, weekend design job', category: 'Other', amount: 400, kind: 'income' },
    { id: 't124', date: '2026-11-23', desc: 'Green Market groceries', category: 'Groceries', amount: -109.75, kind: 'expense' },
    { id: 't125', date: '2026-11-24', desc: 'Gas — Shell, Maya’s car', category: 'Transport', amount: -48.60, kind: 'expense' },
    { id: 't126', date: '2026-11-25', desc: 'Savings account interest', category: 'Other', amount: 12.40, kind: 'income' },
    { id: 't127', date: '2026-11-26', desc: 'Board games — family game night', category: 'Entertainment', amount: -39.99, kind: 'expense' },
    // ---- October 2026 ----
    { id: 't201', date: '2026-10-01', desc: 'Daniel — salary (Oct)', category: 'Other', amount: 4600, kind: 'income' },
    { id: 't202', date: '2026-10-01', desc: 'Mortgage payment', category: 'Housing', amount: -1650, kind: 'expense' },
    { id: 't203', date: '2026-10-03', desc: 'Green Market groceries', category: 'Groceries', amount: -156.20, kind: 'expense' },
    { id: 't215', date: '2026-10-05', desc: 'Gym — Riverside Fitness', category: 'Health', amount: -45, kind: 'expense' },
    { id: 't204', date: '2026-10-06', desc: 'Dentist — Sofia checkup', category: 'Health', amount: -85, kind: 'expense' },
    { id: 't205', date: '2026-10-08', desc: 'Electric — City Power', category: 'Utilities', amount: -118, kind: 'expense' },
    { id: 't216', date: '2026-10-09', desc: 'Streaming bundle', category: 'Subscriptions', amount: -16, kind: 'expense' },
    { id: 't217', date: '2026-10-12', desc: 'Water & sewer', category: 'Utilities', amount: -58, kind: 'expense' },
    { id: 't218', date: '2026-10-18', desc: 'Phones — two lines', category: 'Utilities', amount: -96, kind: 'expense' },
    { id: 't219', date: '2026-10-22', desc: 'Music family plan', category: 'Subscriptions', amount: -11, kind: 'expense' },
    { id: 't206', date: '2026-10-10', desc: 'Green Market groceries', category: 'Groceries', amount: -121.45, kind: 'expense' },
    { id: 't207', date: '2026-10-12', desc: 'Sofia — piano lessons (Oct)', category: 'Kids', amount: -120, kind: 'expense' },
    { id: 't208', date: '2026-10-15', desc: 'Maya — salary (Oct)', category: 'Other', amount: 2850, kind: 'income' },
    { id: 't209', date: '2026-10-15', desc: 'Internet — Fiber 500', category: 'Utilities', amount: -79, kind: 'expense' },
    { id: 't210', date: '2026-10-17', desc: 'Green Market groceries', category: 'Groceries', amount: -134.80, kind: 'expense' },
    { id: 't211', date: '2026-10-19', desc: 'Dinner out — anniversary', category: 'Dining Out', amount: -112.50, kind: 'expense' },
    { id: 't212', date: '2026-10-21', desc: 'Gas — Shell', category: 'Transport', amount: -55.30, kind: 'expense' },
    { id: 't213', date: '2026-10-24', desc: 'Green Market groceries', category: 'Groceries', amount: -98.60, kind: 'expense' },
    { id: 't214', date: '2026-10-27', desc: 'Halloween costumes (2)', category: 'Shopping', amount: -74.20, kind: 'expense' },
  ],
};
