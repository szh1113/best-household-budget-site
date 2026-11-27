// Hearth & Ledger — main: routing, rendering and every control's wiring.
// Hash routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/bills.
// Any edit re-renders the current view from the store, so figures agree.
window.HL = window.HL || {};

HL.Main = (function () {
  var viewEl = null;
  var filter = { q: '', cat: '', kind: '', sort: 'new', editId: '' };

  function month() { return HL.Store.state().month; }

  function route() {
    var hash = window.location.hash || '#/';
    if (hash.indexOf('#/transactions') === 0) return 'transactions';
    if (hash.indexOf('#/budgets') === 0) return 'budgets';
    if (hash.indexOf('#/goals') === 0) return 'goals';
    if (hash.indexOf('#/bills') === 0) return 'bills';
    return 'dashboard';
  }

  function render() {
    var r = route();
    var html;
    if (r === 'transactions') html = HL.Views.transactions(month(), filter);
    else if (r === 'budgets') html = HL.Views.budgets(month());
    else if (r === 'goals') html = HL.Views.goals();
    else if (r === 'bills') html = HL.Views.bills(month());
    else html = HL.Views.dashboard(month());
    viewEl.innerHTML = html;
    document.querySelectorAll('nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      var active = (r === 'dashboard' && href === '#/') || (href === '#/' + r);
      a.classList.toggle('active', !!active);
      if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var q = document.getElementById('filter-q');
    if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }

  function formFields(form) {
    var out = {};
    new FormData(form).forEach(function (v, k) { out[k] = v; });
    return out;
  }

  function bind() {
    viewEl.addEventListener('submit', function (ev) {
      var form = ev.target;
      var action = form.getAttribute('data-action');
      if (!action) return;
      ev.preventDefault();
      var f = formFields(form);
      if (action === 'txn-form') {
        var amount = parseFloat(f.amount);
        if (!f.desc || !f.date || isNaN(amount) || amount <= 0) return;
        var fields = { date: f.date, desc: f.desc.trim(), category: f.category, kind: f.kind, amount: amount };
        if (f.id) HL.Store.updateTransaction(f.id, fields);
        else HL.Store.addTransaction(fields);
        filter.editId = ''; filter.editDate = ''; filter.editDesc = '';
        filter.editCat = ''; filter.editKind = ''; filter.editAmount = '';
        render();
      } else if (action === 'goal-form') {
        var amt = parseFloat(f.amount);
        if (!isNaN(amt) && amt > 0) HL.Store.addToGoal(form.getAttribute('data-id'), amt);
        render();
      } else if (action === 'bill-form') {
        var bAmt = parseFloat(f.amount);
        var due = parseInt(f.dueDay, 10);
        if (f.name && !isNaN(bAmt) && bAmt > 0 && due >= 1 && due <= 28) {
          HL.Store.addBill({ name: f.name.trim(), amount: bAmt, dueDay: due, category: f.category, autopay: f.autopay === 'on' });
        }
        render();
      } else if (action === 'add-goal-form') {
        var target = parseFloat(f.target);
        var saved = parseFloat(f.saved);
        if (f.name && !isNaN(target) && target > 0) {
          HL.Store.addGoal({ name: f.name.trim(), target: target, saved: isNaN(saved) ? 0 : saved, note: (f.note || '').trim() });
        }
        render();
      }
    });

    viewEl.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-action]');
      if (!el) return;
      var action = el.getAttribute('data-action');
      if (action === 'edit-txn') {
        var t = HL.Store.state().transactions.find(function (x) { return x.id === el.getAttribute('data-id'); });
        if (!t) return;
        filter.editId = t.id; filter.editDate = t.date; filter.editDesc = t.desc;
        filter.editCat = t.category; filter.editKind = t.kind; filter.editAmount = Math.abs(t.amount);
        render();
        var form = document.getElementById('txn-form');
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'delete-txn') {
        if (window.confirm('Delete this transaction?')) {
          HL.Store.deleteTransaction(el.getAttribute('data-id'));
          render();
        }
      } else if (action === 'cancel-edit') {
        filter.editId = ''; filter.editDate = ''; filter.editDesc = '';
        filter.editCat = ''; filter.editKind = ''; filter.editAmount = '';
        render();
      }
    });

    viewEl.addEventListener('change', function (ev) {
      var el = ev.target;
      var action = el.getAttribute('data-action');
      if (action === 'month') {
        HL.Store.setMonth(el.value);
        render();
      } else if (action === 'budget-limit') {
        var limit = parseFloat(el.value);
        if (!isNaN(limit) && limit >= 0) HL.Store.setBudget(el.getAttribute('data-cat'), limit);
        render();
      } else if (action === 'bill-paid') {
        HL.Store.setBillPaid(el.getAttribute('data-id'), month(), el.checked);
        render();
      }
    });

    viewEl.addEventListener('input', function (ev) {
      var el = ev.target;
      if (el.id === 'filter-q') { filter.q = el.value; render(); }
      else if (el.id === 'filter-cat') { filter.cat = el.value; render(); }
      else if (el.id === 'filter-kind') { filter.kind = el.value; render(); }
      else if (el.id === 'filter-sort') { filter.sort = el.value; render(); }
    });

    window.addEventListener('hashchange', function () {
      filter.editId = '';
      render();
    });
  }

  function init() {
    viewEl = document.getElementById('view');
    bind();
    render();
    // Handle for play-testing: the current route, month and totals.
    window.__hearth = {
      route: route,
      state: function () {
        var m = month();
        return {
          route: route(), month: m,
          income: HL.Store.income(m), spending: HL.Store.spending(m),
          balance: HL.Store.balance(m), txns: HL.Store.monthTxns(m).length,
          billsDue: HL.Store.billsDueTotal(m),
        };
      },
    };
  }

  return { init: init };
})();

document.addEventListener('DOMContentLoaded', HL.Main.init);
