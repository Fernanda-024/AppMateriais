(function (global) {
  'use strict';

  var MatLab = (global.MatLab = global.MatLab || {});

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renderiza esquema da barra prismática sob esforço axial (original tracejado vs deformado sólido).
   */
  function renderSpecimenSVG(opts) {
    var loadType = opts.loadType || 'tension';
    var epsLong = typeof opts.epsLong === 'number' && Number.isFinite(opts.epsLong) ? opts.epsLong : 0;
    var epsTransv = typeof opts.epsTransv === 'number' && Number.isFinite(opts.epsTransv) ? opts.epsTransv : 0;
    var hasLoad = opts.hasLoad !== false;
    var labelTop = opts.labelTop || '';
    var labelDeltaL = opts.labelDeltaL || '';
    var labelDeltaD = opts.labelDeltaD || '';

    var W = 540;
    var H = 205;
    var cx = 270;
    var cy = 104;
    var baseLen = 220;
    var baseThick = 58;

    // Exagero visual controlado para tornar pequenas deformações elásticas perceptíveis
    var signL = epsLong === 0 ? 0 : epsLong > 0 ? 1 : -1;
    var signT = epsTransv === 0 ? 0 : epsTransv > 0 ? 1 : -1;

    var magL = Math.min(38, Math.max(epsLong === 0 ? 0 : 12, Math.abs(epsLong) * 7500));
    var magT = Math.min(16, Math.max(epsTransv === 0 ? 0 : 6, Math.abs(epsTransv) * 6500));

    var defLen = baseLen + signL * magL;
    var defThick = Math.max(24, baseThick + signT * magT);

    var x0 = cx - baseLen / 2;
    var y0 = cy - baseThick / 2;
    var xd = cx - defLen / 2;
    var yd = cy - defThick / 2;

    var isComp = loadType === 'compression' || epsLong < 0;
    var barColor = isComp ? '#b45309' : '#1d4ed8';
    var barFill = isComp ? 'rgba(245, 158, 11, 0.16)' : 'rgba(37, 99, 235, 0.14)';

    var arrows = '';
    if (hasLoad) {
      var arrowColor = isComp ? '#b45309' : '#dc2626';
      if (isComp) {
        // Setas apontando para dentro
        arrows =
          '<line x1="42" y1="' + cy + '" x2="' + (xd - 12) + '" y2="' + cy + '" stroke="' + arrowColor + '" stroke-width="3" />' +
          '<polygon points="' + (xd - 6) + ',' + cy + ' ' + (xd - 18) + ',' + (cy - 6) + ' ' + (xd - 18) + ',' + (cy + 6) + '" fill="' + arrowColor + '" />' +
          '<line x1="' + (W - 42) + '" y1="' + cy + '" x2="' + (xd + defLen + 12) + '" y2="' + cy + '" stroke="' + arrowColor + '" stroke-width="3" />' +
          '<polygon points="' + (xd + defLen + 6) + ',' + cy + ' ' + (xd + defLen + 18) + ',' + (cy - 6) + ' ' + (xd + defLen + 18) + ',' + (cy + 6) + '" fill="' + arrowColor + '" />' +
          '<text x="38" y="' + (cy - 12) + '" font-size="12" font-weight="700" fill="' + arrowColor + '">F (Comp.)</text>' +
          '<text x="' + (W - 92) + '" y="' + (cy - 12) + '" font-size="12" font-weight="700" fill="' + arrowColor + '">F (Comp.)</text>';
      } else {
        // Setas apontando para fora
        arrows =
          '<line x1="' + (xd - 6) + '" y1="' + cy + '" x2="48" y2="' + cy + '" stroke="' + arrowColor + '" stroke-width="3" />' +
          '<polygon points="40,' + cy + ' 52,' + (cy - 6) + ' 52,' + (cy + 6) + '" fill="' + arrowColor + '" />' +
          '<line x1="' + (xd + defLen + 6) + '" y1="' + cy + '" x2="' + (W - 48) + '" y2="' + cy + '" stroke="' + arrowColor + '" stroke-width="3" />' +
          '<polygon points="' + (W - 40) + ',' + cy + ' ' + (W - 52) + ',' + (cy - 6) + ' ' + (W - 52) + ',' + (cy + 6) + '" fill="' + arrowColor + '" />' +
          '<text x="38" y="' + (cy - 12) + '" font-size="12" font-weight="700" fill="' + arrowColor + '">F (Tração)</text>' +
          '<text x="' + (W - 96) + '" y="' + (cy - 12) + '" font-size="12" font-weight="700" fill="' + arrowColor + '">F (Tração)</text>';
      }
    }

    return (
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Esquema do corpo de prova">' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="6" fill="#ffffff" />' +
      '<line x1="20" y1="' + cy + '" x2="' + (W - 20) + '" y2="' + cy + '" stroke="#e2e8f0" stroke-dasharray="4 4" />' +
      '<text x="20" y="22" font-size="12" font-weight="700" fill="#334155">' + escapeXml(labelTop) + '</text>' +
      '<rect x="' + x0 + '" y="' + y0 + '" width="' + baseLen + '" height="' + baseThick + '" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 4" rx="3" />' +
      '<rect x="' + xd + '" y="' + yd + '" width="' + defLen + '" height="' + defThick + '" fill="' + barFill + '" stroke="' + barColor + '" stroke-width="2.5" rx="3" />' +
      arrows +
      '<text x="' + cx + '" y="' + (H - 30) + '" text-anchor="middle" font-size="12" font-family="monospace" fill="#0f172a">' +
      escapeXml(labelDeltaL) +
      '</text>' +
      (labelDeltaD
        ? '<text x="' + cx + '" y="' + (H - 13) + '" text-anchor="middle" font-size="11.5" font-family="monospace" fill="#475569">' +
          escapeXml(labelDeltaD) +
          '</text>'
        : '') +
      '<g transform="translate(360,12)">' +
      '<line x1="0" y1="6" x2="18" y2="6" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3" />' +
      '<text x="24" y="10" font-size="10.5" fill="#64748b">Original (L₀)</text>' +
      '<line x1="96" y1="6" x2="114" y2="6" stroke="' + barColor + '" stroke-width="2.5" />' +
      '<text x="120" y="10" font-size="10.5" fill="#0f172a">Deformado</text>' +
      '</g>' +
      '</svg>'
    );
  }

  /**
   * Renderiza diagrama Tensão × Deformação (σ × ε) no regime elástico linear.
   */
  function renderStressStrainSVG(opts) {
    var sigma_MPa = Math.abs(opts.sigma_MPa || 0);
    var eps = Math.abs(opts.eps || 0);
    var E_GPa = opts.E_GPa || 0;
    var sigmaLimit_MPa = opts.sigmaLimit_MPa || null;
    var point1 = opts.point1 || null;
    var point2 = opts.point2 || null;

    var W = 540;
    var H = 240;
    var padL = 66;
    var padR = 28;
    var padT = 24;
    var padB = 42;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var maxSigma = Math.max(sigma_MPa, sigmaLimit_MPa || 0, point2 ? Math.abs(point2.sigma_Pa) / 1e6 : 0, 10) * 1.25;
    var epsAtLimit = sigmaLimit_MPa && E_GPa > 0 ? sigmaLimit_MPa / (E_GPa * 1000) : 0;
    var maxEps = Math.max(eps, epsAtLimit, point2 ? Math.abs(point2.strain_adim) : 0, 0.0005) * 1.25;

    function mapX(e) {
      return padL + (e / maxEps) * plotW;
    }
    function mapY(s) {
      return padT + plotH - (s / maxSigma) * plotH;
    }

    var fmt = MatLab.units.formatNumber;
    var grid = '';
    for (var i = 1; i <= 4; i++) {
      var gy = padT + (plotH * i) / 4;
      var gx = padL + (plotW * i) / 4;
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="#e2e8f0" />';
      grid += '<line x1="' + gx + '" y1="' + padT + '" x2="' + gx + '" y2="' + (padT + plotH) + '" stroke="#e2e8f0" />';
    }

    // Linha elástica teórica passando pela origem com inclinação E (ou passando pelos 2 pontos se pré-carga)
    var lineEndEps = maxEps * 0.92;
    var lineEndSigma = E_GPa > 0 ? lineEndEps * E_GPa * 1000 : sigma_MPa;
    if (lineEndSigma > maxSigma * 0.96 && E_GPa > 0) {
      lineEndSigma = maxSigma * 0.96;
      lineEndEps = lineEndSigma / (E_GPa * 1000);
    }

    var startX = mapX(0);
    var startY = mapY(0);
    if (point1 && point2) {
      var s1 = Math.abs(point1.sigma_Pa) / 1e6;
      var e1 = Math.abs(point1.strain_adim);
      var s2 = Math.abs(point2.sigma_Pa) / 1e6;
      var e2 = Math.abs(point2.strain_adim);
      var b0 = s1 - E_GPa * 1000 * e1;
      startX = mapX(0);
      startY = mapY(Math.max(0, b0));
      lineEndEps = Math.min(maxEps * 0.92, e2 * 1.15);
      lineEndSigma = Math.min(maxSigma * 0.95, b0 + E_GPa * 1000 * lineEndEps);
    }

    var limitLine = '';
    if (sigmaLimit_MPa && sigmaLimit_MPa > 0) {
      var ly = mapY(sigmaLimit_MPa);
      limitLine =
        '<line x1="' + padL + '" y1="' + ly + '" x2="' + (W - padR) + '" y2="' + ly + '" stroke="#dc2626" stroke-dasharray="6 4" stroke-width="1.5" />' +
        '<text x="' + (W - padR - 4) + '" y="' + (ly - 5) + '" text-anchor="end" font-size="11" font-weight="600" fill="#dc2626">Limite σ_p/esc = ' + fmt(sigmaLimit_MPa, 2) + ' MPa</text>';
    }

    var markers = '';
    var px = mapX(eps);
    var py = mapY(sigma_MPa);
    markers +=
      '<line x1="' + px + '" y1="' + (padT + plotH) + '" x2="' + px + '" y2="' + py + '" stroke="#94a3b8" stroke-dasharray="3 3" />' +
      '<line x1="' + padL + '" y1="' + py + '" x2="' + px + '" y2="' + py + '" stroke="#94a3b8" stroke-dasharray="3 3" />' +
      '<circle cx="' + px + '" cy="' + py + '" r="5.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2" />';

    if (point1) {
      var p1x = mapX(Math.abs(point1.strain_adim));
      var p1y = mapY(Math.abs(point1.sigma_Pa) / 1e6);
      markers += '<circle cx="' + p1x + '" cy="' + p1y + '" r="4.5" fill="#0ea5e9" stroke="#ffffff" stroke-width="1.5" />';
    }

    return (
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagrama Tensão versus Deformação">' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="6" fill="#ffffff" />' +
      grid +
      '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#334155" stroke-width="1.5" />' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#334155" stroke-width="1.5" />' +
      limitLine +
      '<line x1="' + startX + '" y1="' + startY + '" x2="' + mapX(lineEndEps) + '" y2="' + mapY(lineEndSigma) + '" stroke="#1d4ed8" stroke-width="2.5" />' +
      markers +
      '<text x="16" y="' + (padT + plotH / 2) + '" transform="rotate(-90 16 ' + (padT + plotH / 2) + ')" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">Tensão σ (MPa)</text>' +
      '<text x="' + (padL + plotW / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#334155">Deformação específica ε (adimensional)</text>' +
      '<text x="' + (padL - 6) + '" y="' + (py + 4) + '" text-anchor="end" font-size="10.5" font-family="monospace" fill="#1d4ed8">' + fmt(sigma_MPa, 2) + '</text>' +
      '<text x="' + px + '" y="' + (padT + plotH + 15) + '" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#1d4ed8">' + fmt(eps, 5) + '</text>' +
      '<text x="' + (W - padR) + '" y="18" text-anchor="end" font-size="11.5" font-family="monospace" font-weight="700" fill="#0f172a">Inclinação E = ' + fmt(E_GPa, 2) + ' GPa</text>' +
      '</svg>'
    );
  }

  MatLab.charts = {
    renderSpecimenSVG: renderSpecimenSVG,
    renderStressStrainSVG: renderStressStrainSVG
  };
})(typeof window !== 'undefined' ? window : globalThis);
