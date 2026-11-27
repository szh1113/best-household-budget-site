// Hearth & Ledger — views: the HTML for each section.
// Every view is a pure function of the store's state for a month, so any
// edit re-renders the whole page and every figure stays in agreement.
window.HL = window.HL || {};

HL.Views = (function () {
  var fmt = HL.Charts.fmt;
  var esc = HL.Charts.escapeHtml;

  function monthLabel(month) {
    var parts = month.split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return names[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function monthOptions(current) {
    return HL.Store.state().months.map(function (m) {
      return '<option value="' + m + '"' + (m === current ? ' selected' : '') + '>' + monthLabel(m) + '</option>';
    }).join('');
  }

  function statCard(label, value, sub, tone, extra) {
    return '<div class="stat ' + (tone || '') + '"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div>' + (extra || '') + '</div>';
  }

  // How this month compares with the previous tracked month, as a small
  // line under a stat: an arrow, the difference and the month it is
  // measured against. goodWhenUp says whether a rise is good news.
  function deltaLine(month, cur, old, goodWhenUp) {
    if (old === null || old === undefined) return '';
    var d = Math.round((cur - old) * 100) / 100;
    var good = goodWhenUp ? d >= 0 : d <= 0;
    var text = d === 0 ? 'Same as ' + monthLabel(month) :
      (d > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(d)) + ' vs ' + monthLabel(month);
    return '<div class="stat-delta ' + (good ? 'good' : 'bad') + '">' + text + '</div>';
  }

  // ---------------- Dashboard ----------------
  function dashboard(month) {
    var S = HL.Store;
    var inc = S.income(month), spend = S.spending(month);
    var left = inc - spend, bal = S.balance(month);
    var byCat = S.byCategory(month);
    var budgets = S.budgetStatus(month).sort(function (a, b) { return b.pct - a.pct; }).slice(0, 5);
    var bills = S.upcomingBills(month);
    var goals = S.state().goals;
    var recent = S.monthTxns(month).slice(0, 5);
    var spentTotal = Object.keys(byCat).reduce(function (s, k) { return s + byCat[k]; }, 0);
    var months = S.state().months.slice().sort();
    var prev = months[months.indexOf(month) - 1] || null;
    var prevInc = prev ? S.income(prev) : null;
    var prevSpend = prev ? S.spending(prev) : null;
    var prevLeft = prev ? prevInc - prevSpend : null;

    var billsHtml = bills.length ? bills.map(function (item) {
      var b = item.bill;
      var when = item.overdue ? 'overdue — was due day ' + b.dueDay :
        (item.dueIn === 0 ? 'due today' : 'due in ' + item.dueIn + ' day' + (item.dueIn === 1 ? '' : 's'));
      return '<li class="bill-line' + (item.overdue ? ' overdue' : '') + '">' +
        '<span class="bill-name">' + esc(b.name) + '</span>' +
        '<span class="bill-when">' + when + '</span>' +
        '<span class="bill-amt">' + fmt(b.amount) + '</span></li>';
    }).join('') : '<li class="empty-note">All bills for this month are paid. Nice work.</li>';

    var goalsHtml = goals.map(function (g) {
      var pct = g.target > 0 ? g.saved / g.target : 0;
      return '<li><div class="goal-top"><span>' + esc(g.name) + '</span><span>' +
        fmt(g.saved) + ' of ' + fmt(g.target) + '</span></div>' +
        HL.Charts.budgetBar(pct, false) +
        '<div class="goal-pct">' + Math.round(pct * 100) + '% saved</div></li>';
    }).join('');

    var recentHtml = recent.map(function (t) {
      return '<li><span class="tx-date">' + t.date.slice(5) + '</span>' +
        '<span class="tx-desc">' + esc(t.desc) + '</span>' +
        '<span class="tx-amt ' + t.kind + '">' + (t.kind === 'income' ? '+' : '−') + fmt(Math.abs(t.amount)) + '</span></li>';
    }).join('');

    return '' +
      '<section class="page-head"><h1>Dashboard</h1>' +
      '<p>How ' + esc(S.state().household) + ' is doing in ' + monthLabel(month) + '.</p>' +
      '<label class="month-pick">Month <select id="month-select" data-action="month">' + monthOptions(month) + '</select></label></section>' +
      '<section class="stats">' +
      statCard('Income', fmt(inc), 'paychecks, freelance & interest', '', deltaLine(prev, inc, prevInc, true)) +
      statCard('Spending', fmt(spend), 'across ' + Object.keys(byCat).length + ' categories', '', deltaLine(prev, spend, prevSpend, false)) +
      statCard('Left to spend', fmt(left), left >= 0 ? 'income minus spending' : 'over income this month', left < 0 ? 'bad' : 'good', deltaLine(prev, left, prevLeft, true)) +
      statCard('Balance', fmt(bal), 'end of ' + monthLabel(month)) +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Where the money went</h2>' +
      '<div class="donut-wrap">' + HL.Charts.donut(byCat) +
      '<ul class="legend">' + HL.Charts.legend(byCat) + '</ul></div>' +
      '<p class="card-note">Total spending ' + fmt(spentTotal) + '. Housing is the mortgage — the biggest slice every month.</p></div>' +
      '<div class="card"><h2>Budgets closest to the limit</h2>' +
      budgets.map(function (b) {
        return '<div class="budget-line"><div class="budget-top"><span>' + esc(b.category) + '</span><span>' +
          fmt(b.used) + ' of ' + fmt(b.limit) + '</span></div>' +
          HL.Charts.budgetBar(b.pct, b.over) +
          '<div class="budget-sub">' + (b.over ? 'Over by ' + fmt(-b.left) : fmt(b.left) + ' left') + '</div></div>';
      }).join('') +
      '<p class="card-note"><a href="#/budgets">See all budgets and change the limits →</a></p></div>' +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Upcoming bills</h2><ul class="bill-list">' + billsHtml + '</ul>' +
      '<p class="card-note">' + fmt(S.billsDueTotal(month)) + ' still due this month. <a href="#/bills">Manage bills →</a></p></div>' +
      '<div class="card"><h2>Savings goals</h2><ul class="goal-list">' + goalsHtml + '</ul>' +
      '<p class="card-note"><a href="#/goals">Add money to a goal →</a></p></div>' +
      '</section>' +
      '<section class="card"><h2>Recent transactions</h2><ul class="tx-list">' + recentHtml + '</ul>' +
      '<p class="card-note"><a href="#/transactions">See all transactions →</a></p></section>';
  }

  // ---------------- Transactions ----------------
  function transactions(month, filter) {
    var S = HL.Store;
    var all = S.monthTxns(month);
    var q = (filter.q || '').toLowerCase();
    var list = all.filter(function (t) {
      if (filter.cat && t.category !== filter.cat) return false;
      if (filter.kind && t.kind !== filter.kind) return false;
      if (q && t.desc.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (filter.sort === 'old') list.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    else if (filter.sort === 'big') list.sort(function (a, b) { return Math.abs(b.amount) - Math.abs(a.amount); });
    var total = list.reduce(function (s, t) { return s + t.amount; }, 0);
    var catOptions = ['<option value="">All categories</option>'].concat(
      S.state().categories.map(function (c) {
        return '<option value="' + c + '"' + (filter.cat === c ? ' selected' : '') + '>' + c + '</option>';
      })).join('');

    var rows = list.map(function (t) {
      return '<tr><td>' + t.date + '</td><td>' + esc(t.desc) + '</td>' +
        '<td><span class="chip" style="--chip:' + HL.Charts.color(t.category) + '">' + esc(t.category) + '</span></td>' +
        '<td class="amt ' + t.kind + '">' + (t.kind === 'income' ? '+' : '−') + fmt(Math.abs(t.amount)) + '</td>' +
        '<td class="row-actions"><button type="button" data-action="edit-txn" data-id="' + t.id + '">Edit</button> ' +
        '<button type="button" class="danger" data-action="delete-txn" data-id="' + t.id + '">Delete</button></td></tr>';
    }).join('');

    return '' +
      '<section class="page-head"><h1>Transactions</h1>' +
      '<p>Every dollar in and out in ' + monthLabel(month) + '. Add, edit or delete — the dashboard and budgets update at once.</p>' +
      '<label class="month-pick">Month <select id="month-select" data-action="month">' + monthOptions(month) + '</select></label></section>' +
      '<section class="card"><h2>Add a transaction</h2>' +
      '<form id="txn-form" data-action="txn-form">' +
      '<input type="hidden" name="id" value="' + (filter.editId || '') + '">' +
      '<div class="form-grid">' +
      '<label>Date <input type="date" name="date" required value="' + (filter.editDate || month + '-26') + '"></label>' +
      '<label>Description <input type="text" name="desc" required maxlength="80" placeholder="e.g. Green Market groceries" value="' + esc(filter.editDesc || '') + '"></label>' +
      '<label>Category <select name="category">' + S.state().categories.map(function (c) {
        return '<option' + (filter.editCat === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></label>' +
      '<label>Type <select name="kind"><option value="expense"' + (filter.editKind === 'expense' ? ' selected' : '') + '>Expense</option>' +
      '<option value="income"' + (filter.editKind === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
      '<label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00" value="' + (filter.editAmount || '') + '"></label>' +
      '</div>' +
      '<div class="form-actions"><button type="submit" class="primary">' + (filter.editId ? 'Save changes' : 'Add transaction') + '</button>' +
      (filter.editId ? ' <button type="button" data-action="cancel-edit">Cancel</button>' : '') + '</div>' +
      '</form></section>' +
      '<section class="card"><h2>All transactions</h2>' +
      '<div class="filters">' +
      '<label>Search <input type="search" id="filter-q" placeholder="Search descriptions…" value="' + esc(filter.q || '') + '"></label>' +
      '<label>Category <select id="filter-cat">' + catOptions + '</select></label>' +
      '<label>Type <select id="filter-kind"><option value="">All</option>' +
      '<option value="income"' + (filter.kind === 'income' ? ' selected' : '') + '>Income</option>' +
      '<option value="expense"' + (filter.kind === 'expense' ? ' selected' : '') + '>Expenses</option></select></label>' +
      '<label>Sort <select id="filter-sort">' +
      '<option value="new"' + (filter.sort !== 'old' && filter.sort !== 'big' ? ' selected' : '') + '>Newest first</option>' +
      '<option value="old"' + (filter.sort === 'old' ? ' selected' : '') + '>Oldest first</option>' +
      '<option value="big"' + (filter.sort === 'big' ? ' selected' : '') + '>Largest amount</option></select></label>' +
      '</div>' +
      (list.length ? '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' :
      '<p class="empty-note">No transactions match these filters. Try clearing the search.</p>') +
      '<p class="card-note">' + list.length + ' of ' + all.length + ' transactions shown · Net ' + fmt(total) + ' (income positive, spending negative).</p></section>';
  }

  // ---------------- Budgets ----------------
  function budgets(month) {
    var S = HL.Store;
    var status = S.budgetStatus(month);
    var totalLimit = status.reduce(function (s, b) { return s + b.limit; }, 0);
    var totalUsed = status.reduce(function (s, b) { return s + b.used; }, 0);
    var over = status.filter(function (b) { return b.over; });
    var biggest = status.reduce(function (a, b) { return b.limit > a.limit ? b : a; }, status[0]);

    var rows = status.map(function (b) {
      return '<div class="budget-row' + (b.over ? ' over' : '') + '">' +
        '<div class="budget-info"><span class="budget-name">' + esc(b.category) + '</span>' +
        '<span class="budget-figures">' + fmt(b.used) + ' of ' + fmt(b.limit) + '</span></div>' +
        HL.Charts.budgetBar(b.pct, b.over) +
        '<div class="budget-edit"><span class="budget-sub">' +
        (b.over ? 'Over budget by ' + fmt(-b.left) : fmt(b.left) + ' left · ' + Math.round(b.pct * 100) + '% used') +
        '</span><label>Monthly limit $ <input type="number" min="0" step="10" value="' + b.limit +
        '" data-action="budget-limit" data-cat="' + esc(b.category) + '" aria-label="Monthly limit for ' + esc(b.category) + '"></label></div></div>';
    }).join('');

    return '' +
      '<section class="page-head"><h1>Budgets</h1>' +
      '<p>Monthly limits for ' + monthLabel(month) + '. Change any limit and the bars and the dashboard move with it.</p>' +
      '<label class="month-pick">Month <select id="month-select" data-action="month">' + monthOptions(month) + '</select></label></section>' +
      '<section class="stats">' +
      statCard('Total budgeted', fmt(totalLimit), 'across ' + status.length + ' categories') +
      statCard('Total spent', fmt(totalUsed), Math.round((totalUsed / totalLimit) * 100) + '% of the plan') +
      statCard('Remaining', fmt(totalLimit - totalUsed), over.length ? over.length + ' categor' + (over.length === 1 ? 'y' : 'ies') + ' over budget' : 'every category on track', over.length ? 'bad' : 'good') +
      statCard('Largest budget', fmt(biggest.limit), biggest.category + ' — the mortgage') +
      '</section>' +
      '<section class="card"><h2>Category budgets</h2>' + rows + '</section>' +
      (over.length ? '<section class="card warn"><h2>Over budget</h2><p>' +
        over.map(function (b) { return esc(b.category); }).join(', ') +
        ' went over this month. The dashboard flags the same categories — consider moving money from a category with room to spare.</p></section>' :
        '<section class="card ok-note"><h2>On track</h2><p>Every category is inside its limit so far this month.</p></section>');
  }

  // ---------------- Goals ----------------
  function goals() {
    var S = HL.Store;
    return '' +
      '<section class="page-head"><h1>Savings goals</h1>' +
      '<p>What the household is saving for. Add money whenever there is some to spare — the saved total and the progress bar update right away.</p></section>' +
      '<section class="goal-grid">' + S.state().goals.map(function (g) {
        var pct = g.target > 0 ? g.saved / g.target : 0;
        var done = g.saved >= g.target;
        return '<div class="card goal-card"><h2>' + esc(g.name) + (done ? ' <span class="badge done">Reached!</span>' : '') + '</h2>' +
          (g.note ? '<p class="goal-note">' + esc(g.note) + '</p>' : '') +
          '<div class="goal-big">' + fmt(g.saved) + ' <span>of ' + fmt(g.target) + '</span></div>' +
          HL.Charts.budgetBar(pct, false) +
          '<div class="goal-pct">' + Math.round(pct * 100) + '% saved · ' + fmt(g.target - g.saved) + ' to go</div>' +
          '<form class="goal-form" data-action="goal-form" data-id="' + g.id + '">' +
          '<label>Add $ <input type="number" name="amount" min="1" step="1" required placeholder="50"></label>' +
          '<button type="submit" class="primary">Add to goal</button></form></div>';
      }).join('') + '</section>' +
      '<section class="card"><h2>Start a new goal</h2>' +
      '<form data-action="add-goal-form"><div class="form-grid">' +
      '<label>Goal name <input type="text" name="name" required maxlength="60" placeholder="e.g. New family car"></label>' +
      '<label>Target ($) <input type="number" name="target" required min="1" step="1" placeholder="1000"></label>' +
      '<label>Already saved ($) <input type="number" name="saved" min="0" step="1" placeholder="0"></label>' +
      '<label>Note <input type="text" name="note" maxlength="120" placeholder="What is it for? (optional)"></label>' +
      '</div><div class="form-actions"><button type="submit" class="primary">Add goal</button></div></form></section>' +
      '<section class="card"><h2>How the goals are funded</h2>' +
      '<p>Money added to a goal comes out of the month’s leftover cash — income minus spending. In ' +
      monthLabel(S.state().month) + ' the household has ' + fmt(S.income(S.state().month) - S.spending(S.state().month)) +
      ' left after spending, which is what the goals draw on.</p></section>';
  }

  // ---------------- Bills ----------------
  function bills(month) {
    var S = HL.Store;
    var upcoming = S.upcomingBills(month);
    var dueTotal = S.billsDueTotal(month);
    var paidCount = S.state().bills.length - upcoming.length;
    var autopayCount = S.state().bills.filter(function (b) { return b.autopay; }).length;
    var nextDue = upcoming[0] ? upcoming[0].bill : null;

    var rows = S.state().bills.map(function (b) {
      var paid = S.isPaid(b.id, month);
      var item = upcoming.find(function (u) { return u.bill.id === b.id; });
      var status = paid ? '<span class="badge paid">Paid</span>' :
        (item && item.overdue ? '<span class="badge overdue">Overdue</span>' :
        '<span class="badge due">Due day ' + b.dueDay + '</span>');
      return '<div class="bill-row' + (paid ? ' paid' : '') + '">' +
        '<label class="bill-check"><input type="checkbox" data-action="bill-paid" data-id="' + b.id + '"' + (paid ? ' checked' : '') + '> ' +
        '<span class="bill-name">' + esc(b.name) + '</span></label>' +
        '<span class="chip" style="--chip:' + HL.Charts.color(b.category) + '">' + esc(b.category) + '</span>' +
        '<span class="bill-amt">' + fmt(b.amount) + '</span>' +
        '<span>' + status + (b.autopay ? ' <span class="autopay">Autopay</span>' : '') + '</span></div>';
    }).join('');

    return '' +
      '<section class="page-head"><h1>Bills & recurring</h1>' +
      '<p>Everything that comes out on a schedule in ' + monthLabel(month) + '. Tick a bill when it is paid — the dashboard’s “still due” total drops at once.</p>' +
      '<label class="month-pick">Month <select id="month-select" data-action="month">' + monthOptions(month) + '</select></label></section>' +
      '<section class="stats">' +
      statCard('Still due', fmt(dueTotal), upcoming.length + ' bill' + (upcoming.length === 1 ? '' : 's') + ' unpaid') +
      statCard('Paid this month', paidCount + ' of ' + S.state().bills.length, 'bills settled') +
      statCard('Monthly total', fmt(S.state().bills.reduce(function (s, b) { return s + b.amount; }, 0)), 'all recurring bills combined') +
      statCard('Autopay on', autopayCount + ' of ' + S.state().bills.length, nextDue ? 'next: ' + nextDue.name + ' — day ' + nextDue.dueDay : 'nothing left to pay') +
      '</section>' +
      '<section class="card"><h2>Recurring bills</h2>' + rows + '</section>' +
      '<section class="card"><h2>Add a recurring bill</h2>' +
      '<form data-action="bill-form"><div class="form-grid">' +
      '<label>Name <input type="text" name="name" required maxlength="60" placeholder="e.g. Water & sewer"></label>' +
      '<label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>' +
      '<label>Due day of month <input type="number" name="dueDay" required min="1" max="28" value="15"></label>' +
      '<label>Category <select name="category">' + S.state().categories.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label>' +
      '<label class="check-label"><input type="checkbox" name="autopay"> Autopay on</label>' +
      '</div><div class="form-actions"><button type="submit" class="primary">Add bill</button></div></form></section>';
  }

  return { dashboard: dashboard, transactions: transactions, budgets: budgets, goals: goals, bills: bills, monthLabel: monthLabel };
})();
