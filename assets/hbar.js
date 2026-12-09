/* Barre orizzontali Radar: Radar.hbar(host, items, opts)
   items: [{k, v, text, tip:{title,value,unit,rows,note}}]  opts: {max, aria, title, hl} */
(function () {
  var R = window.Radar;
  R.hbar = function (host, items, o) {
    var tip = R.tooltip(host), clear = function () {};
    R.dismissOutside(host, function () { tip.hide(); clear(); });
    R.responsive(host, function (W, phase) {
      var narrow = R.isNarrow(W);
      var labW = narrow ? 120 : 168, row = narrow ? 42 : 38, bh = 22;
      var m = { top: 4, right: 8, bottom: 4, left: labW };
      var H = m.top + m.bottom + row * items.length;
      var valW = narrow ? 70 : 84;
      var x = d3.scaleLinear().domain([0, o.max || d3.max(items, function (d) { return d.v; })]).range([0, W - m.left - m.right - valW]);
      d3.select(host).select("svg").remove();
      var svg = d3.select(host).insert("svg", ".r-tip").attr("width", W).attr("height", H).attr("role", "img").attr("aria-label", o.aria);
      svg.append("title").text(o.title);
      var g = svg.append("g").attr("transform", "translate(" + m.left + "," + m.top + ")");
      var yy = function (i) { return i * row + (row - bh) / 2; };
      g.append("g").selectAll("text").data(items).join("text").attr("class", "tick-label")
        .attr("x", -labW + 2).attr("y", function (d, i) { return yy(i) + bh / 2; }).attr("dy", "0.35em").text(function (d) { return d.k; });
      g.selectAll(".tick-label").call(R.wrap, labW - 14, 1.15);
      g.selectAll(".tick-label").each(function () { var n = +this.getAttribute("data-lines"); if (n > 1) d3.select(this).selectAll("tspan").attr("dy", function (_, i) { return (i - (n - 1) / 2) * 14 + 4.5 + "px"; }); });
      g.append("line").attr("class", "baseline").attr("x1", 0.5).attr("x2", 0.5).attr("y1", 0).attr("y2", row * items.length);
      var bars = g.append("g").selectAll("path").data(items).join("path").attr("class", "mark")
        .style("fill", function (d) { return d.fill || (d.red ? "var(--red)" : "var(--blue)"); });
      R.enter(bars, phase,
        function (s) { s.attr("d", function (d, i) { return R.barPathH(1, yy(i), 0, bh, 2); }); },
        function (s) {
          if (s.attrTween) s.attrTween("d", function (d) { var i = items.indexOf(d); return function (t) { return R.barPathH(1, yy(i), Math.max(0, x(d.v) * t), bh, 2); }; });
          else s.attr("d", function (d, i) { return R.barPathH(1, yy(i), Math.max(0, x(d.v)), bh, 2); });
        });
      var vals = g.append("g").selectAll("text").data(items).join("text").attr("class", "val-label mark")
        .attr("x", function (d) { return x(d.v) + 7; }).attr("y", function (d, i) { return yy(i) + bh / 2; }).attr("dy", "0.35em");
      vals.each(function (d) { R.countUp(d3.select(this), d.v, function (v) { return d.fmt(v); }, phase); });
      clear = function () { bars.classed("is-dimmed", false); vals.classed("is-dimmed", false); };
      g.append("g").selectAll("rect").data(items).join("rect").attr("class", "hit")
        .attr("x", -labW).attr("width", W).attr("y", function (d, i) { return i * row; }).attr("height", row)
        .on("pointerenter pointerdown", function (ev, d) {
          bars.classed("is-dimmed", function (q) { return q !== d; }); vals.classed("is-dimmed", function (q) { return q !== d; });
          tip.show(R.tipHTML(d.tip), Math.min(x(d.v) + m.left, W - 20), yy(items.indexOf(d)) + m.top);
        })
        .on("pointerleave", function (ev) { if (ev.pointerType === "mouse") { tip.hide(); clear(); } });
    });
  };
})();
