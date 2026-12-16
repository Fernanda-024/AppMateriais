(function (global) {
  'use strict';

  var U = global.MatLab.units;
  var M = global.MatLab.mechanics;
  var MAT = global.MatLab.materials;

  var results = [];

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Asserção falhou');
    }
  }

  function assertClose(actual, expected, relTol, message) {
    var tol = relTol !== undefined ? relTol : 1e-9;
    if (expected === 0) {
      assert(Math.abs(actual) <= tol, (message || '') + ' | esperado 0, obtido ' + actual);
      return;
    }
    var err = Math.abs(actual - expected) / Math.abs(expected);
    assert(err <= tol, (message || '') + ' | esperado ' + expected + ', obtido ' + actual + ' (erro rel=' + err + ')');
  }

  function assertThrows(fn, expectedSubstring, message) {
    var threw = false;
    try {
      fn();
    } catch (e) {
      threw = true;
      if (expectedSubstring) {
        assert(
          String(e.message).indexOf(expectedSubstring) !== -1,
          (message || '') + ' | mensagem "' + e.message + '" não contém "' + expectedSubstring + '"'
        );
      }
    }
    assert(threw, (message || 'Era esperado lançar erro, mas não lançou'));
  }

  function test(name, fn) {
    try {
      fn();
      results.push({ name: name, passed: true });
    } catch (err) {
      results.push({ name: name, passed: false, error: err.message || String(err) });
    }
  }

  // 1. Conversões SI
  test('SI: conversões de força, comprimento, área, tensão e deformação', function () {
    assertClose(U.toSI(45, 'force', 'kN'), 45000, 1e-12);
    assertClose(U.toSI(1.2, 'force', 'MN'), 1.2e6, 1e-12);
    assertClose(U.toSI(250, 'length', 'mm'), 0.25, 1e-12);
    assertClose(U.toSI(50, 'length', 'cm'), 0.5, 1e-12);
    assertClose(U.toSI(300, 'area', 'mm2'), 3e-4, 1e-12);
    assertClose(U.toSI(210, 'stress', 'GPa'), 210e9, 1e-12);
    assertClose(U.fromSI(2e11, 'stress', 'GPa'), 200, 1e-12);
    assertClose(U.toSI(0.25, 'strain', 'percent'), 0.0025, 1e-12);
    assertClose(U.fromSI(0.003, 'strain', 'micro'), 3000, 1e-12);
    assertClose(U.toSI(15, 'stiffness', 'kN/mm'), 15e6, 1e-12);
  });

  // 2. Seções transversais
  test('Seções: circular, vazada, retangular e validação geométrica', function () {
    var c = M.computeSectionArea({ type: 'circular', diameter_m: 0.02 }, 'exact');
    assertClose(c.area_m2, Math.PI * 0.0001, 1e-12);

    var c314 = M.computeSectionArea({ type: 'circular', diameter_m: 0.02 }, '3.14');
    assertClose(c314.area_m2, 3.14e-4, 1e-12);

    var h = M.computeSectionArea({ type: 'hollow', outerDiameter_m: 0.04, innerDiameter_m: 0.02 }, 'exact');
    assertClose(h.area_m2, (Math.PI * (0.0016 - 0.0004)) / 4, 1e-12);

    var r = M.computeSectionArea({ type: 'rectangular', width_m: 0.03, height_m: 0.05 }, 'exact');
    assertClose(r.area_m2, 0.0015, 1e-12);

    assertThrows(function () {
      M.computeSectionArea({ type: 'hollow', outerDiameter_m: 0.02, innerDiameter_m: 0.02 }, 'exact');
    }, 'menor que o diâmetro externo');
  });

  // 3. Tema 1 - Tensão Normal
  test('Tensão Normal: cálculo direto, compressão e dimensionamento mínimo', function () {
    var r1 = M.solveNormalStress({
      mode: 'stress',
      loadType: 'tension',
      force_N: 60000,
      section: { type: 'rectangular', width_m: 0.02, height_m: 0.03 },
      sigmaLimit_Pa: 250e6,
      safetyFactor: 2.0
    });
    assertClose(r1.area_m2, 6e-4, 1e-12);
    assertClose(r1.sigma_Pa, 100e6, 1e-12);
    assert(r1.resistanceCheck.approved === true, '100 MPa <= 125 MPa deve aprovar');
    assertClose(r1.resistanceCheck.safetyFactorReal, 2.5, 1e-12);

    var comp = M.solveNormalStress({
      mode: 'stress',
      loadType: 'compression',
      force_N: 50000,
      section: { type: 'direct', area_m2: 5e-4 }
    });
    assertClose(comp.sigma_Pa, -100e6, 1e-12);
    assert(comp.warnings.length > 0, 'Compressão deve alertar sobre flambagem');

    var dim = M.solveNormalStress({
      mode: 'minSection',
      loadType: 'tension',
      force_N: 100000,
      sigmaLimit_Pa: 250e6,
      safetyFactor: 2.0,
      section: { type: 'circular' }
    });
    var expectedAmin = 100000 / 125e6;
    assertClose(dim.area_m2, expectedAmin, 1e-12);
    assertClose(dim.sizing.diameterMin_m, Math.sqrt((4 * expectedAmin) / Math.PI), 1e-12);

    var maxF = M.solveNormalStress({
      mode: 'maxForce',
      loadType: 'tension',
      sigmaLimit_Pa: 200e6,
      safetyFactor: 2.0,
      section: { type: 'rectangular', width_m: 0.01, height_m: 0.02 }
    });
    assertClose(maxF.force_N, 20000, 1e-12);
  });

  // 4. Tema 2 - Deformação Específica
  test('Deformação Específica: direto, via Lf, inversos e limites físicos', function () {
    var s1 = M.solveStrain({ mode: 'strain', inputKind: 'deltaL', L0_m: 0.2, deltaL_m: 0.0005 });
    assertClose(s1.strain_adim, 0.0025, 1e-12);
    assertClose(s1.strain_percent, 0.25, 1e-12);
    assertClose(s1.strain_micro, 2500, 1e-12);

    var s2 = M.solveStrain({ mode: 'strain', inputKind: 'finalLength', L0_m: 0.5, Lf_m: 0.499 });
    assertClose(s2.deltaL_m, -0.001, 1e-12);
    assertClose(s2.strain_adim, -0.002, 1e-12);

    var s3 = M.solveStrain({ mode: 'deltaL', L0_m: 0.4, strain_adim: 0.0015 });
    assertClose(s3.deltaL_m, 0.0006, 1e-12);
    assertClose(s3.Lf_m, 0.4006, 1e-12);

    var s4 = M.solveStrain({ mode: 'initialLength', deltaL_m: 0.0009, strain_adim: 0.003 });
    assertClose(s4.L0_m, 0.3, 1e-12);

    assertThrows(function () {
      M.solveStrain({ mode: 'strain', inputKind: 'deltaL', L0_m: 0.1, deltaL_m: -0.1 });
    }, 'comprimento final nulo ou negativo');
  });

  // 5. Tema 3 - Lei de Hooke
  test('Lei de Hooke: constitutiva, barra axial e alerta de escoamento', function () {
    var h1 = M.solveHooke({
      submode: 'constitutive',
      target: 'strain',
      sigma_Pa: 120e6,
      K_Pa: 80e9,
      sigmaProp_Pa: 250e6
    });
    assertClose(h1.strain_adim, 0.0015, 1e-12);
    assert(h1.withinElastic === true);

    var hWarn = M.solveHooke({
      submode: 'constitutive',
      target: 'stress',
      K_Pa: 200e9,
      strain_adim: 0.002,
      sigmaProp_Pa: 250e6
    });
    assertClose(hWarn.sigma_Pa, 400e6, 1e-12);
    assert(hWarn.withinElastic === false && hWarn.warnings.length > 0);

    var bar = M.solveHooke({
      submode: 'axialBar',
      barTarget: 'deltaL',
      E_Pa: 200e9,
      L0_m: 2.0,
      force_N: 50000,
      section: { type: 'rectangular', width_m: 0.02, height_m: 0.025 }
    });
    // A = 5e-4 m², k = 200e9 * 5e-4 / 2 = 5e7 N/m, deltaL = 50000 / 5e7 = 0.001 m
    assertClose(bar.k_axial_Nm, 5e7, 1e-12);
    assertClose(bar.deltaL_m, 0.001, 1e-12);
    assertClose(bar.sigma_Pa, 100e6, 1e-12);
  });

  // 6. Tema 4 - Módulo de Elasticidade (Young)
  test('Módulo de Young: 1 ponto, 2 pontos, ensaio bruto e constantes isotrópicas', function () {
    var y1 = M.solveYoungModulus({ mode: 'singlePoint', sigma_Pa: 180e6, strain_adim: 0.0009, nu: 0.3 });
    assertClose(y1.E_GPa, 200, 1e-12);
    assertClose(y1.isotropicConstants.G_Pa, 200e9 / (2 * 1.3), 1e-12);
    assertClose(y1.isotropicConstants.K_vol_Pa, 200e9 / (3 * 0.4), 1e-12);
    assert(MAT.classifyModulus(y1.E_Pa).indexOf('Aços') !== -1);

    var y2 = M.solveYoungModulus({
      mode: 'twoPoints',
      sigma1_Pa: 30e6,
      eps1_adim: 0.0005,
      sigma2_Pa: 100e6,
      eps2_adim: 0.0015
    });
    assertClose(y2.E_GPa, 70, 1e-12);

    var y3 = M.solveYoungModulus({
      mode: 'tensileTest',
      force_N: 22000,
      L0_m: 0.2,
      deltaL_m: 0.0004,
      section: { type: 'rectangular', width_m: 0.01, height_m: 0.01 }
    });
    // sigma = 220 MPa, eps = 0.002 => E = 110 GPa
    assertClose(y3.E_GPa, 110, 1e-12);

    assertThrows(function () {
      M.solveYoungModulus({
        mode: 'twoPoints',
        sigma1_Pa: 100e6,
        eps1_adim: 0.001,
        sigma2_Pa: 50e6,
        eps2_adim: 0.002
      });
    }, 'E > 0');
  });

  // 7. Tema 5 - Coeficiente de Poisson
  test('Coeficiente de Poisson: tração, compressão, retangular, determinação e limites', function () {
    var p1 = M.solvePoisson({
      mode: 'dimensions',
      loadType: 'tension',
      loadSource: 'stress',
      sigma_Pa: 140e6,
      E_Pa: 70e9,
      nu: 0.33,
      L0_m: 0.5,
      section: { type: 'circular', diameter_m: 0.02 }
    });
    assertClose(p1.epsLong, 0.002, 1e-12);
    assertClose(p1.deltaL_m, 0.001, 1e-12);
    assertClose(p1.epsTransv, -0.00066, 1e-12);
    assertClose(p1.transversal.deltaD_m, -0.0000132, 1e-12);
    assertClose(p1.deltaVolRatio, 0.002 * (1 - 0.66), 1e-12);

    var pComp = M.solvePoisson({
      mode: 'dimensions',
      loadType: 'compression',
      loadSource: 'force',
      force_N: 80000,
      E_Pa: 200e9,
      nu: 0.3,
      L0_m: 0.3,
      section: { type: 'rectangular', width_m: 0.02, height_m: 0.02 }
    });
    // A = 4e-4 => sigma = -200 MPa => epsLong = -0.001 => deltaL = -0.0003 m, epsTransv = +0.0003 => deltaB = +6e-6 m
    assertClose(pComp.sigma_Pa, -200e6, 1e-12);
    assertClose(pComp.deltaL_m, -0.0003, 1e-12);
    assertClose(pComp.transversal.deltaB_m, 6e-6, 1e-12);

    var pCalc = M.solvePoisson({
      mode: 'coefficient',
      measureSource: 'dimensions',
      L0_m: 0.25,
      deltaL_m: 0.0005,
      D0_m: 0.02,
      deltaD_m: -0.000012
    });
    // epsL = 0.002, epsT = -0.0006 => nu = 0.3
    assertClose(pCalc.nu, 0.3, 1e-12);

    assertThrows(function () {
      M.solvePoisson({
        mode: 'dimensions',
        loadType: 'tension',
        loadSource: 'stress',
        sigma_Pa: 100e6,
        E_Pa: 100e9,
        nu: 0.55,
        L0_m: 0.2,
        section: { type: 'circular', diameter_m: 0.02 }
      });
    }, '-1 < ν ≤ 0,5');
  });

  // 8. Módulo 6 - Projeto Integrado
  test('Projeto Integrado: verificação combinada e critério governante de dimensionamento', function () {
    // Caso 1: passa em resistência, falha em rigidez (ΔL_máx restritivo)
    var proj = M.solveIntegratedProject({
      loadType: 'tension',
      force_N: 40000,
      L0_m: 1.5,
      section: { type: 'circular', diameter_m: 0.02 },
      E_Pa: 70e9,
      nu: 0.33,
      sigmaYield_Pa: 276e6,
      safetyFactor: 1.5,
      maxDeltaL_m: 0.0015,
      maxDeltaD_m: 0.00005
    });
    // A = pi * 0.02^2 / 4 = 3.14159e-4 => sigma = 127.32 MPa <= 184 MPa (ok)
    // deltaL = (127.32e6 / 70e9) * 1.5 = 2.728 mm > 1.5 mm (falha rigidez)
    assert(proj.checks.resistanceOk === true, 'Deve passar na resistência');
    assert(proj.checks.axialStiffnessOk === false, 'Deve reprovar na rigidez axial');
    assert(proj.checks.overallOk === false, 'Projeto global deve reprovar');
    assert(proj.sizing.dProject_m > 0.02, 'Diâmetro sugerido deve superar 20 mm');

    // Reaplicando dProject_m deve aprovar em tudo!
    var projFixed = M.solveIntegratedProject({
      loadType: 'tension',
      force_N: 40000,
      L0_m: 1.5,
      section: { type: 'circular', diameter_m: proj.sizing.dProject_m * 1.0001 },
      E_Pa: 70e9,
      nu: 0.33,
      sigmaYield_Pa: 276e6,
      safetyFactor: 1.5,
      maxDeltaL_m: 0.0015,
      maxDeltaD_m: 0.00005
    });
    assert(projFixed.checks.overallOk === true, 'Diâmetro dimensionado deve aprovar todos os critérios');
  });

  global.MatLabTestResults = results;
})(typeof window !== 'undefined' ? window : globalThis);
