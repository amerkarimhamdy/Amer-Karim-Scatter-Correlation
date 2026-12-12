// Amer Karim Scatter and Correlation - the two means, the covariance, the correlation coefficient that
// says how straight the cloud of points is, the least-squares line through it and what that line predicts
// (no DOM)
(function (root) {
  'use strict';

  function checkPoints(points) {
    if (!Array.isArray(points) || points.length < 2) throw new Error('لازم نقطتين على الأقل');
    return points.map(function (p, i) {
      if (!p || typeof p !== 'object') throw new Error('النقطة رقم ' + (i + 1) + ' لازم تكون {x, y}');
      var x = Number(p.x), y = Number(p.y);
      if (!isFinite(x) || !isFinite(y)) throw new Error('إحداثيات النقطة رقم ' + (i + 1) + ' لازم تكون أرقام');
      return { x: x, y: y };
    });
  }

  function parsePoints(text) {
    if (typeof text !== 'string') throw new Error('اكتب النقط كنص، كل سطر x ثم y');
    var lines = text.split('\n');
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (line === '') continue;
      var parts = line.split(/[,;\s]+/).filter(function (s) { return s !== ''; });
      if (parts.length < 2) throw new Error('السطر "' + line + '" لازم يكون x ثم y');
      out.push({ x: Number(parts[0]), y: Number(parts[1]) });
    }
    if (out.length < 2) throw new Error('لازم نقطتين على الأقل');
    return checkPoints(out);
  }

  function mean(values) {
    var total = 0;
    values.forEach(function (v) { total += v; });
    return total / values.length;
  }

  function covariance(points) {
    var p = checkPoints(points);
    var mx = mean(p.map(function (q) { return q.x; }));
    var my = mean(p.map(function (q) { return q.y; }));
    var total = 0;
    p.forEach(function (q) { total += (q.x - mx) * (q.y - my); });
    return total / p.length;
  }

  function correlation(points) {
    var p = checkPoints(points);
    var mx = mean(p.map(function (q) { return q.x; }));
    var my = mean(p.map(function (q) { return q.y; }));
    var sxy = 0, sxx = 0, syy = 0;
    p.forEach(function (q) {
      sxy += (q.x - mx) * (q.y - my);
      sxx += (q.x - mx) * (q.x - mx);
      syy += (q.y - my) * (q.y - my);
    });
    if (sxx === 0) throw new Error('كل قيم x زي بعضها، فمفيش ارتباط يتحسب');
    if (syy === 0) throw new Error('كل قيم y زي بعضها، فمفيش ارتباط يتحسب');
    var r = sxy / Math.sqrt(sxx * syy);
    if (r > 1) r = 1;
    if (r < -1) r = -1;
    var strength = Math.abs(r) >= 0.9 ? 'قوي جداً' : (Math.abs(r) >= 0.7 ? 'قوي' : (Math.abs(r) >= 0.4 ? 'متوسط' : (Math.abs(r) > 0 ? 'ضعيف' : 'مفيش')));
    return {
      r: r,
      rSquared: r * r,
      direction: r > 0 ? 'طردي' : (r < 0 ? 'عكسي' : 'مفيش'),
      strength: strength,
      meanX: mx,
      meanY: my,
      covariance: sxy / p.length,
      points: p.length
    };
  }

  function regression(points) {
    var p = checkPoints(points);
    var mx = mean(p.map(function (q) { return q.x; }));
    var my = mean(p.map(function (q) { return q.y; }));
    var sxy = 0, sxx = 0;
    p.forEach(function (q) {
      sxy += (q.x - mx) * (q.y - my);
      sxx += (q.x - mx) * (q.x - mx);
    });
    if (sxx === 0) throw new Error('كل قيم x زي بعضها، فمفيش خط يتحسب');
    var slope = sxy / sxx;
    var intercept = my - slope * mx;
    var round6 = function (v) { return Math.round(v * 1e6) / 1e6; };
    return {
      slope: slope,
      intercept: intercept,
      meanX: mx,
      meanY: my,
      line: 'y = ' + round6(slope) + 'x ' + (intercept < 0 ? '- ' : '+ ') + round6(Math.abs(intercept))
    };
  }

  function predict(points, x) {
    var line = regression(points);
    var v = Number(x);
    if (!isFinite(v)) throw new Error('قيمة x المطلوب التنبؤ عندها لازم تكون رقم');
    return { predicted: line.slope * v + line.intercept, slope: line.slope, intercept: line.intercept, x: v };
  }

  var api = {
    parsePoints: parsePoints,
    mean: mean,
    covariance: covariance,
    correlation: correlation,
    regression: regression,
    predict: predict
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ScatterCorrelation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);