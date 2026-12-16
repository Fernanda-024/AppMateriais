(function (global) {
  'use strict';

  var MatLab = (global.MatLab = global.MatLab || {});

  function requirePositive(value, label) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
      throw new Error(label + ' deve ser um número estritamente positivo (> 0).');
    }
    return value;
  }

  function requireNonNegative(value, label) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new Error(label + ' deve ser maior ou igual a zero.');
    }
    return value;
  }

  function requireFinite(value, label) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(label + ' deve ser um número válido.');
    }
    return value;
  }

  function getPiValue(piMode) {
    return piMode === '3.14' ? 3.14 : Math.PI;
  }

  /**
   * Calcula a área da seção transversal no SI (m²).
   */
  function computeSectionArea(section, piMode) {
    if (!section || !section.type) {
      throw new Error('Tipo de seção transversal não especificado.');
    }
    var pi = getPiValue(piMode);
    var fmt = MatLab.units.formatNumber;

    if (section.type === 'circular') {
      var D = requirePositive(section.diameter_m, 'Diâmetro (D)');
      var area = (pi * D * D) / 4;
      return {
        area_m2: area,
        piUsed: pi,
        formula: 'A₀ = (π · D²) / 4',
        substitution: 'A₀ = (' + fmt(pi, 6) + ' · (' + fmt(D, 6) + ' m)²) / 4 = ' + fmt(area, 6) + ' m²',
        primaryDim_m: D
      };
    }

    if (section.type === 'hollow') {
      var Dext = requirePositive(section.outerDiameter_m, 'Diâmetro externo (D_ext)');
      var Dint = requirePositive(section.innerDiameter_m, 'Diâmetro interno (D_int)');
      if (Dint >= Dext) {
        throw new Error('O diâmetro interno (D_int) deve ser menor que o diâmetro externo (D_ext).');
      }
      var areaH = (pi * (Dext * Dext - Dint * Dint)) / 4;
      return {
        area_m2: areaH,
        piUsed: pi,
        formula: 'A₀ = π · (D_ext² - D_int²) / 4',
        substitution:
          'A₀ = ' +
          fmt(pi, 6) +
          ' · ((' +
          fmt(Dext, 6) +
          ' m)² - (' +
          fmt(Dint, 6) +
          ' m)²) / 4 = ' +
          fmt(areaH, 6) +
          ' m²',
        outerDiameter_m: Dext,
        innerDiameter_m: Dint
      };
    }

    if (section.type === 'rectangular') {
      var b = requirePositive(section.width_m, 'Largura (b)');
      var h = requirePositive(section.height_m, 'Altura/Espessura (h)');
      var areaR = b * h;
      return {
        area_m2: areaR,
        piUsed: pi,
        formula: 'A₀ = b · h',
        substitution: 'A₀ = ' + fmt(b, 6) + ' m · ' + fmt(h, 6) + ' m = ' + fmt(areaR, 6) + ' m²',
        width_m: b,
        height_m: h
      };
    }

    if (section.type === 'direct') {
      var A = requirePositive(section.area_m2, 'Área da seção (A₀)');
      return {
        area_m2: A,
        piUsed: pi,
        formula: 'A₀ informada diretamente',
        substitution: 'A₀ = ' + fmt(A, 6) + ' m²'
      };
    }

    throw new Error('Tipo de seção transversal desconhecido: ' + section.type);
  }

  /**
   * Tema 1: Tensão Normal (σ = F / A₀) e dimensionamento por resistência.
   */
  function solveNormalStress(params) {
    var mode = params.mode || 'stress';
    var loadType = params.loadType === 'compression' ? 'compression' : 'tension';
    var sign = loadType === 'compression' ? -1 : 1;
    var piMode = params.piMode || 'exact';
    var pi = getPiValue(piMode);
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];

    if (loadType === 'compression') {
      warnings.push(
        'Em carregamento de compressão axial, esta equação avalia a tensão de esmagamento pura (barra curta). Em peças esbeltas, verifique também a estabilidade à flambagem.'
      );
    }

    // Cálculo opcional de tensão admissível caso limite + FS tenham sido informados
    var hasLimit =
      typeof params.sigmaLimit_Pa === 'number' &&
      Number.isFinite(params.sigmaLimit_Pa) &&
      params.sigmaLimit_Pa > 0;
    var fsReq =
      typeof params.safetyFactor === 'number' && Number.isFinite(params.safetyFactor)
        ? params.safetyFactor
        : 1;
    if (fsReq < 1) {
      throw new Error('O Fator de Segurança (FS) deve ser maior ou igual a 1,0.');
    }
    var sigmaAdm_Pa = hasLimit ? params.sigmaLimit_Pa / fsReq : null;

    if (mode === 'stress') {
      var F_mag = requirePositive(Math.abs(params.force_N), 'Força axial (F)');
      var F_signed = sign * F_mag;
      var sec = computeSectionArea(params.section, piMode);
      var sigma_Pa = F_signed / sec.area_m2;

      steps.push({
        title: '1. Conversão para o SI e Área da Seção',
        detail:
          'F = ' +
          fmt(F_signed, 2) +
          ' N (' +
          (loadType === 'compression' ? 'Compressão' : 'Tração') +
          ') | ' +
          sec.formula +
          ' → ' +
          sec.substitution
      });
      steps.push({
        title: '2. Cálculo da Tensão Normal Média',
        detail:
          'σ = F / A₀ = ' +
          fmt(F_signed, 2) +
          ' N / ' +
          fmt(sec.area_m2, 6) +
          ' m² = ' +
          fmt(sigma_Pa, 2) +
          ' Pa = ' +
          fmt(sigma_Pa / 1e6, 4) +
          ' MPa'
      });

      var resistanceCheck = null;
      if (sigmaAdm_Pa !== null) {
        var fsReal = params.sigmaLimit_Pa / Math.abs(sigma_Pa);
        var approved = Math.abs(sigma_Pa) <= sigmaAdm_Pa * (1 + 1e-12);
        resistanceCheck = {
          approved: approved,
          sigmaLimit_Pa: params.sigmaLimit_Pa,
          safetyFactorReq: fsReq,
          sigmaAdm_Pa: sigmaAdm_Pa,
          safetyFactorReal: fsReal
        };
        steps.push({
          title: '3. Critério de Resistência',
          detail:
            'σ_adm = σ_lim / FS = ' +
            fmt(params.sigmaLimit_Pa / 1e6, 3) +
            ' / ' +
            fmt(fsReq, 2) +
            ' = ' +
            fmt(sigmaAdm_Pa / 1e6, 3) +
            ' MPa | |σ| = ' +
            fmt(Math.abs(sigma_Pa) / 1e6, 3) +
            ' MPa → ' +
            (approved ? 'APROVADO' : 'REPROVADO') +
            ' (FS real = ' +
            fmt(fsReal, 2) +
            ')'
        });
      }

      return {
        mode: mode,
        loadType: loadType,
        force_N: F_signed,
        area_m2: sec.area_m2,
        sigma_Pa: sigma_Pa,
        resistanceCheck: resistanceCheck,
        piUsed: pi,
        steps: steps,
        warnings: warnings
      };
    }

    if (mode === 'maxForce') {
      if (!hasLimit) {
        throw new Error('Informe a tensão limite ou admissível (> 0) para calcular a força máxima.');
      }
      var secF = computeSectionArea(params.section, piMode);
      var F_adm = sigmaAdm_Pa * secF.area_m2;
      var F_adm_signed = sign * F_adm;

      steps.push({
        title: '1. Tensão Admissível e Área da Seção',
        detail:
          'σ_adm = ' +
          fmt(params.sigmaLimit_Pa / 1e6, 4) +
          ' MPa / ' +
          fmt(fsReq, 2) +
          ' = ' +
          fmt(sigmaAdm_Pa / 1e6, 4) +
          ' MPa (' +
          fmt(sigmaAdm_Pa, 2) +
          ' Pa) | ' +
          secF.substitution
      });
      steps.push({
        title: '2. Carga Axial Máxima Admissível',
        detail:
          'F_adm = σ_adm · A₀ = ' +
          fmt(sigmaAdm_Pa, 2) +
          ' Pa · ' +
          fmt(secF.area_m2, 6) +
          ' m² = ' +
          fmt(F_adm, 2) +
          ' N (' +
          fmt(F_adm / 1e3, 4) +
          ' kN)'
      });

      return {
        mode: mode,
        loadType: loadType,
        force_N: F_adm_signed,
        area_m2: secF.area_m2,
        sigma_Pa: sign * sigmaAdm_Pa,
        sigmaAdm_Pa: sigmaAdm_Pa,
        safetyFactorReq: fsReq,
        piUsed: pi,
        steps: steps,
        warnings: warnings
      };
    }

    if (mode === 'minSection') {
      if (!hasLimit) {
        throw new Error('Informe a tensão limite ou admissível (> 0) para dimensionar a seção mínima.');
      }
      var F_req = requirePositive(Math.abs(params.force_N), 'Força axial solicitante (F)');
      var A_min = F_req / sigmaAdm_Pa;
      var targetType = (params.section && params.section.type) || 'circular';
      var sizing = { targetType: targetType, areaMin_m2: A_min };

      steps.push({
        title: '1. Tensão Admissível e Área Mínima no SI',
        detail:
          'σ_adm = ' +
          fmt(sigmaAdm_Pa / 1e6, 4) +
          ' MPa | A_mín = |F| / σ_adm = ' +
          fmt(F_req, 2) +
          ' N / ' +
          fmt(sigmaAdm_Pa, 2) +
          ' Pa = ' +
          fmt(A_min, 6) +
          ' m² (' +
          fmt(A_min * 1e6, 3) +
          ' mm²)'
      });

      if (targetType === 'circular') {
        var D_min = Math.sqrt((4 * A_min) / pi);
        sizing.diameterMin_m = D_min;
        steps.push({
          title: '2. Diâmetro Mínimo (Seção Circular Maciça)',
          detail:
            'D_mín = √(4 · A_mín / π) = √(4 · ' +
            fmt(A_min, 6) +
            ' / ' +
            fmt(pi, 6) +
            ') = ' +
            fmt(D_min, 6) +
            ' m (' +
            fmt(D_min * 1e3, 3) +
            ' mm)'
        });
      } else if (targetType === 'hollow') {
        var D_int = requirePositive(params.section.innerDiameter_m, 'Diâmetro interno fixado (D_int)');
        var D_ext_min = Math.sqrt(D_int * D_int + (4 * A_min) / pi);
        sizing.innerDiameter_m = D_int;
        sizing.outerDiameterMin_m = D_ext_min;
        steps.push({
          title: '2. Diâmetro Externo Mínimo (Seção Tubular)',
          detail:
            'D_ext,mín = √(D_int² + 4 · A_mín / π) = ' +
            fmt(D_ext_min, 6) +
            ' m (' +
            fmt(D_ext_min * 1e3, 3) +
            ' mm)'
        });
      } else if (targetType === 'rectangular') {
        var b_fix = requirePositive(params.section.width_m, 'Largura fixada (b)');
        var h_min = A_min / b_fix;
        sizing.width_m = b_fix;
        sizing.heightMin_m = h_min;
        steps.push({
          title: '2. Altura Mínima (Seção Retangular com b fixo)',
          detail:
            'h_mín = A_mín / b = ' +
            fmt(A_min, 6) +
            ' / ' +
            fmt(b_fix, 6) +
            ' = ' +
            fmt(h_min, 6) +
            ' m (' +
            fmt(h_min * 1e3, 3) +
            ' mm)'
        });
      }

      return {
        mode: mode,
        loadType: loadType,
        force_N: sign * F_req,
        area_m2: A_min,
        sigma_Pa: sign * sigmaAdm_Pa,
        sigmaAdm_Pa: sigmaAdm_Pa,
        safetyFactorReq: fsReq,
        sizing: sizing,
        piUsed: pi,
        steps: steps,
        warnings: warnings
      };
    }

    throw new Error('Modo de cálculo inválido para Tensão Normal.');
  }

  /**
   * Tema 2: Deformação Específica (ε = ΔL / L₀).
   */
  function solveStrain(params) {
    var mode = params.mode || 'strain';
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];
    var L0_m, deltaL_m, Lf_m, eps;

    if (mode === 'strain') {
      L0_m = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
      if (params.inputKind === 'finalLength') {
        Lf_m = requirePositive(params.Lf_m, 'Comprimento final (Lf)');
        deltaL_m = Lf_m - L0_m;
        steps.push({
          title: '1. Variação de Comprimento (ΔL)',
          detail:
            'ΔL = Lf - L₀ = ' +
            fmt(Lf_m, 6) +
            ' m - ' +
            fmt(L0_m, 6) +
            ' m = ' +
            fmt(deltaL_m, 6) +
            ' m (' +
            fmt(deltaL_m * 1e3, 4) +
            ' mm)'
        });
      } else {
        deltaL_m = requireFinite(params.deltaL_m, 'Variação de comprimento (ΔL)');
        Lf_m = L0_m + deltaL_m;
        if (Lf_m <= 0) {
          throw new Error(
            'Restrição física violada: ΔL ≤ -L₀ resultaria em comprimento final nulo ou negativo (Lf ≤ 0).'
          );
        }
        steps.push({
          title: '1. Dados Convertidos para o SI',
          detail:
            'L₀ = ' +
            fmt(L0_m, 6) +
            ' m (' +
            fmt(L0_m * 1e3, 3) +
            ' mm) | ΔL = ' +
            fmt(deltaL_m, 6) +
            ' m (' +
            fmt(deltaL_m * 1e3, 4) +
            ' mm) | Lf = ' +
            fmt(Lf_m, 6) +
            ' m'
        });
      }

      eps = deltaL_m / L0_m;
      steps.push({
        title: '2. Deformação Específica Longitudinal (ε)',
        detail:
          'ε = ΔL / L₀ = ' +
          fmt(deltaL_m, 6) +
          ' / ' +
          fmt(L0_m, 6) +
          ' = ' +
          fmt(eps, 6) +
          ' (adimensional) = ' +
          fmt(eps * 100, 4) +
          '%'
      });
    } else if (mode === 'deltaL') {
      L0_m = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
      eps = requireFinite(params.strain_adim, 'Deformação específica (ε)');
      if (eps <= -1) {
        throw new Error('Restrição física violada: deformação específica de engenharia não pode ser ≤ -1 (-100%).');
      }
      deltaL_m = eps * L0_m;
      Lf_m = L0_m + deltaL_m;

      steps.push({
        title: '1. Dados Convertidos para o SI',
        detail: 'L₀ = ' + fmt(L0_m, 6) + ' m | ε = ' + fmt(eps, 6) + ' (' + fmt(eps * 100, 4) + '%)'
      });
      steps.push({
        title: '2. Alongamento / Encurtamento (ΔL) e Lf',
        detail:
          'ΔL = ε · L₀ = ' +
          fmt(deltaL_m, 6) +
          ' m (' +
          fmt(deltaL_m * 1e3, 4) +
          ' mm) | Lf = L₀ + ΔL = ' +
          fmt(Lf_m * 1e3, 4) +
          ' mm'
      });
    } else if (mode === 'initialLength') {
      deltaL_m = requireFinite(params.deltaL_m, 'Variação de comprimento (ΔL)');
      eps = requireFinite(params.strain_adim, 'Deformação específica (ε)');
      if (eps === 0 || deltaL_m === 0) {
        throw new Error('Para determinar L₀, tanto ΔL quanto ε devem ser diferentes de zero.');
      }
      if (eps <= -1) {
        throw new Error('Restrição física violada: ε deve ser maior que -1 (-100%).');
      }
      if (deltaL_m * eps <= 0) {
        throw new Error('Inconsistência de sinal: ΔL e ε devem ter o mesmo sinal (ambos positivos ou negativos).');
      }
      L0_m = deltaL_m / eps;
      Lf_m = L0_m + deltaL_m;

      steps.push({
        title: '1. Comprimento Inicial (L₀)',
        detail:
          'L₀ = ΔL / ε = ' +
          fmt(deltaL_m, 6) +
          ' m / ' +
          fmt(eps, 6) +
          ' = ' +
          fmt(L0_m, 6) +
          ' m (' +
          fmt(L0_m * 1e3, 3) +
          ' mm)'
      });
    } else {
      throw new Error('Modo de cálculo inválido para Deformação Específica.');
    }

    var trueStrain = Math.log(1 + eps);
    if (Math.abs(eps) > 0.05) {
      warnings.push(
        'Deformação elevada (|ε| > 5%). Em grandes deformações fora do regime elástico linear, a deformação verdadeira (logarítmica) é ε_verd = ln(1 + ε) = ' +
          fmt(trueStrain, 6) +
          '.'
      );
    }

    return {
      mode: mode,
      L0_m: L0_m,
      deltaL_m: deltaL_m,
      Lf_m: Lf_m,
      strain_adim: eps,
      strain_percent: eps * 100,
      strain_micro: eps * 1e6,
      trueStrain: trueStrain,
      steps: steps,
      warnings: warnings
    };
  }

  /**
   * Tema 3: Lei de Hooke — Relação constitutiva (σ = K · ε) e rigidez axial de barra (F = k_axial · ΔL).
   */
  function solveHooke(params) {
    var submode = params.submode || 'constitutive';
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];

    var hasPropLimit =
      typeof params.sigmaProp_Pa === 'number' &&
      Number.isFinite(params.sigmaProp_Pa) &&
      params.sigmaProp_Pa > 0;

    if (submode === 'constitutive') {
      var target = params.target || 'strain';
      var sigma_Pa, K_Pa, eps;

      if (target === 'strain') {
        sigma_Pa = requireFinite(params.sigma_Pa, 'Tensão normal (σ)');
        K_Pa = requirePositive(params.K_Pa, 'Constante elástica / Rigidez específica (K)');
        eps = sigma_Pa / K_Pa;
        if (eps <= -1) {
          throw new Error('Tensão de compressão excede o limite físico de deformação linear (ε ≤ -1).');
        }
        steps.push({
          title: '1. Padronização no SI',
          detail:
            'σ = ' +
            fmt(sigma_Pa, 2) +
            ' Pa (' +
            fmt(sigma_Pa / 1e6, 4) +
            ' MPa) | K = ' +
            fmt(K_Pa, 2) +
            ' Pa (' +
            fmt(K_Pa / 1e9, 4) +
            ' GPa)'
        });
        steps.push({
          title: '2. Aplicação da Lei de Hooke (ε = σ / K)',
          detail:
            'ε = ' +
            fmt(sigma_Pa, 2) +
            ' / ' +
            fmt(K_Pa, 2) +
            ' = ' +
            fmt(eps, 6) +
            ' (' +
            fmt(eps * 100, 4) +
            '%)'
        });
      } else if (target === 'stress') {
        K_Pa = requirePositive(params.K_Pa, 'Constante elástica / Rigidez específica (K)');
        eps = requireFinite(params.strain_adim, 'Deformação específica (ε)');
        if (eps <= -1) {
          throw new Error('Restrição física: ε deve ser maior que -1 (-100%).');
        }
        sigma_Pa = K_Pa * eps;
        steps.push({
          title: '1. Aplicação da Lei de Hooke (σ = K · ε)',
          detail:
            'σ = ' +
            fmt(K_Pa, 2) +
            ' Pa · ' +
            fmt(eps, 6) +
            ' = ' +
            fmt(sigma_Pa, 2) +
            ' Pa (' +
            fmt(sigma_Pa / 1e6, 4) +
            ' MPa)'
        });
      } else if (target === 'stiffness') {
        sigma_Pa = requireFinite(params.sigma_Pa, 'Tensão normal (σ)');
        eps = requireFinite(params.strain_adim, 'Deformação específica (ε)');
        if (eps === 0) {
          throw new Error('A deformação específica (ε) deve ser diferente de zero.');
        }
        if (sigma_Pa * eps <= 0) {
          throw new Error('Inconsistência física: tensão (σ) e deformação (ε) devem ter o mesmo sinal para K > 0.');
        }
        K_Pa = sigma_Pa / eps;
        steps.push({
          title: '1. Constante Elástica Equivalente (K = σ / ε)',
          detail:
            'K = ' +
            fmt(sigma_Pa, 2) +
            ' Pa / ' +
            fmt(eps, 6) +
            ' = ' +
            fmt(K_Pa, 2) +
            ' Pa (' +
            fmt(K_Pa / 1e9, 4) +
            ' GPa)'
        });
      } else {
        throw new Error('Alvo inválido para a Lei de Hooke.');
      }

      var withinElastic = true;
      if (hasPropLimit && Math.abs(sigma_Pa) > params.sigmaProp_Pa * (1 + 1e-12)) {
        withinElastic = false;
        warnings.push(
          'Atenção: |σ| (' +
            fmt(Math.abs(sigma_Pa) / 1e6, 2) +
            ' MPa) supera o limite de proporcionalidade/escoamento informado (' +
            fmt(params.sigmaProp_Pa / 1e6, 2) +
            ' MPa). A Lei de Hooke perde validade no regime plástico.'
        );
      }

      return {
        submode: submode,
        target: target,
        sigma_Pa: sigma_Pa,
        K_Pa: K_Pa,
        strain_adim: eps,
        strain_percent: eps * 100,
        withinElastic: withinElastic,
        sigmaProp_Pa: hasPropLimit ? params.sigmaProp_Pa : null,
        steps: steps,
        warnings: warnings
      };
    }

    if (submode === 'axialBar') {
      var E_Pa = requirePositive(params.E_Pa, 'Módulo de Elasticidade (E)');
      var L0_m = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
      var sec = computeSectionArea(params.section, params.piMode || 'exact');
      var k_axial = (E_Pa * sec.area_m2) / L0_m; // N/m
      var barTarget = params.barTarget || 'deltaL';
      var F_N, deltaL_m;

      steps.push({
        title: '1. Rigidez Axial da Barra (k_axial = E · A₀ / L₀)',
        detail:
          sec.substitution +
          ' | k_axial = (' +
          fmt(E_Pa / 1e9, 3) +
          '×10⁹ Pa · ' +
          fmt(sec.area_m2, 6) +
          ' m²) / ' +
          fmt(L0_m, 4) +
          ' m = ' +
          fmt(k_axial, 2) +
          ' N/m (' +
          fmt(k_axial / 1e6, 4) +
          ' kN/mm)'
      });

      if (barTarget === 'deltaL') {
        F_N = requireFinite(params.force_N, 'Força axial (F)');
        deltaL_m = F_N / k_axial;
        if (L0_m + deltaL_m <= 0) {
          throw new Error('Carga compressiva excessiva resultaria em colapso geométrico (ΔL ≤ -L₀).');
        }
        steps.push({
          title: '2. Deslocamento Axial (ΔL = F · L₀ / (E · A₀))',
          detail:
            'ΔL = ' +
            fmt(F_N, 2) +
            ' N / ' +
            fmt(k_axial, 2) +
            ' N/m = ' +
            fmt(deltaL_m, 6) +
            ' m (' +
            fmt(deltaL_m * 1e3, 4) +
            ' mm)'
        });
      } else if (barTarget === 'force') {
        deltaL_m = requireFinite(params.deltaL_m, 'Alongamento/Encurtamento (ΔL)');
        if (L0_m + deltaL_m <= 0) {
          throw new Error('Restrição física violada: ΔL ≤ -L₀.');
        }
        F_N = k_axial * deltaL_m;
        steps.push({
          title: '2. Força Axial Correspondente (F = k_axial · ΔL)',
          detail:
            'F = ' +
            fmt(k_axial, 2) +
            ' N/m · ' +
            fmt(deltaL_m, 6) +
            ' m = ' +
            fmt(F_N, 2) +
            ' N (' +
            fmt(F_N / 1e3, 4) +
            ' kN)'
        });
      } else {
        throw new Error('Alvo inválido para barra axial.');
      }

      var sigmaBar = F_N / sec.area_m2;
      var epsBar = deltaL_m / L0_m;
      var withinElasticBar = true;
      if (hasPropLimit && Math.abs(sigmaBar) > params.sigmaProp_Pa * (1 + 1e-12)) {
        withinElasticBar = false;
        warnings.push(
          'A tensão resultante (' +
            fmt(Math.abs(sigmaBar) / 1e6, 2) +
            ' MPa) excede o limite elástico informado (' +
            fmt(params.sigmaProp_Pa / 1e6, 2) +
            ' MPa).'
        );
      }

      return {
        submode: submode,
        target: barTarget,
        E_Pa: E_Pa,
        K_Pa: E_Pa,
        area_m2: sec.area_m2,
        L0_m: L0_m,
        k_axial_Nm: k_axial,
        force_N: F_N,
        deltaL_m: deltaL_m,
        sigma_Pa: sigmaBar,
        strain_adim: epsBar,
        strain_percent: epsBar * 100,
        withinElastic: withinElasticBar,
        sigmaProp_Pa: hasPropLimit ? params.sigmaProp_Pa : null,
        steps: steps,
        warnings: warnings
      };
    }

    throw new Error('Submodo inválido para Lei de Hooke.');
  }

  /**
   * Tema 4: Módulo de Elasticidade / Módulo de Young (E).
   */
  function solveYoungModulus(params) {
    var mode = params.mode || 'singlePoint';
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];
    var E_Pa, sigmaPlot_Pa, epsPlot, point1 = null, point2 = null;

    if (mode === 'singlePoint') {
      var sigma_Pa = requirePositive(params.sigma_Pa, 'Tensão no regime elástico (σ)');
      var eps = requirePositive(params.strain_adim, 'Deformação específica (ε)');
      E_Pa = sigma_Pa / eps;
      sigmaPlot_Pa = sigma_Pa;
      epsPlot = eps;
      point2 = { sigma_Pa: sigma_Pa, strain_adim: eps };

      steps.push({
        title: '1. Conversão dos Dados de Ensaio para o SI',
        detail:
          'σ = ' +
          fmt(sigma_Pa, 2) +
          ' Pa (' +
          fmt(sigma_Pa / 1e6, 4) +
          ' MPa) | ε = ' +
          fmt(eps, 6) +
          ' (' +
          fmt(eps * 100, 4) +
          '%)'
      });
      steps.push({
        title: '2. Módulo de Elasticidade (E = σ / ε)',
        detail:
          'E = ' +
          fmt(sigma_Pa, 2) +
          ' Pa / ' +
          fmt(eps, 6) +
          ' = ' +
          fmt(E_Pa, 2) +
          ' Pa = ' +
          fmt(E_Pa / 1e6, 2) +
          ' MPa = ' +
          fmt(E_Pa / 1e9, 4) +
          ' GPa'
      });
    } else if (mode === 'twoPoints') {
      var s1 = requireFinite(params.sigma1_Pa, 'Tensão no Ponto 1 (σ₁)');
      var e1 = requireFinite(params.eps1_adim, 'Deformação no Ponto 1 (ε₁)');
      var s2 = requireFinite(params.sigma2_Pa, 'Tensão no Ponto 2 (σ₂)');
      var e2 = requireFinite(params.eps2_adim, 'Deformação no Ponto 2 (ε₂)');

      var dSigma = s2 - s1;
      var dEps = e2 - e1;
      if (dEps === 0) {
        throw new Error('Os pontos devem ter deformações diferentes (ε₂ ≠ ε₁).');
      }
      if (dSigma <= 0 || dEps <= 0) {
        throw new Error('Para o trecho linear de ensaio de tração, exige-se σ₂ > σ₁ e ε₂ > ε₁ (E > 0).');
      }

      E_Pa = dSigma / dEps;
      sigmaPlot_Pa = s2;
      epsPlot = e2;
      point1 = { sigma_Pa: s1, strain_adim: e1 };
      point2 = { sigma_Pa: s2, strain_adim: e2 };

      steps.push({
        title: '1. Variações no Trecho Linear',
        detail:
          'Δσ = σ₂ - σ₁ = ' +
          fmt(dSigma / 1e6, 4) +
          ' MPa (' +
          fmt(dSigma, 2) +
          ' Pa) | Δε = ε₂ - ε₁ = ' +
          fmt(dEps, 6)
      });
      steps.push({
        title: '2. Inclinação da Reta Elástica (E = Δσ / Δε)',
        detail:
          'E = ' +
          fmt(dSigma, 2) +
          ' / ' +
          fmt(dEps, 6) +
          ' = ' +
          fmt(E_Pa / 1e6, 2) +
          ' MPa = ' +
          fmt(E_Pa / 1e9, 4) +
          ' GPa'
      });
    } else if (mode === 'tensileTest') {
      var F_N = requirePositive(params.force_N, 'Força de ensaio (F)');
      var L0_m = requirePositive(params.L0_m, 'Comprimento útil inicial (L₀)');
      var deltaL_m = requirePositive(params.deltaL_m, 'Alongamento elástico (ΔL)');
      var sec = computeSectionArea(params.section, params.piMode || 'exact');

      var sigmaT = F_N / sec.area_m2;
      var epsT = deltaL_m / L0_m;
      E_Pa = sigmaT / epsT;
      sigmaPlot_Pa = sigmaT;
      epsPlot = epsT;
      point2 = { sigma_Pa: sigmaT, strain_adim: epsT };

      steps.push({
        title: '1. Área e Tensão Normal no Ensaio',
        detail: sec.substitution + ' | σ = F / A₀ = ' + fmt(sigmaT / 1e6, 4) + ' MPa'
      });
      steps.push({
        title: '2. Deformação Específica no Ensaio',
        detail: 'ε = ΔL / L₀ = ' + fmt(deltaL_m, 6) + ' / ' + fmt(L0_m, 6) + ' = ' + fmt(epsT, 6)
      });
      steps.push({
        title: '3. Módulo de Young (E = F · L₀ / (A₀ · ΔL))',
        detail: 'E = σ / ε = ' + fmt(E_Pa / 1e6, 2) + ' MPa = ' + fmt(E_Pa / 1e9, 4) + ' GPa'
      });
    } else {
      throw new Error('Modo de cálculo inválido para Módulo de Elasticidade.');
    }

    var isotropicConstants = null;
    if (typeof params.nu === 'number' && Number.isFinite(params.nu)) {
      if (params.nu <= -1 || params.nu > 0.5) {
        warnings.push('Coeficiente de Poisson fora da faixa isotrópica (-1 < ν ≤ 0,5); módulos G e K_vol não calculados.');
      } else {
        var G_Pa = E_Pa / (2 * (1 + params.nu));
        var K_vol_Pa = params.nu < 0.5 ? E_Pa / (3 * (1 - 2 * params.nu)) : Infinity;
        isotropicConstants = {
          nu: params.nu,
          G_Pa: G_Pa,
          K_vol_Pa: K_vol_Pa
        };
      }
    }

    return {
      mode: mode,
      E_Pa: E_Pa,
      E_MPa: E_Pa / 1e6,
      E_GPa: E_Pa / 1e9,
      sigmaPlot_Pa: sigmaPlot_Pa,
      epsPlot: epsPlot,
      point1: point1,
      point2: point2,
      materialClass: MatLab.materials.classifyModulus(E_Pa),
      isotropicConstants: isotropicConstants,
      steps: steps,
      warnings: warnings
    };
  }

  /**
   * Tema 5: Coeficiente de Poisson (ν = -ε_transv / ε_long).
   */
  function solvePoisson(params) {
    var mode = params.mode || 'dimensions';
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];

    if (mode === 'dimensions') {
      var loadType = params.loadType === 'compression' ? 'compression' : 'tension';
      var sign = loadType === 'compression' ? -1 : 1;
      var L0_m = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
      var E_Pa = requirePositive(params.E_Pa, 'Módulo de Elasticidade (E)');
      var nu = requireFinite(params.nu, 'Coeficiente de Poisson (ν)');

      if (nu <= -1 || nu > 0.5) {
        throw new Error(
          'Para material elástico isotrópico linear, o Coeficiente de Poisson deve estar no intervalo -1 < ν ≤ 0,5.'
        );
      }
      if (nu < 0) {
        warnings.push('ν < 0 caracteriza material auxético (expande transversalmente quando tracionado).');
      } else if (nu === 0.5) {
        warnings.push('ν = 0,5 caracteriza material idealmente incompressível (variação volumétrica ΔV = 0).');
      }

      var sectionType = (params.section && params.section.type) || 'circular';
      var areaInfo = computeSectionArea(params.section, params.piMode || 'exact');
      var sigma_Pa, F_N;

      if (params.loadSource === 'force') {
        var F_mag = requirePositive(Math.abs(params.force_N), 'Força axial (F)');
        F_N = sign * F_mag;
        sigma_Pa = F_N / areaInfo.area_m2;
        steps.push({
          title: '1. Tensão Normal a partir da Força Axial',
          detail:
            areaInfo.substitution +
            ' | σ = F / A₀ = ' +
            fmt(F_N, 2) +
            ' / ' +
            fmt(areaInfo.area_m2, 6) +
            ' = ' +
            fmt(sigma_Pa / 1e6, 4) +
            ' MPa'
        });
      } else {
        var sigma_mag = requirePositive(Math.abs(params.sigma_Pa), 'Tensão axial (σ)');
        sigma_Pa = sign * sigma_mag;
        F_N = sigma_Pa * areaInfo.area_m2;
        steps.push({
          title: '1. Padronização da Tensão e Módulo no SI',
          detail:
            'σ = ' +
            fmt(sigma_Pa, 2) +
            ' Pa (' +
            fmt(sigma_Pa / 1e6, 4) +
            ' MPa) | E = ' +
            fmt(E_Pa, 2) +
            ' Pa (' +
            fmt(E_Pa / 1e9, 4) +
            ' GPa)'
        });
      }

      var epsLong = sigma_Pa / E_Pa;
      if (epsLong <= -1) {
        throw new Error('Tensão de compressão excessiva para o modelo linear (ε_long ≤ -1).');
      }
      var deltaL_m = epsLong * L0_m;
      var Lf_m = L0_m + deltaL_m;
      var epsTransv = -nu * epsLong;
      var deltaVolRatio = epsLong * (1 - 2 * nu);

      steps.push({
        title: '2. Deformação e Variação Longitudinal (ε_long e ΔL)',
        detail:
          'ε_long = σ / E = ' +
          fmt(epsLong, 6) +
          ' | ΔL = ε_long · L₀ = ' +
          fmt(deltaL_m, 6) +
          ' m (' +
          fmt(deltaL_m * 1e3, 4) +
          ' mm)'
      });

      var transversal = { type: sectionType };
      if (sectionType === 'circular') {
        var D0_m = areaInfo.primaryDim_m;
        var deltaD_m = epsTransv * D0_m;
        transversal.D0_m = D0_m;
        transversal.deltaD_m = deltaD_m;
        transversal.Df_m = D0_m + deltaD_m;
        steps.push({
          title: '3. Deformação e Variação Transversal (ε_transv e ΔD)',
          detail:
            'ε_transv = -ν · ε_long = -' +
            fmt(nu, 3) +
            ' · ' +
            fmt(epsLong, 6) +
            ' = ' +
            fmt(epsTransv, 6) +
            ' | ΔD = ε_transv · D₀ = ' +
            fmt(deltaD_m * 1e3, 5) +
            ' mm (Df = ' +
            fmt(transversal.Df_m * 1e3, 5) +
            ' mm)'
        });
      } else if (sectionType === 'rectangular') {
        var b0_m = areaInfo.width_m;
        var h0_m = areaInfo.height_m;
        var deltaB_m = epsTransv * b0_m;
        var deltaH_m = epsTransv * h0_m;
        transversal.b0_m = b0_m;
        transversal.h0_m = h0_m;
        transversal.deltaB_m = deltaB_m;
        transversal.deltaH_m = deltaH_m;
        transversal.bf_m = b0_m + deltaB_m;
        transversal.hf_m = h0_m + deltaH_m;
        steps.push({
          title: '3. Deformação e Variações Transversais (Δb e Δh)',
          detail:
            'ε_transv = ' +
            fmt(epsTransv, 6) +
            ' | Δb = ' +
            fmt(deltaB_m * 1e3, 5) +
            ' mm | Δh = ' +
            fmt(deltaH_m * 1e3, 5) +
            ' mm'
        });
      } else {
        throw new Error('Para variação transversal no módulo Poisson, utilize seção circular maciça ou retangular.');
      }

      return {
        mode: mode,
        loadType: loadType,
        L0_m: L0_m,
        Lf_m: Lf_m,
        deltaL_m: deltaL_m,
        E_Pa: E_Pa,
        nu: nu,
        sigma_Pa: sigma_Pa,
        force_N: F_N,
        area_m2: areaInfo.area_m2,
        epsLong: epsLong,
        epsTransv: epsTransv,
        transversal: transversal,
        deltaVolRatio: deltaVolRatio,
        G_Pa: E_Pa / (2 * (1 + nu)),
        K_vol_Pa: nu < 0.5 ? E_Pa / (3 * (1 - 2 * nu)) : Infinity,
        steps: steps,
        warnings: warnings
      };
    }

    if (mode === 'coefficient') {
      var epsL, epsT;
      if (params.measureSource === 'strains') {
        epsL = requireFinite(params.epsLong, 'Deformação longitudinal (ε_long)');
        epsT = requireFinite(params.epsTransv, 'Deformação transversal (ε_transv)');
      } else {
        var L0 = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
        var dL = requireFinite(params.deltaL_m, 'Variação longitudinal (ΔL)');
        var D0 = requirePositive(params.D0_m, 'Dimensão transversal inicial (D₀)');
        var dD = requireFinite(params.deltaD_m, 'Variação transversal (ΔD)');
        if (L0 + dL <= 0 || D0 + dD <= 0) {
          throw new Error('As variações dimensionais não podem resultar em dimensões finais ≤ 0.');
        }
        epsL = dL / L0;
        epsT = dD / D0;
        steps.push({
          title: '1. Deformações Específicas Medidas',
          detail: 'ε_long = ΔL / L₀ = ' + fmt(epsL, 6) + ' | ε_transv = ΔD / D₀ = ' + fmt(epsT, 6)
        });
      }

      if (epsL === 0) {
        throw new Error('A deformação longitudinal (ε_long) deve ser diferente de zero.');
      }

      var nuCalc = -epsT / epsL;
      steps.push({
        title: (steps.length + 1) + '. Coeficiente de Poisson (ν = -ε_transv / ε_long)',
        detail: 'ν = -(' + fmt(epsT, 6) + ') / (' + fmt(epsL, 6) + ') = ' + fmt(nuCalc, 4)
      });

      if (nuCalc <= -1 || nuCalc > 0.5) {
        warnings.push(
          'Atenção: o valor calculado ν = ' +
            fmt(nuCalc, 4) +
            ' está fora da faixa teórica para sólidos isotrópicos lineares (-1 < ν ≤ 0,5). Verifique os sinais de ΔL/ΔD ou considere comportamento anisotrópico.'
        );
      } else if (nuCalc < 0) {
        warnings.push('Valor negativo (-1 < ν < 0) indica comportamento auxético.');
      }

      return {
        mode: mode,
        epsLong: epsL,
        epsTransv: epsT,
        nu: nuCalc,
        deltaVolRatio: epsL * (1 - 2 * nuCalc),
        steps: steps,
        warnings: warnings
      };
    }

    throw new Error('Modo inválido para Coeficiente de Poisson.');
  }

  /**
   * Módulo 6: Projeto Integrado (Resistência + Rigidez + Poisson + Sugestão de Dimensionamento).
   */
  function solveIntegratedProject(params) {
    var loadType = params.loadType === 'compression' ? 'compression' : 'tension';
    var sign = loadType === 'compression' ? -1 : 1;
    var piMode = params.piMode || 'exact';
    var pi = getPiValue(piMode);
    var fmt = MatLab.units.formatNumber;
    var warnings = [];
    var steps = [];

    var F_mag = requirePositive(Math.abs(params.force_N), 'Força axial solicitante (F)');
    var F_signed = sign * F_mag;
    var L0_m = requirePositive(params.L0_m, 'Comprimento inicial (L₀)');
    var E_Pa = requirePositive(params.E_Pa, 'Módulo de Elasticidade (E)');
    var nu = requireFinite(params.nu, 'Coeficiente de Poisson (ν)');
    if (nu <= -1 || nu > 0.5) {
      throw new Error('Para o modelo isotrópico de projeto, ν deve estar entre -1 (exclusivo) e 0,5.');
    }

    var sigmaYield_Pa = requirePositive(params.sigmaYield_Pa, 'Tensão limite / escoamento (σ_lim)');
    var fsReq = requirePositive(params.safetyFactor, 'Fator de Segurança exigido (FS)');
    if (fsReq < 1) {
      throw new Error('O Fator de Segurança exigido (FS) deve ser ≥ 1,0.');
    }

    var hasMaxDeltaL =
      typeof params.maxDeltaL_m === 'number' && Number.isFinite(params.maxDeltaL_m) && params.maxDeltaL_m > 0;
    var hasMaxDeltaD =
      typeof params.maxDeltaD_m === 'number' && Number.isFinite(params.maxDeltaD_m) && params.maxDeltaD_m > 0;

    var sec = computeSectionArea(params.section, piMode);
    var sigma_Pa = F_signed / sec.area_m2;
    var sigmaAdm_Pa = sigmaYield_Pa / fsReq;
    var fsReal = sigmaYield_Pa / Math.abs(sigma_Pa);
    var resistanceOk = Math.abs(sigma_Pa) <= sigmaAdm_Pa * (1 + 1e-12);
    var elasticOk = Math.abs(sigma_Pa) <= sigmaYield_Pa * (1 + 1e-12);

    var epsLong = sigma_Pa / E_Pa;
    var deltaL_m = epsLong * L0_m;
    var Lf_m = L0_m + deltaL_m;
    var epsTransv = -nu * epsLong;
    var k_axial = (E_Pa * sec.area_m2) / L0_m;

    if (loadType === 'compression') {
      warnings.push(
        'Solicitação compressiva: além dos critérios abaixo, verifique a esbeltez da peça contra flambagem de Euler.'
      );
    }
    if (!elasticOk) {
      warnings.push(
        'REGIME PLÁSTICO ATINGIDO: |σ| supera σ_lim (' +
          fmt(sigmaYield_Pa / 1e6, 2) +
          ' MPa). As deformações elásticas pela Lei de Hooke tornam-se apenas estimativas teóricas.'
      );
    }
    if (Lf_m <= 0) {
      warnings.push('Encurtamento teórico excede o comprimento inicial da peça.');
    }

    var transversal = { type: params.section.type };
    if (params.section.type === 'circular') {
      transversal.D0_m = sec.primaryDim_m;
      transversal.deltaD_m = epsTransv * sec.primaryDim_m;
      transversal.Df_m = sec.primaryDim_m + transversal.deltaD_m;
    } else if (params.section.type === 'hollow') {
      transversal.Dext0_m = sec.outerDiameter_m;
      transversal.Dint0_m = sec.innerDiameter_m;
      transversal.deltaDext_m = epsTransv * sec.outerDiameter_m;
    } else if (params.section.type === 'rectangular') {
      transversal.b0_m = sec.width_m;
      transversal.h0_m = sec.height_m;
      transversal.deltaB_m = epsTransv * sec.width_m;
      transversal.deltaH_m = epsTransv * sec.height_m;
    }

    var axialStiffnessOk = hasMaxDeltaL ? Math.abs(deltaL_m) <= params.maxDeltaL_m * (1 + 1e-12) : null;
    var transvStiffnessOk =
      hasMaxDeltaD && params.section.type === 'circular'
        ? Math.abs(transversal.deltaD_m) <= params.maxDeltaD_m * (1 + 1e-12)
        : null;

    var overallOk =
      resistanceOk &&
      (axialStiffnessOk === null || axialStiffnessOk) &&
      (transvStiffnessOk === null || transvStiffnessOk);

    // Dimensionamento automático de seção mínima governante
    var areaMinRes = F_mag / sigmaAdm_Pa;
    var areaMinRig = hasMaxDeltaL ? (F_mag * L0_m) / (E_Pa * params.maxDeltaL_m) : 0;
    var areaMinGov = Math.max(areaMinRes, areaMinRig);

    var sizing = {
      areaMinRes_m2: areaMinRes,
      areaMinRig_m2: hasMaxDeltaL ? areaMinRig : null,
      areaMinGov_m2: areaMinGov,
      governingCriterion: areaMinRig > areaMinRes ? 'Rigidez Axial (ΔL_máx)' : 'Resistência (σ_adm)'
    };

    if (params.section.type === 'circular') {
      var dMinRes = Math.sqrt((4 * areaMinRes) / pi);
      var dMinRig = hasMaxDeltaL ? Math.sqrt((4 * areaMinRig) / pi) : 0;
      var dMinTransv = hasMaxDeltaD ? (4 * nu * F_mag) / (pi * E_Pa * params.maxDeltaD_m) : 0;
      var dProj = Math.max(dMinRes, dMinRig, dMinTransv);
      sizing.dMinRes_m = dMinRes;
      sizing.dMinRig_m = hasMaxDeltaL ? dMinRig : null;
      sizing.dMinTransv_m = hasMaxDeltaD ? dMinTransv : null;
      sizing.dProject_m = dProj;
      if (dMinTransv >= dMinRes && dMinTransv >= dMinRig && hasMaxDeltaD) {
        sizing.governingCriterion = 'Variação Transversal (|ΔD|_máx)';
      }
    } else if (params.section.type === 'hollow') {
      var DintFix = sec.innerDiameter_m;
      sizing.innerDiameter_m = DintFix;
      sizing.outerDiameterMin_m = Math.sqrt(DintFix * DintFix + (4 * areaMinGov) / pi);
    } else if (params.section.type === 'rectangular') {
      sizing.width_m = sec.width_m;
      sizing.heightMin_m = areaMinGov / sec.width_m;
    }

    steps.push({
      title: '1. Área e Tensão Normal Atuante',
      detail:
        sec.substitution +
        ' | σ = F / A₀ = ' +
        fmt(sigma_Pa / 1e6, 4) +
        ' MPa (σ_adm = ' +
        fmt(sigmaAdm_Pa / 1e6, 4) +
        ' MPa, FS real = ' +
        fmt(fsReal, 2) +
        ')'
    });
    steps.push({
      title: '2. Deformação e Variações Dimensionais (Hooke + Poisson)',
      detail:
        'ε_long = σ / E = ' +
        fmt(epsLong, 6) +
        ' (' +
        fmt(epsLong * 100, 4) +
        '%) | ΔL = ' +
        fmt(deltaL_m * 1e3, 4) +
        ' mm | ε_transv = ' +
        fmt(epsTransv, 6)
    });
    steps.push({
      title: '3. Área Mínima de Projeto',
      detail:
        'A_mín,res = ' +
        fmt(areaMinRes * 1e6, 3) +
        ' mm²' +
        (hasMaxDeltaL ? ' | A_mín,rig = ' + fmt(areaMinRig * 1e6, 3) + ' mm²' : '') +
        ' | Critério governante: ' +
        sizing.governingCriterion
    });

    return {
      loadType: loadType,
      force_N: F_signed,
      L0_m: L0_m,
      Lf_m: Lf_m,
      area_m2: sec.area_m2,
      E_Pa: E_Pa,
      nu: nu,
      sigma_Pa: sigma_Pa,
      sigmaYield_Pa: sigmaYield_Pa,
      sigmaAdm_Pa: sigmaAdm_Pa,
      safetyFactorReq: fsReq,
      safetyFactorReal: fsReal,
      epsLong: epsLong,
      epsTransv: epsTransv,
      deltaL_m: deltaL_m,
      k_axial_Nm: k_axial,
      transversal: transversal,
      deltaVolRatio: epsLong * (1 - 2 * nu),
      checks: {
        resistanceOk: resistanceOk,
        elasticOk: elasticOk,
        axialStiffnessOk: axialStiffnessOk,
        transvStiffnessOk: transvStiffnessOk,
        overallOk: overallOk
      },
      sizing: sizing,
      steps: steps,
      warnings: warnings
    };
  }

  MatLab.mechanics = {
    computeSectionArea: computeSectionArea,
    solveNormalStress: solveNormalStress,
    solveStrain: solveStrain,
    solveHooke: solveHooke,
    solveYoungModulus: solveYoungModulus,
    solvePoisson: solvePoisson,
    solveIntegratedProject: solveIntegratedProject
  };
})(typeof window !== 'undefined' ? window : globalThis);
