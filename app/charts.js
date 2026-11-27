// Hearth & Ledger — charts: hand-drawn SVG, no library.
// A donut of spending by category and a small bar helper. Colours are the
// site's own palette, one per category, so the donut, the legend and the
// budget bars all agree.
window.HL = window.HL || {};

HL.Charts = (function () {
  var COLORS = {
    'Groceries': '#2e7d5b', 'Dining Out': '#d97b29', 'Housing': '#4a5a7a',
    'Utilities': '#5b8db8', 'Transport': '#7a5ba6', 'Kids': '#c25b7a',
    'Health': '#3f9e8f', 'Entertainment': '#b8860b', 'Shopping': '#8a6d4b',
    'Subscriptions': '#6b7f8f', 'Other': '#9aa5ad',
  };

  function color(cat) { return COLORS[cat] || '#9aa5ad'; }

  function fmt(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Donut of {category: amount}. Returns SVG markup, 220x220, with a
  // centre label showing the total. Slices under 2% are folded into the
  // largest slice's remainder so the ring stays readable.
  function donut(byCat) {
    var entries = Object.keys(byCat)
      .map(function (cat) { return { cat: cat, amount: byCat[cat] }; })
      .filter(function (e) { return e.amount > 0; })
      .sort(function (a, b) { return b.amount - a.amount; });
    var total = entries.reduce(function (s, e) { return s + e.amount; }, 0);
    if (!total) {
      return '<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="No spending yet">' +
        '<circle cx="110" cy="110" r="80" fill="none" stroke="#e3ddd2" stroke-width="34"/>' +
        '<text x="110" y="106" text-anchor="middle" class="donut-total">$0.00</text>' +
        '<text x="110" y="128" text-anchor="middle" class="donut-sub">no spending</text></svg>';
    }
    var cx = 110, cy = 110, r = 80, w = 34;
    var start = -Math.PI / 2;
    var parts = entries.map(function (e) {
      var frac = e.amount / total;
      var a0 = start, a1 = start + frac * Math.PI * 2;
      start = a1;
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      if (frac >= 0.999) {
        return '<circle cx="110" cy="110" r="80" fill="none" stroke="' + color(e.cat) + '" stroke-width="34"/>';
      }
      return '<path d="M ' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A ' + r + ' ' + r +
        ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
        '" fill="none" stroke="' + color(e.cat) + '" stroke-width="' + w + '"/>';
    }).join('');
    return '<svg viewBox="0 0 220 220" class="donut" role="img" aria-label="Spending by category, total ' + fmt(total) + '">' +
      parts +
      '<text x="110" y="104" text-anchor="middle" class="donut-total">' + fmt(total) + '</text>' +
      '<text x="110" y="126" text-anchor="middle" class="donut-sub">spent this month</text></svg>';
  }

  function legend(byCat) {
    var entries = Object.keys(byCat)
      .map(function (cat) { return { cat: cat, amount: byCat[cat] }; })
      .filter(function (e) { return e.amount > 0; })
      .sort(function (a, b) { return b.amount - a.amount; });
    return entries.map(function (e) {
      return '<li><span class="swatch" style="background:' + color(e.cat) + '"></span>' +
        '<span class="leg-cat">' + escapeHtml(e.cat) + '</span>' +
        '<span class="leg-amt">' + fmt(e.amount) + '</span></li>';
    }).join('');
  }

  // A horizontal bar: used / limit, coloured green, amber past 80%, red over.
  function budgetBar(pct, over) {
    var cls = over ? 'bar over' : (pct >= 0.8 ? 'bar warm' : 'bar ok');
    var w = Math.min(100, pct * 100);
    return '<div class="' + cls + '" role="progressbar" aria-valuenow="' + Math.round(pct * 100) +
      '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + w.toFixed(1) + '%"></span></div>';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  return { color: color, fmt: fmt, donut: donut, legend: legend, budgetBar: budgetBar, escapeHtml: escapeHtml };
})();
