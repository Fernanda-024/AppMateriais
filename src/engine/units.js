(function (global) {
  'use strict';

  var MatLab = (global.MatLab = global.MatLab || {});

  var UNIT_GROUPS = {
    force: {
      base: 'N',
      units: {
        N: { label: 'N', factor: 1, name: 'Newton' },
        kN: { label: 'kN', factor: 1e3, name: 'Quilonewton' },
        MN: { label: 'MN', factor: 1e6, name: 'Meganewton' }
      }
    },
    length: {
      base: 'm',
      units: {
        m: { label: 'm', factor: 1, name: 'Metro' },
        cm: { label: 'cm', factor: 1e-2, name: 'Centímetro' },
        mm: { label: 'mm', factor: 1e-3, name: 'Milímetro' },
        um: { label: 'µm', factor: 1e-6, name: 'Micrômetro' }
      }
    },
    area: {
      base: 'm2',
      units: {
        m2: { label: 'm²', factor: 1, name: 'Metro quadrado' },
        cm2: { label: 'cm²', factor: 1e-4, name: 'Centímetro quadrado' },
        mm2: { label: 'mm²', factor: 1e-6, name: 'Milímetro quadrado' }
      }
    },
    stress: {
      base: 'Pa',
      units: {
        Pa: { label: 'Pa', factor: 1, name: 'Pascal' },
        kPa: { label: 'kPa', factor: 1e3, name: 'Quilopascal' },
        MPa: { label: 'MPa', factor: 1e6, name: 'Megapascal' },
        GPa: { label: 'GPa', factor: 1e9, name: 'Gigapascal' }
      }
    },
    strain: {
      base: 'adim',
      units: {
        adim: { label: 'm/m (adim.)', factor: 1, name: 'Adimensional' },
        percent: { label: '%', factor: 1e-2, name: 'Porcentagem' },
        micro: { label: 'µε', factor: 1e-6, name: 'Microstrain' }
      }
    },
    stiffness: {
      base: 'N/m',
      units: {
        'N/m': { label: 'N/m', factor: 1, name: 'Newton por metro' },
        'kN/m': { label: 'kN/m', factor: 1e3, name: 'Quilonewton por metro' },
        'N/mm': { label: 'N/mm', factor: 1e3, name: 'Newton por milímetro' },
        'kN/mm': { label: 'kN/mm', factor: 1e6, name: 'Quilonewton por milímetro' }
      }
    }
  };

  function getUnitMeta(group, unit) {
    var g = UNIT_GROUPS[group];
    if (!g) {
      throw new Error('Grupo de unidades inválido: ' + group);
    }
    var u = g.units[unit];
    if (!u) {
      throw new Error('Unidade "' + unit + '" inválida para o grupo "' + group + '".');
    }
    return u;
  }

  function toSI(value, group, unit) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error('Valor numérico inválido para conversão.');
    }
    var meta = getUnitMeta(group, unit);
    return value * meta.factor;
  }

  function fromSI(siValue, group, unit) {
    if (typeof siValue !== 'number' || !Number.isFinite(siValue)) {
      throw new Error('Valor no SI inválido para conversão.');
    }
    var meta = getUnitMeta(group, unit);
    return siValue / meta.factor;
  }

  function formatNumber(val, decimals) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
    if (Object.is(val, -0) || Math.abs(val) < 1e-15) return '0';
    var abs = Math.abs(val);
    if (abs >= 1e7 || (abs > 0 && abs < 1e-4)) {
      return val.toExponential(decimals !== undefined ? Math.min(decimals, 4) : 3).replace('.', ',');
    }
    var digits = decimals !== undefined ? decimals : abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
    var fixed = Number(val.toFixed(digits));
    return fixed.toLocaleString('pt-BR', { maximumFractionDigits: digits });
  }

  function formatQuantity(siValue, group, unit, decimals) {
    var converted = fromSI(siValue, group, unit);
    var meta = getUnitMeta(group, unit);
    return formatNumber(converted, decimals) + ' ' + meta.label;
  }

  MatLab.units = {
    UNIT_GROUPS: UNIT_GROUPS,
    getUnitMeta: getUnitMeta,
    toSI: toSI,
    fromSI: fromSI,
    formatNumber: formatNumber,
    formatQuantity: formatQuantity
  };
})(typeof window !== 'undefined' ? window : globalThis);
