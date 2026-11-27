// Hearth & Ledger — store: state, persistence and every derived figure.
// One source of truth: every view reads from here, and every edit goes
// through here and re-renders, so the dashboard, charts and budgets can
// never disagree with the transaction list.
window.HL = window.HL || {};

HL.Store = (function () {
  var KEY = 'hearth-ledger-v1';
  var state = null;
  var memoryOnly = false;

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function seed() {
    var s = clone(HL.SEED);
    s.month = '2026-11';
    s.nextTxn = 1000;
    s.nextBill = 100;
    s.nextGoal = 100;
    return s;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) { state = parsed; return; }
      }
    } catch (e) { memoryOnly = true; }
    state = seed();
    save();
  }

  function save() {
    if (memoryOnly) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { memoryOnly = true; }
  }

  function reset() { state = seed(); save(); }

  // ---- derived figures, all per month ('YYYY-MM') ----
  function monthTxns(month) {
    return state.transactions
      .filter(function (t) { return t.date.slice(0, 7) === month; })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }

  function income(month) {
    return monthTxns(month)
      .filter(function (t) { return t.kind === 'income'; })
      .reduce(function (sum, t) { return sum + t.amount; }, 0);
  }

  function spending(month) {
    return monthTxns(month)
      .filter(function (t) { return t.kind === 'expense'; })
      .reduce(function (sum, t) { return sum + -t.amount; }, 0);
  }

  // Balance at the end of the month. The opening balance ($4,318) is the
  // balance on 2026-11-01, so it already includes everything up to the end
  // of October: the end-of-October balance is exactly that figure, and
  // November adds November's net on top.
  function balance(month) {
    var bal = state.startingBalance;
    var months = state.months.slice().sort();
    for (var i = 0; i < months.length; i++) {
      var m = months[i];
      if (m <= '2026-10') continue;
      if (m > month) break;
      bal += income(m) - spending(m);
    }
    return Math.round(bal * 100) / 100;
  }

  function byCategory(month) {
    var out = {};
    monthTxns(month).forEach(function (t) {
      if (t.kind !== 'expense') return;
      out[t.category] = (out[t.category] || 0) + -t.amount;
    });
    return out;
  }

  function budgetStatus(month) {
    var spent = byCategory(month);
    return state.categories.map(function (cat) {
      var limit = state.budgets[cat] || 0;
      var used = Math.round((spent[cat] || 0) * 100) / 100;
      return {
        category: cat, limit: limit, used: used,
        left: Math.round((limit - used) * 100) / 100,
        pct: limit > 0 ? used / limit : 0,
        over: used > limit,
      };
    });
  }

  // Was this bill paid for this month? paidBills maps a bill id to the
  // months it was paid for (an array; older saved data may hold a single
  // 'YYYY-MM' string, which still counts).
  function isPaid(billId, month) {
    var v = state.paidBills[billId];
    if (!v) return false;
    if (typeof v === 'string') return v === month;
    return v.indexOf(month) !== -1;
  }

  function upcomingBills(month) {
    var today = month === '2026-11' ? 26 : 31; // "today" in the demo month
    return state.bills
      .filter(function (b) { return !isPaid(b.id, month); })
      .map(function (b) {
        return { bill: b, dueIn: b.dueDay - today, overdue: b.dueDay < today };
      })
      .sort(function (a, b) { return a.bill.dueDay - b.bill.dueDay; });
  }

  function billsDueTotal(month) {
    return upcomingBills(month)
      .reduce(function (sum, item) { return sum + item.bill.amount; }, 0);
  }

  // ---- edits ----
  function addTransaction(fields) {
    var t = {
      id: 't' + (state.nextTxn++),
      date: fields.date,
      desc: fields.desc,
      category: fields.category,
      amount: fields.kind === 'income' ? Math.abs(fields.amount) : -Math.abs(fields.amount),
      kind: fields.kind,
    };
    state.transactions.push(t);
    save();
    return t;
  }

  function updateTransaction(id, fields) {
    var t = state.transactions.find(function (x) { return x.id === id; });
    if (!t) return null;
    t.date = fields.date; t.desc = fields.desc; t.category = fields.category;
    t.amount = fields.kind === 'income' ? Math.abs(fields.amount) : -Math.abs(fields.amount);
    t.kind = fields.kind;
    save();
    return t;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    save();
  }

  function setBudget(category, limit) {
    state.budgets[category] = Math.max(0, Math.round(limit * 100) / 100);
    save();
  }

  function addToGoal(goalId, amount) {
    var g = state.goals.find(function (x) { return x.id === goalId; });
    if (!g) return null;
    g.saved = Math.round((g.saved + amount) * 100) / 100;
    if (g.saved > g.target) g.saved = g.target;
    if (g.saved < 0) g.saved = 0;
    save();
    return g;
  }

  function setBillPaid(billId, month, paid) {
    var v = state.paidBills[billId];
    var months = Array.isArray(v) ? v.slice() : (typeof v === 'string' ? [v] : []);
    var i = months.indexOf(month);
    if (paid && i === -1) months.push(month);
    if (!paid && i !== -1) months.splice(i, 1);
    if (months.length) state.paidBills[billId] = months;
    else delete state.paidBills[billId];
    save();
  }

  function addGoal(fields) {
    var g = {
      id: 'g' + (state.nextGoal++),
      name: fields.name, target: Math.round(fields.target * 100) / 100,
      saved: Math.round((fields.saved || 0) * 100) / 100, note: fields.note || '',
    };
    if (g.saved > g.target) g.saved = g.target;
    if (g.saved < 0) g.saved = 0;
    state.goals.push(g);
    save();
    return g;
  }

  function addBill(fields) {
    var b = {
      id: 'b' + (state.nextBill++),
      name: fields.name, amount: Math.round(fields.amount * 100) / 100,
      dueDay: fields.dueDay, category: fields.category, autopay: !!fields.autopay,
    };
    state.bills.push(b);
    save();
    return b;
  }

  function setMonth(month) { state.month = month; save(); }

  load();

  return {
    state: function () { return state; },
    memoryOnly: function () { return memoryOnly; },
    reset: reset,
    monthTxns: monthTxns,
    income: income,
    spending: spending,
    balance: balance,
    byCategory: byCategory,
    budgetStatus: budgetStatus,
    upcomingBills: upcomingBills,
    billsDueTotal: billsDueTotal,
    isPaid: isPaid,
    addGoal: addGoal,
    addTransaction: addTransaction,
    updateTransaction: updateTransaction,
    deleteTransaction: deleteTransaction,
    setBudget: setBudget,
    addToGoal: addToGoal,
    setBillPaid: setBillPaid,
    addBill: addBill,
    setMonth: setMonth,
  };
})();
