(function (global) {
  'use strict';

  var U = global.MatLab.units;
  var MAT = global.MatLab.materials;
  var M = global.MatLab.mechanics;
  var C = global.MatLab.charts;

  var MODULES = [
    {
      id: 'stress',
      sym: 'σ',
      title: 'Tensão Normal',
      subtitle: 'Cálculo de tensão média, força admissível e dimensionamento da seção transversal no SI.',
      formula: 'σ = F / A₀'
    },
    {
      id: 'strain',
      sym: 'ε',
      title: 'Deformação Específica',
      subtitle: 'Deformação longitudinal adimensional, em porcentagem (%) e em microstrain (µε).',
      formula: 'ε = ΔL / L₀'
    },
    {
      id: 'hooke',
      sym: 'K',
      title: 'Lei de Hooke',
      subtitle: 'Relação constitutiva linear (σ = K·ε) e rigidez axial estrutural de barra prismática.',
      formula: 'σ = K·ε  |  ΔL = F·L₀/(E·A₀)'
    },
    {
      id: 'young',
      sym: 'E',
      title: 'Módulo de Elasticidade (Young)',
      subtitle: 'Determinação experimental de E até o limite de proporcionalidade e identificação de materiais.',
      formula: 'E = Δσ / Δε'
    },
    {
      id: 'poisson',
      sym: 'ν',
      title: 'Coeficiente de Poisson',
      subtitle: 'Deformações acopladas longitudinal e transversal no regime elástico isotrópico.',
      formula: 'ν = -ε_transv / ε_long'
    },
    {
      id: 'project',
      sym: 'PRJ',
      title: 'Projeto Integrado',
      subtitle: 'Verificação combinada de resistência, rigidez axial e Poisson com sugestão de dimensionamento.',
      formula: 'σ ≤ σ_adm  &  |ΔL| ≤ ΔL_máx'
    }
  ];

  function createInitialState() {
    return {
      activeTab: 'stress',
      lastSummaryText: '',
      stress: {
        mode: 'stress',
        loadType: 'tension',
        force: '50',
        forceUnit: 'kN',
        sectionType: 'circular',
        diameter: '25',
        diameterUnit: 'mm',
        outerDiameter: '40',
        outerDiameterUnit: 'mm',
        innerDiameter: '24',
        innerDiameterUnit: 'mm',
        width: '20',
        widthUnit: 'mm',
        height: '30',
        heightUnit: 'mm',
        area: '400',
        areaUnit: 'mm2',
        piMode: 'exact',
        sigmaLimit: '250',
        sigmaLimitUnit: 'MPa',
        safetyFactor: '1.5'
      },
      strain: {
        mode: 'strain',
        inputKind: 'deltaL',
        L0: '200',
        L0Unit: 'mm',
        deltaL: '0.5',
        deltaLUnit: 'mm',
        Lf: '200.5',
        LfUnit: 'mm',
        strain: '0.0025',
        strainUnit: 'adim'
      },
      hooke: {
        submode: 'constitutive',
        target: 'strain',
        barTarget: 'deltaL',
        sigma: '160',
        sigmaUnit: 'MPa',
        K: '80',
        KUnit: 'GPa',
        strain: '0.002',
        strainUnit: 'adim',
        sigmaProp: '250',
        sigmaPropUnit: 'MPa',
        E: '200',
        EUnit: 'GPa',
        L0: '1.5',
        L0Unit: 'm',
        force: '45',
        forceUnit: 'kN',
        deltaL: '0.8',
        deltaLUnit: 'mm',
        sectionType: 'circular',
        diameter: '20',
        diameterUnit: 'mm',
        outerDiameter: '35',
        outerDiameterUnit: 'mm',
        innerDiameter: '20',
        innerDiameterUnit: 'mm',
        width: '20',
        widthUnit: 'mm',
        height: '25',
        heightUnit: 'mm',
        area: '314',
        areaUnit: 'mm2'
      },
      young: {
        mode: 'singlePoint',
        sigma: '180',
        sigmaUnit: 'MPa',
        strain: '0.0009',
        strainUnit: 'adim',
        sigma1: '40',
        sigma1Unit: 'MPa',
        eps1: '0.0002',
        eps1Unit: 'adim',
        sigma2: '200',
        sigma2Unit: 'MPa',
        eps2: '0.0010',
        eps2Unit: 'adim',
        force: '22',
        forceUnit: 'kN',
        L0: '200',
        L0Unit: 'mm',
        deltaL: '0.4',
        deltaLUnit: 'mm',
        sectionType: 'rectangular',
        diameter: '12',
        diameterUnit: 'mm',
        outerDiameter: '20',
        outerDiameterUnit: 'mm',
        innerDiameter: '10',
        innerDiameterUnit: 'mm',
        width: '10',
        widthUnit: 'mm',
        height: '10',
        heightUnit: 'mm',
        area: '100',
        areaUnit: 'mm2',
        nu: '0.30'
      },
      poisson: {
        mode: 'dimensions',
        loadType: 'tension',
        loadSource: 'stress',
        sigma: '140',
        sigmaUnit: 'MPa',
        force: '68.7',
        forceUnit: 'kN',
        E: '70',
        EUnit: 'GPa',
        nu: '0.33',
        L0: '400',
        L0Unit: 'mm',
        sectionType: 'circular',
        diameter: '25',
        diameterUnit: 'mm',
        width: '20',
        widthUnit: 'mm',
        height: '20',
        heightUnit: 'mm',
        measureSource: 'dimensions',
        epsLong: '0.002',
        epsLongUnit: 'adim',
        epsTransv: '-0.00066',
        epsTransvUnit: 'adim',
        deltaL: '0.8',
        deltaLUnit: 'mm',
        deltaD: '-0.0165',
        deltaDUnit: 'mm'
      },
      project: {
        materialId: 'steel-a36',
        loadType: 'tension',
        force: '65',
        forceUnit: 'kN',
        L0: '1.8',
        L0Unit: 'm',
        sectionType: 'circular',
        diameter: '24',
        diameterUnit: 'mm',
        outerDiameter: '40',
        outerDiameterUnit: 'mm',
        innerDiameter: '26',
        innerDiameterUnit: 'mm',
        width: '20',
        widthUnit: 'mm',
        height: '25',
        heightUnit: 'mm',
        E: '200',
        EUnit: 'GPa',
        nu: '0.30',
        sigmaYield: '250',
        sigmaYieldUnit: 'MPa',
        safetyFactor: '1.5',
        maxDeltaL: '1.5',
        maxDeltaLUnit: 'mm',
        maxDeltaD: '0.01',
        maxDeltaDUnit: 'mm',
        piMode: 'exact'
      }
    };
  }

  var state = createInitialState();

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseNum(raw) {
    if (raw === undefined || raw === null) return NaN;
    var cleaned = String(raw).trim().replace(',', '.');
    if (cleaned === '') return NaN;
    return Number(cleaned);
  }

  function unitOptionsHtml(group, selectedUnit) {
    var units = U.UNIT_GROUPS[group].units;
    var html = '';
    Object.keys(units).forEach(function (key) {
      var sel = key === selectedUnit ? ' selected' : '';
      html += '<option value="' + esc(key) + '"' + sel + '>' + esc(units[key].label) + '</option>';
    });
    return html;
  }

  function renderNumField(tab, key, label, unitGroup, unitKey, hint, placeholder) {
    var s = state[tab];
    var unitHtml = '';
    if (unitGroup === 'static' && unitKey) {
      unitHtml = '<span class="unit-static">' + esc(unitKey) + '</span>';
    } else if (unitGroup && unitKey) {
      unitHtml =
        '<select class="unit-select" data-tab="' +
        tab +
        '" data-field="' +
        unitKey +
        '" aria-label="Unidade de ' +
        esc(label) +
        '">' +
        unitOptionsHtml(unitGroup, s[unitKey]) +
        '</select>';
    }

    return (
      '<div class="field">' +
      '<label>' +
      '<span>' +
      esc(label) +
      '</span>' +
      (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') +
      '</label>' +
      '<div class="input-group">' +
      '<input type="text" inputmode="decimal" data-tab="' +
      tab +
      '" data-field="' +
      key +
      '" value="' +
      esc(s[key]) +
      '" placeholder="' +
      esc(placeholder || '0') +
      '" />' +
      unitHtml +
      '</div>' +
      '</div>'
    );
  }

  function renderSelectField(tab, key, label, options, hint) {
    var s = state[tab];
    var optsHtml = options
      .map(function (opt) {
        var sel = String(opt.value) === String(s[key]) ? ' selected' : '';
        return '<option value="' + esc(opt.value) + '"' + sel + '>' + esc(opt.label) + '</option>';
      })
      .join('');
    return (
      '<div class="field">' +
      '<label><span>' +
      esc(label) +
      '</span>' +
      (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') +
      '</label>' +
      '<select class="select-full" data-tab="' +
      tab +
      '" data-field="' +
      key +
      '" data-rerender="1">' +
      optsHtml +
      '</select>' +
      '</div>'
    );
  }

  function renderSegmented(tab, key, items) {
    var current = state[tab][key];
    return (
      '<div class="segmented">' +
      items
        .map(function (item) {
          var cls = item.value === current ? 'seg-btn active' : 'seg-btn';
          return (
            '<button type="button" class="' +
            cls +
            '" data-seg-tab="' +
            tab +
            '" data-seg-field="' +
            key +
            '" data-seg-val="' +
            esc(item.value) +
            '">' +
            esc(item.label) +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderSectionGeometryFields(tab, allowDirect, onlyCircularOrRect, sizingMode) {
    var s = state[tab];
    var sectionOptions = [
      { value: 'circular', label: 'Circular Maciça (D)' },
      { value: 'hollow', label: 'Circular Vazada / Tubo (D_ext, D_int)' },
      { value: 'rectangular', label: 'Retangular (b × h)' }
    ];
    if (allowDirect) {
      sectionOptions.push({ value: 'direct', label: 'Área Direta (A₀)' });
    }
    if (onlyCircularOrRect) {
      sectionOptions = [
        { value: 'circular', label: 'Circular Maciça (D₀)' },
        { value: 'rectangular', label: 'Retangular (b₀ × h₀)' }
      ];
    }

    var validSection = sectionOptions.some(function (opt) {
      return opt.value === s.sectionType;
    });
    if (!validSection) {
      s.sectionType = sectionOptions[0].value;
    }

    var html = renderSelectField(tab, 'sectionType', 'Geometria da Seção Transversal', sectionOptions);

    if (s.sectionType === 'circular') {
      if (!sizingMode) {
        html += renderNumField(tab, 'diameter', 'Diâmetro (D₀)', 'length', 'diameterUnit', 'Seção maciça');
      } else {
        html += '<div class="alert alert-info">O aplicativo calculará o diâmetro mínimo D_mín necessário.</div>';
      }
    } else if (s.sectionType === 'hollow') {
      if (!sizingMode) {
        html +=
          '<div class="form-row-2">' +
          renderNumField(tab, 'outerDiameter', 'Diâmetro Externo (D_ext)', 'length', 'outerDiameterUnit') +
          renderNumField(tab, 'innerDiameter', 'Diâmetro Interno (D_int)', 'length', 'innerDiameterUnit') +
          '</div>';
      } else {
        html += renderNumField(
          tab,
          'innerDiameter',
          'Diâmetro Interno Fixado (D_int)',
          'length',
          'innerDiameterUnit',
          'Calcula D_ext,mín'
        );
      }
    } else if (s.sectionType === 'rectangular') {
      if (!sizingMode) {
        html +=
          '<div class="form-row-2">' +
          renderNumField(tab, 'width', 'Largura (b₀)', 'length', 'widthUnit') +
          renderNumField(tab, 'height', 'Altura / Espessura (h₀)', 'length', 'heightUnit') +
          '</div>';
      } else {
        html += renderNumField(tab, 'width', 'Largura Fixada (b₀)', 'length', 'widthUnit', 'Calcula h_mín');
      }
    } else if (s.sectionType === 'direct') {
      if (!sizingMode) {
        html += renderNumField(tab, 'area', 'Área da Seção Transversal (A₀)', 'area', 'areaUnit');
      }
    }

    return html;
  }

  function readSectionFromState(tab) {
    var s = state[tab];
    if (s.sectionType === 'circular') {
      return {
        type: 'circular',
        diameter_m: U.toSI(parseNum(s.diameter), 'length', s.diameterUnit)
      };
    }
    if (s.sectionType === 'hollow') {
      return {
        type: 'hollow',
        outerDiameter_m: U.toSI(parseNum(s.outerDiameter), 'length', s.outerDiameterUnit),
        innerDiameter_m: U.toSI(parseNum(s.innerDiameter), 'length', s.innerDiameterUnit)
      };
    }
    if (s.sectionType === 'rectangular') {
      return {
        type: 'rectangular',
        width_m: U.toSI(parseNum(s.width), 'length', s.widthUnit),
        height_m: U.toSI(parseNum(s.height), 'length', s.heightUnit)
      };
    }
    return {
      type: 'direct',
      area_m2: U.toSI(parseNum(s.area), 'area', s.areaUnit)
    };
  }

  // Presets práticos realistas para cada aba
  var PRESETS = {
    stress: [
      {
        label: 'Tirante metálico (tração)',
        data: {
          mode: 'stress',
          loadType: 'tension',
          force: '55',
          forceUnit: 'kN',
          sectionType: 'circular',
          diameter: '22',
          diameterUnit: 'mm',
          sigmaLimit: '250',
          sigmaLimitUnit: 'MPa',
          safetyFactor: '1.5'
        }
      },
      {
        label: 'Pilar curto (compressão)',
        data: {
          mode: 'stress',
          loadType: 'compression',
          force: '180',
          forceUnit: 'kN',
          sectionType: 'rectangular',
          width: '40',
          widthUnit: 'mm',
          height: '40',
          heightUnit: 'mm',
          sigmaLimit: '250',
          sigmaLimitUnit: 'MPa',
          safetyFactor: '2'
        }
      },
      {
        label: 'Dimensionar diâmetro mínimo',
        data: {
          mode: 'minSection',
          loadType: 'tension',
          force: '95',
          forceUnit: 'kN',
          sectionType: 'circular',
          sigmaLimit: '310',
          sigmaLimitUnit: 'MPa',
          safetyFactor: '2'
        }
      }
    ],
    strain: [
      {
        label: 'Ensaio polímero (L₀ e ΔL)',
        data: {
          mode: 'strain',
          inputKind: 'deltaL',
          L0: '150',
          L0Unit: 'mm',
          deltaL: '0.6',
          deltaLUnit: 'mm'
        }
      },
      {
        label: 'Medição por comprimento final',
        data: {
          mode: 'strain',
          inputKind: 'finalLength',
          L0: '250',
          L0Unit: 'mm',
          Lf: '250.75',
          LfUnit: 'mm'
        }
      },
      {
        label: 'Calcular ΔL a partir de ε (%)',
        data: {
          mode: 'deltaL',
          L0: '1.2',
          L0Unit: 'm',
          strain: '0.15',
          strainUnit: 'percent'
        }
      }
    ],
    hooke: [
      {
        label: 'Componente com rigidez K',
        data: {
          submode: 'constitutive',
          target: 'strain',
          sigma: '140',
          sigmaUnit: 'MPa',
          K: '70',
          KUnit: 'GPa',
          sigmaProp: '240',
          sigmaPropUnit: 'MPa'
        }
      },
      {
        label: 'Haste de aço (rigidez axial)',
        data: {
          submode: 'axialBar',
          barTarget: 'deltaL',
          E: '200',
          EUnit: 'GPa',
          L0: '2.0',
          L0Unit: 'm',
          force: '60',
          forceUnit: 'kN',
          sectionType: 'circular',
          diameter: '24',
          diameterUnit: 'mm',
          sigmaProp: '250',
          sigmaPropUnit: 'MPa'
        }
      }
    ],
    young: [
      {
        label: 'Liga metálica (1 ponto)',
        data: {
          mode: 'singlePoint',
          sigma: '180',
          sigmaUnit: 'MPa',
          strain: '0.0009',
          strainUnit: 'adim',
          nu: '0.30'
        }
      },
      {
        label: 'Ensaio com pré-carga (2 pontos)',
        data: {
          mode: 'twoPoints',
          sigma1: '25',
          sigma1Unit: 'MPa',
          eps1: '0.00036',
          eps1Unit: 'adim',
          sigma2: '165',
          sigma2Unit: 'MPa',
          eps2: '0.00236',
          eps2Unit: 'adim',
          nu: '0.33'
        }
      },
      {
        label: 'Dados brutos da máquina',
        data: {
          mode: 'tensileTest',
          force: '22',
          forceUnit: 'kN',
          L0: '200',
          L0Unit: 'mm',
          deltaL: '0.4',
          deltaLUnit: 'mm',
          sectionType: 'rectangular',
          width: '10',
          widthUnit: 'mm',
          height: '10',
          heightUnit: 'mm',
          nu: '0.34'
        }
      }
    ],
    poisson: [
      {
        label: 'Barra de Alumínio (tração)',
        data: {
          mode: 'dimensions',
          loadType: 'tension',
          loadSource: 'stress',
          sigma: '140',
          sigmaUnit: 'MPa',
          E: '70',
          EUnit: 'GPa',
          nu: '0.33',
          L0: '400',
          L0Unit: 'mm',
          sectionType: 'circular',
          diameter: '25',
          diameterUnit: 'mm'
        }
      },
      {
        label: 'Bloco sob compressão (força)',
        data: {
          mode: 'dimensions',
          loadType: 'compression',
          loadSource: 'force',
          force: '90',
          forceUnit: 'kN',
          E: '110',
          EUnit: 'GPa',
          nu: '0.34',
          L0: '120',
          L0Unit: 'mm',
          sectionType: 'rectangular',
          width: '25',
          widthUnit: 'mm',
          height: '25',
          heightUnit: 'mm'
        }
      },
      {
        label: 'Determinar ν experimental',
        data: {
          mode: 'coefficient',
          measureSource: 'dimensions',
          L0: '250',
          L0Unit: 'mm',
          deltaL: '0.5',
          deltaLUnit: 'mm',
          diameter: '20',
          diameterUnit: 'mm',
          deltaD: '-0.012',
          deltaDUnit: 'mm'
        }
      }
    ],
    project: [
      {
        label: 'Tirante Aço A36 (Aprovado)',
        data: {
          materialId: 'steel-a36',
          loadType: 'tension',
          force: '55',
          forceUnit: 'kN',
          L0: '1.6',
          L0Unit: 'm',
          sectionType: 'circular',
          diameter: '24',
          diameterUnit: 'mm',
          E: '200',
          EUnit: 'GPa',
          nu: '0.30',
          sigmaYield: '250',
          sigmaYieldUnit: 'MPa',
          safetyFactor: '1.5',
          maxDeltaL: '1.5',
          maxDeltaLUnit: 'mm',
          maxDeltaD: '0.01',
          maxDeltaDUnit: 'mm'
        }
      },
      {
        label: 'Haste Alumínio (Requer ajuste)',
        data: {
          materialId: 'aluminum-6061',
          loadType: 'tension',
          force: '48',
          forceUnit: 'kN',
          L0: '1.5',
          L0Unit: 'm',
          sectionType: 'circular',
          diameter: '20',
          diameterUnit: 'mm',
          E: '68.9',
          EUnit: 'GPa',
          nu: '0.33',
          sigmaYield: '276',
          sigmaYieldUnit: 'MPa',
          safetyFactor: '1.8',
          maxDeltaL: '1.8',
          maxDeltaLUnit: 'mm',
          maxDeltaD: '0.02',
          maxDeltaDUnit: 'mm'
        }
      }
    ]
  };

  function renderPresetsRow(tab) {
    var list = PRESETS[tab] || [];
    if (!list.length) return '';
    return (
      '<div class="presets-row">' +
      '<span class="field-hint" style="align-self:center;margin-right:4px;">Exemplos práticos:</span>' +
      list
        .map(function (p, idx) {
          return (
            '<button type="button" class="preset-btn" data-preset-tab="' +
            tab +
            '" data-preset-idx="' +
            idx +
            '">' +
            esc(p.label) +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderFormForTab(tab) {
    var html = renderPresetsRow(tab);
    var s = state[tab];

    if (tab === 'stress') {
      html += renderSegmented('stress', 'mode', [
        { value: 'stress', label: 'Calcular Tensão (σ)' },
        { value: 'maxForce', label: 'Carga Admissível (F_adm)' },
        { value: 'minSection', label: 'Dimensionar Seção' }
      ]);
      html += '<div class="form-grid">';
      html += renderSegmented('stress', 'loadType', [
        { value: 'tension', label: 'Tração (+)' },
        { value: 'compression', label: 'Compressão (-)' }
      ]);

      if (s.mode !== 'maxForce') {
        html += renderNumField('stress', 'force', 'Força Axial (F)', 'force', 'forceUnit');
      }

      html += renderSectionGeometryFields('stress', s.mode !== 'minSection', false, s.mode === 'minSection');

      html += '<div class="divider-label">Critério de Resistência ' + (s.mode === 'stress' ? '(Opcional)' : '(Obrigatório)') + '</div>';
      html +=
        '<div class="form-row-2">' +
        renderNumField('stress', 'sigmaLimit', 'Tensão Limite (σ_lim)', 'stress', 'sigmaLimitUnit', 'Escoamento/Ruptura') +
        renderNumField('stress', 'safetyFactor', 'Fator de Segurança (FS)', 'static', '≥ 1,0') +
        '</div>';

      html += renderSelectField('stress', 'piMode', 'Constante π nos cálculos circulares', [
        { value: 'exact', label: 'π exato (3,14159265...)' },
        { value: '3.14', label: 'π aproximado (3,14)' }
      ]);
      html += '</div>';
      return html;
    }

    if (tab === 'strain') {
      html += renderSegmented('strain', 'mode', [
        { value: 'strain', label: 'Calcular Deformação (ε)' },
        { value: 'deltaL', label: 'Calcular Variação (ΔL e Lf)' },
        { value: 'initialLength', label: 'Calcular L₀' }
      ]);
      html += '<div class="form-grid">';
      if (s.mode === 'strain') {
        html += renderSegmented('strain', 'inputKind', [
          { value: 'deltaL', label: 'Informar ΔL diretamente' },
          { value: 'finalLength', label: 'Informar Comprimento Final (Lf)' }
        ]);
        html += renderNumField('strain', 'L0', 'Comprimento Inicial (L₀)', 'length', 'L0Unit');
        if (s.inputKind === 'deltaL') {
          html += renderNumField('strain', 'deltaL', 'Variação de Comprimento (ΔL)', 'length', 'deltaLUnit', 'Negativo = encurtamento');
        } else {
          html += renderNumField('strain', 'Lf', 'Comprimento Final (Lf)', 'length', 'LfUnit');
        }
      } else if (s.mode === 'deltaL') {
        html += renderNumField('strain', 'L0', 'Comprimento Inicial (L₀)', 'length', 'L0Unit');
        html += renderNumField('strain', 'strain', 'Deformação Específica (ε)', 'strain', 'strainUnit');
      } else {
        html += renderNumField('strain', 'deltaL', 'Variação de Comprimento (ΔL)', 'length', 'deltaLUnit');
        html += renderNumField('strain', 'strain', 'Deformação Específica (ε)', 'strain', 'strainUnit');
      }
      html += '</div>';
      return html;
    }

    if (tab === 'hooke') {
      html += renderSegmented('hooke', 'submode', [
        { value: 'constitutive', label: 'Constitutiva (σ = K · ε)' },
        { value: 'axialBar', label: 'Rigidez Axial (F = k · ΔL)' }
      ]);
      html += '<div class="form-grid">';
      if (s.submode === 'constitutive') {
        html += renderSegmented('hooke', 'target', [
          { value: 'strain', label: 'Calcular ε' },
          { value: 'stress', label: 'Calcular σ' },
          { value: 'stiffness', label: 'Calcular K' }
        ]);
        if (s.target !== 'stress') {
          html += renderNumField('hooke', 'sigma', 'Tensão Normal (σ)', 'stress', 'sigmaUnit');
        }
        if (s.target !== 'stiffness') {
          html += renderNumField('hooke', 'K', 'Rigidez Específica / Constante Elástica (K)', 'stress', 'KUnit');
        }
        if (s.target !== 'strain') {
          html += renderNumField('hooke', 'strain', 'Deformação Específica (ε)', 'strain', 'strainUnit');
        }
      } else {
        html += renderSegmented('hooke', 'barTarget', [
          { value: 'deltaL', label: 'Calcular ΔL (dada Força F)' },
          { value: 'force', label: 'Calcular Força F (dado ΔL)' }
        ]);
        html +=
          '<div class="form-row-2">' +
          renderNumField('hooke', 'E', 'Módulo de Elasticidade (E)', 'stress', 'EUnit') +
          renderNumField('hooke', 'L0', 'Comprimento da Barra (L₀)', 'length', 'L0Unit') +
          '</div>';
        html += renderSectionGeometryFields('hooke', true, false, false);
        if (s.barTarget === 'deltaL') {
          html += renderNumField('hooke', 'force', 'Força Axial (F)', 'force', 'forceUnit');
        } else {
          html += renderNumField('hooke', 'deltaL', 'Alongamento / Encurtamento (ΔL)', 'length', 'deltaLUnit');
        }
      }
      html += '<div class="divider-label">Critério de Linearidade (Opcional)</div>';
      html += renderNumField('hooke', 'sigmaProp', 'Limite de Proporcionalidade / Escoamento (σ_p)', 'stress', 'sigmaPropUnit');
      html += '</div>';
      return html;
    }

    if (tab === 'young') {
      html += renderSegmented('young', 'mode', [
        { value: 'singlePoint', label: '1 Ponto (σ, ε)' },
        { value: 'twoPoints', label: '2 Pontos (Δσ / Δε)' },
        { value: 'tensileTest', label: 'Ensaio Bruto (F, ΔL)' }
      ]);
      html += '<div class="form-grid">';
      if (s.mode === 'singlePoint') {
        html += renderNumField('young', 'sigma', 'Tensão no Regime Elástico (σ)', 'stress', 'sigmaUnit');
        html += renderNumField('young', 'strain', 'Deformação Específica (ε)', 'strain', 'strainUnit');
      } else if (s.mode === 'twoPoints') {
        html += '<div class="divider-label">Ponto 1 (Início do trecho linear)</div>';
        html +=
          '<div class="form-row-2">' +
          renderNumField('young', 'sigma1', 'Tensão 1 (σ₁)', 'stress', 'sigma1Unit') +
          renderNumField('young', 'eps1', 'Deformação 1 (ε₁)', 'strain', 'eps1Unit') +
          '</div>';
        html += '<div class="divider-label">Ponto 2 (Até limite de proporcionalidade)</div>';
        html +=
          '<div class="form-row-2">' +
          renderNumField('young', 'sigma2', 'Tensão 2 (σ₂)', 'stress', 'sigma2Unit') +
          renderNumField('young', 'eps2', 'Deformação 2 (ε₂)', 'strain', 'eps2Unit') +
          '</div>';
      } else {
        html +=
          '<div class="form-row-2">' +
          renderNumField('young', 'force', 'Carga de Tração (F)', 'force', 'forceUnit') +
          renderNumField('young', 'L0', 'Comprimento Útil (L₀)', 'length', 'L0Unit') +
          '</div>';
        html += renderNumField('young', 'deltaL', 'Alongamento Medido (ΔL)', 'length', 'deltaLUnit');
        html += renderSectionGeometryFields('young', true, false, false);
      }

      html += '<div class="divider-label">Constantes Elásticas Complementares (Opcional)</div>';
      html += renderNumField('young', 'nu', 'Coeficiente de Poisson (ν)', 'static', 'adim.', '-1 < ν ≤ 0,5', '0.30');
      html += '</div>';
      return html;
    }

    if (tab === 'poisson') {
      html += renderSegmented('poisson', 'mode', [
        { value: 'dimensions', label: 'Calcular ΔL e ΔD (ou Δb, Δh)' },
        { value: 'coefficient', label: 'Determinar Poisson (ν)' }
      ]);
      html += '<div class="form-grid">';
      if (s.mode === 'dimensions') {
        html += renderSegmented('poisson', 'loadType', [
          { value: 'tension', label: 'Tração (+)' },
          { value: 'compression', label: 'Compressão (-)' }
        ]);
        html += renderSegmented('poisson', 'loadSource', [
          { value: 'stress', label: 'Entrar com Tensão (σ)' },
          { value: 'force', label: 'Entrar com Força (F)' }
        ]);
        if (s.loadSource === 'stress') {
          html += renderNumField('poisson', 'sigma', 'Tensão Axial (σ)', 'stress', 'sigmaUnit');
        } else {
          html += renderNumField('poisson', 'force', 'Força Axial (F)', 'force', 'forceUnit');
        }
        html +=
          '<div class="form-row-2">' +
          renderNumField('poisson', 'E', 'Módulo de Elasticidade (E)', 'stress', 'EUnit') +
          renderNumField('poisson', 'nu', 'Coeficiente de Poisson (ν)', 'static', 'adim.', '-1 < ν ≤ 0,5') +
          '</div>';
        html += renderNumField('poisson', 'L0', 'Comprimento Inicial (L₀)', 'length', 'L0Unit');
        html += renderSectionGeometryFields('poisson', false, true, false);
      } else {
        html += renderSegmented('poisson', 'measureSource', [
          { value: 'dimensions', label: 'Por Variações (ΔL e ΔD)' },
          { value: 'strains', label: 'Por Deformações (ε_long e ε_transv)' }
        ]);
        if (s.measureSource === 'dimensions') {
          html +=
            '<div class="form-row-2">' +
            renderNumField('poisson', 'L0', 'Comprimento Inicial (L₀)', 'length', 'L0Unit') +
            renderNumField('poisson', 'deltaL', 'Variação Longitudinal (ΔL)', 'length', 'deltaLUnit') +
            '</div>';
          html +=
            '<div class="form-row-2">' +
            renderNumField('poisson', 'diameter', 'Dimensão Transversal (D₀)', 'length', 'diameterUnit') +
            renderNumField('poisson', 'deltaD', 'Variação Transversal (ΔD)', 'length', 'deltaDUnit', 'Sinal contrário na tração') +
            '</div>';
        } else {
          html +=
            '<div class="form-row-2">' +
            renderNumField('poisson', 'epsLong', 'ε_longitudinal', 'strain', 'epsLongUnit') +
            renderNumField('poisson', 'epsTransv', 'ε_transversal', 'strain', 'epsTransvUnit') +
            '</div>';
        }
      }
      html += '</div>';
      return html;
    }

    // tab === 'project'
    var matOptions = MAT.MATERIALS_DB.map(function (m) {
      return { value: m.id, label: m.name + ' (E=' + m.E_GPa + ' GPa, σ_esc=' + m.sigmaYield_MPa + ' MPa)' };
    });
    matOptions.push({ value: 'custom', label: 'Personalizado / Caracterizado em Ensaio' });

    html += '<div class="form-grid">';
    html += renderSelectField('project', 'materialId', 'Material de Referência', matOptions);
    html +=
      '<div class="form-row-2">' +
      renderNumField('project', 'E', 'Módulo de Young (E)', 'stress', 'EUnit') +
      renderNumField('project', 'nu', 'Poisson (ν)', 'static', 'adim.') +
      '</div>';
    html +=
      '<div class="form-row-2">' +
      renderNumField('project', 'sigmaYield', 'Limite de Escoamento (σ_lim)', 'stress', 'sigmaYieldUnit') +
      renderNumField('project', 'safetyFactor', 'Fator de Segurança (FS)', 'static', '≥ 1,0') +
      '</div>';

    html += '<div class="divider-label">Solicitação e Geometria da Peça</div>';
    html += renderSegmented('project', 'loadType', [
      { value: 'tension', label: 'Tração (+)' },
      { value: 'compression', label: 'Compressão (-)' }
    ]);
    html +=
      '<div class="form-row-2">' +
      renderNumField('project', 'force', 'Carga Solicitante (F)', 'force', 'forceUnit') +
      renderNumField('project', 'L0', 'Comprimento Inicial (L₀)', 'length', 'L0Unit') +
      '</div>';
    html += renderSectionGeometryFields('project', false, false, false);

    html += '<div class="divider-label">Limites de Rigidez do Projeto (Opcional)</div>';
    html +=
      '<div class="form-row-2">' +
      renderNumField('project', 'maxDeltaL', 'Alongamento Máximo (|ΔL|_máx)', 'length', 'maxDeltaLUnit') +
      (s.sectionType === 'circular'
        ? renderNumField('project', 'maxDeltaD', 'Variação Diametral Máx. (|ΔD|_máx)', 'length', 'maxDeltaDUnit')
        : '<div></div>') +
      '</div>';
    html += '</div>';
    return html;
  }

  function kpi(label, value, sub, highlight) {
    return (
      '<div class="kpi-card' +
      (highlight ? ' highlight' : '') +
      '">' +
      '<div class="kpi-label">' +
      esc(label) +
      '</div>' +
      '<div class="kpi-value">' +
      esc(value) +
      '</div>' +
      (sub ? '<div class="kpi-sub">' + esc(sub) + '</div>' : '') +
      '</div>'
    );
  }

  function renderStepsAndAlerts(res) {
    var html = '';
    if (res.warnings && res.warnings.length) {
      res.warnings.forEach(function (w) {
        html += '<div class="alert alert-warning"><strong>Critério Técnico:</strong> ' + esc(w) + '</div>';
      });
    }
    if (res.steps && res.steps.length) {
      html +=
        '<div class="card">' +
        '<div class="card-title">' +
        '<span>Memória de Cálculo (SI)</span>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="copyTraceBtn">Copiar Memória</button>' +
        '</div>' +
        '<ul class="steps-list">' +
        res.steps
          .map(function (st) {
            return (
              '<li class="step-item">' +
              '<div class="step-title">' +
              esc(st.title) +
              '</div>' +
              '<div class="step-detail">' +
              esc(st.detail) +
              '</div>' +
              '</li>'
            );
          })
          .join('') +
        '</ul>' +
        '</div>';
    }
    return html;
  }

  function computeAndRenderResults() {
    var tab = state.activeTab;
    var container = document.getElementById('resultsPanel');
    try {
      var res, html = '';

      if (tab === 'stress') {
        var ss = state.stress;
        var sigmaLimVal = parseNum(ss.sigmaLimit);
        var fsVal = parseNum(ss.safetyFactor);
        res = M.solveNormalStress({
          mode: ss.mode,
          loadType: ss.loadType,
          force_N: ss.mode === 'maxForce' ? 0 : U.toSI(parseNum(ss.force), 'force', ss.forceUnit),
          section:
            ss.mode === 'minSection'
              ? {
                  type: ss.sectionType,
                  innerDiameter_m:
                    ss.sectionType === 'hollow'
                      ? U.toSI(parseNum(ss.innerDiameter), 'length', ss.innerDiameterUnit)
                      : undefined,
                  width_m:
                    ss.sectionType === 'rectangular' ? U.toSI(parseNum(ss.width), 'length', ss.widthUnit) : undefined
                }
              : readSectionFromState('stress'),
          piMode: ss.piMode,
          sigmaLimit_Pa: Number.isFinite(sigmaLimVal) && sigmaLimVal > 0 ? U.toSI(sigmaLimVal, 'stress', ss.sigmaLimitUnit) : null,
          safetyFactor: Number.isFinite(fsVal) ? fsVal : 1
        });

        html += '<div class="card"><div class="card-title">Resultados — Tensão Normal</div><div class="kpi-grid">';
        if (res.mode === 'stress') {
          html += kpi(
            'Tensão Normal (σ)',
            U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 3),
            U.formatQuantity(res.sigma_Pa, 'stress', 'Pa', 2) + ' | ' + (res.loadType === 'compression' ? 'Compressão' : 'Tração'),
            true
          );
          html += kpi('Área da Seção (A₀)', U.formatQuantity(res.area_m2, 'area', 'mm2', 2), U.formatQuantity(res.area_m2, 'area', 'm2', 6));
          if (res.resistanceCheck) {
            html += kpi(
              'Tensão Admissível',
              U.formatQuantity(res.resistanceCheck.sigmaAdm_Pa, 'stress', 'MPa', 2),
              'FS real = ' + U.formatNumber(res.resistanceCheck.safetyFactorReal, 2)
            );
          }
        } else if (res.mode === 'maxForce') {
          html += kpi(
            'Carga Máx. Admissível',
            U.formatQuantity(Math.abs(res.force_N), 'force', 'kN', 3),
            U.formatQuantity(Math.abs(res.force_N), 'force', 'N', 1),
            true
          );
          html += kpi('Tensão Admissível', U.formatQuantity(res.sigmaAdm_Pa, 'stress', 'MPa', 3), 'FS = ' + U.formatNumber(res.safetyFactorReq, 2));
          html += kpi('Área da Seção (A₀)', U.formatQuantity(res.area_m2, 'area', 'mm2', 2), U.formatQuantity(res.area_m2, 'area', 'm2', 6));
        } else {
          html += kpi('Área Mínima (A_mín)', U.formatQuantity(res.area_m2, 'area', 'mm2', 3), U.formatQuantity(res.area_m2, 'area', 'm2', 6), true);
          if (res.sizing.diameterMin_m) {
            html += kpi('Diâmetro Mínimo (D_mín)', U.formatQuantity(res.sizing.diameterMin_m, 'length', 'mm', 3), U.formatQuantity(res.sizing.diameterMin_m, 'length', 'm', 5), true);
          } else if (res.sizing.outerDiameterMin_m) {
            html += kpi('D_ext Mínimo', U.formatQuantity(res.sizing.outerDiameterMin_m, 'length', 'mm', 3), 'Para D_int fixo', true);
          } else if (res.sizing.heightMin_m) {
            html += kpi('Altura Mínima (h_mín)', U.formatQuantity(res.sizing.heightMin_m, 'length', 'mm', 3), 'Para b fixo', true);
          }
          html += kpi('Tensão Admissível', U.formatQuantity(res.sigmaAdm_Pa, 'stress', 'MPa', 3));
        }
        html += '</div>';

        if (res.resistanceCheck) {
          var ok = res.resistanceCheck.approved;
          html +=
            '<div class="alert ' +
            (ok ? 'alert-success' : 'alert-danger') +
            '"><strong>Verificação de Resistência:</strong> ' +
            (ok ? 'APROVADO — |σ| dentro do limite admissível.' : 'REPROVADO — |σ| excede a tensão admissível!') +
            '</div>';
        }

        html +=
          '<div class="viz-box">' +
          C.renderSpecimenSVG({
            loadType: res.loadType,
            epsLong: res.loadType === 'compression' ? -0.001 : 0.001,
            epsTransv: res.loadType === 'compression' ? 0.0003 : -0.0003,
            labelTop: 'Esforço Axial Aplicado (' + (res.loadType === 'compression' ? 'Compressão' : 'Tração') + ')',
            labelDeltaL: 'F = ' + U.formatQuantity(Math.abs(res.force_N), 'force', 'kN', 3) + ' | A₀ = ' + U.formatQuantity(res.area_m2, 'area', 'mm2', 2),
            labelDeltaD: 'σ = ' + U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 3)
          }) +
          '</div></div>';

        html += renderStepsAndAlerts(res);
      } else if (tab === 'strain') {
        var st = state.strain;
        res = M.solveStrain({
          mode: st.mode,
          inputKind: st.inputKind,
          L0_m: st.mode === 'initialLength' ? undefined : U.toSI(parseNum(st.L0), 'length', st.L0Unit),
          deltaL_m:
            st.mode === 'strain' && st.inputKind === 'finalLength'
              ? undefined
              : st.mode === 'deltaL'
              ? undefined
              : U.toSI(parseNum(st.deltaL), 'length', st.deltaLUnit),
          Lf_m:
            st.mode === 'strain' && st.inputKind === 'finalLength'
              ? U.toSI(parseNum(st.Lf), 'length', st.LfUnit)
              : undefined,
          strain_adim: st.mode === 'strain' ? undefined : U.toSI(parseNum(st.strain), 'strain', st.strainUnit)
        });

        html += '<div class="card"><div class="card-title">Resultados — Deformação Específica</div><div class="kpi-grid">';
        html += kpi('Deformação (Adimensional)', U.formatNumber(res.strain_adim, 6), 'm/m ou mm/mm', true);
        html += kpi('Em Porcentagem (%)', U.formatNumber(res.strain_percent, 4) + '%', U.formatNumber(res.strain_micro, 1) + ' µε', true);
        html += kpi('Variação (ΔL)', U.formatQuantity(res.deltaL_m, 'length', 'mm', 4), 'Lf = ' + U.formatQuantity(res.Lf_m, 'length', 'mm', 4));
        html += kpi('Comprimento Inicial (L₀)', U.formatQuantity(res.L0_m, 'length', 'mm', 3), U.formatQuantity(res.L0_m, 'length', 'm', 5));
        html += '</div>';

        html +=
          '<div class="viz-box">' +
          C.renderSpecimenSVG({
            loadType: res.deltaL_m < 0 ? 'compression' : 'tension',
            epsLong: res.strain_adim,
            epsTransv: -0.3 * res.strain_adim,
            hasLoad: true,
            labelTop: res.deltaL_m >= 0 ? 'Alongamento Longitudinal' : 'Encurtamento Longitudinal',
            labelDeltaL: 'L₀ = ' + U.formatQuantity(res.L0_m, 'length', 'mm', 2) + ' → Lf = ' + U.formatQuantity(res.Lf_m, 'length', 'mm', 4),
            labelDeltaD: 'ΔL = ' + U.formatQuantity(res.deltaL_m, 'length', 'mm', 4) + ' (' + U.formatNumber(res.strain_percent, 4) + '%)'
          }) +
          '<div class="viz-caption">Esquema ilustrativo em escala ampliada para visualização da variação axial.</div></div></div>';

        html += renderStepsAndAlerts(res);
      } else if (tab === 'hooke') {
        var hk = state.hooke;
        var spVal = parseNum(hk.sigmaProp);
        var spPa = Number.isFinite(spVal) && spVal > 0 ? U.toSI(spVal, 'stress', hk.sigmaPropUnit) : null;

        if (hk.submode === 'constitutive') {
          res = M.solveHooke({
            submode: 'constitutive',
            target: hk.target,
            sigma_Pa: hk.target === 'stress' ? undefined : U.toSI(parseNum(hk.sigma), 'stress', hk.sigmaUnit),
            K_Pa: hk.target === 'stiffness' ? undefined : U.toSI(parseNum(hk.K), 'stress', hk.KUnit),
            strain_adim: hk.target === 'strain' ? undefined : U.toSI(parseNum(hk.strain), 'strain', hk.strainUnit),
            sigmaProp_Pa: spPa
          });

          html += '<div class="card"><div class="card-title">Resultados — Lei de Hooke (σ = K · ε)</div><div class="kpi-grid">';
          html += kpi('Deformação Específica (ε)', U.formatNumber(res.strain_adim, 6), U.formatNumber(res.strain_percent, 4) + '%', res.target === 'strain');
          html += kpi('Tensão Normal (σ)', U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 4), U.formatQuantity(res.sigma_Pa, 'stress', 'Pa', 2), res.target === 'stress');
          html += kpi('Constante Elástica (K)', U.formatQuantity(res.K_Pa, 'stress', 'GPa', 4), U.formatQuantity(res.K_Pa, 'stress', 'MPa', 2), res.target === 'stiffness');
          html += '</div>';

          html +=
            '<div class="viz-box">' +
            C.renderStressStrainSVG({
              sigma_MPa: res.sigma_Pa / 1e6,
              eps: res.strain_adim,
              E_GPa: res.K_Pa / 1e9,
              sigmaLimit_MPa: res.sigmaProp_Pa ? res.sigmaProp_Pa / 1e6 : null
            }) +
            '</div></div>';
        } else {
          res = M.solveHooke({
            submode: 'axialBar',
            barTarget: hk.barTarget,
            E_Pa: U.toSI(parseNum(hk.E), 'stress', hk.EUnit),
            L0_m: U.toSI(parseNum(hk.L0), 'length', hk.L0Unit),
            section: readSectionFromState('hooke'),
            force_N: hk.barTarget === 'deltaL' ? U.toSI(parseNum(hk.force), 'force', hk.forceUnit) : undefined,
            deltaL_m: hk.barTarget === 'force' ? U.toSI(parseNum(hk.deltaL), 'length', hk.deltaLUnit) : undefined,
            sigmaProp_Pa: spPa
          });

          html += '<div class="card"><div class="card-title">Resultados — Rigidez Axial de Barra</div><div class="kpi-grid">';
          html += kpi('Deslocamento (ΔL)', U.formatQuantity(res.deltaL_m, 'length', 'mm', 4), 'ε = ' + U.formatNumber(res.strain_percent, 4) + '%', res.target === 'deltaL');
          html += kpi('Força Axial (F)', U.formatQuantity(res.force_N, 'force', 'kN', 3), U.formatQuantity(res.force_N, 'force', 'N', 1), res.target === 'force');
          html += kpi('Rigidez Axial (k_axial)', U.formatQuantity(res.k_axial_Nm, 'stiffness', 'kN/mm', 3), U.formatQuantity(res.k_axial_Nm, 'stiffness', 'N/m', 1));
          html += kpi('Tensão na Barra (σ)', U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 3));
          html += '</div>';

          html +=
            '<div class="viz-box">' +
            C.renderStressStrainSVG({
              sigma_MPa: res.sigma_Pa / 1e6,
              eps: res.strain_adim,
              E_GPa: res.E_Pa / 1e9,
              sigmaLimit_MPa: res.sigmaProp_Pa ? res.sigmaProp_Pa / 1e6 : null
            }) +
            '</div></div>';
        }

        html += renderStepsAndAlerts(res);
      } else if (tab === 'young') {
        var yg = state.young;
        var nuVal = parseNum(yg.nu);
        res = M.solveYoungModulus({
          mode: yg.mode,
          sigma_Pa: yg.mode === 'singlePoint' ? U.toSI(parseNum(yg.sigma), 'stress', yg.sigmaUnit) : undefined,
          strain_adim: yg.mode === 'singlePoint' ? U.toSI(parseNum(yg.strain), 'strain', yg.strainUnit) : undefined,
          sigma1_Pa: yg.mode === 'twoPoints' ? U.toSI(parseNum(yg.sigma1), 'stress', yg.sigma1Unit) : undefined,
          eps1_adim: yg.mode === 'twoPoints' ? U.toSI(parseNum(yg.eps1), 'strain', yg.eps1Unit) : undefined,
          sigma2_Pa: yg.mode === 'twoPoints' ? U.toSI(parseNum(yg.sigma2), 'stress', yg.sigma2Unit) : undefined,
          eps2_adim: yg.mode === 'twoPoints' ? U.toSI(parseNum(yg.eps2), 'strain', yg.eps2Unit) : undefined,
          force_N: yg.mode === 'tensileTest' ? U.toSI(parseNum(yg.force), 'force', yg.forceUnit) : undefined,
          L0_m: yg.mode === 'tensileTest' ? U.toSI(parseNum(yg.L0), 'length', yg.L0Unit) : undefined,
          deltaL_m: yg.mode === 'tensileTest' ? U.toSI(parseNum(yg.deltaL), 'length', yg.deltaLUnit) : undefined,
          section: yg.mode === 'tensileTest' ? readSectionFromState('young') : undefined,
          nu: Number.isFinite(nuVal) ? nuVal : undefined
        });

        html += '<div class="card"><div class="card-title">Resultados — Módulo de Elasticidade (Young)</div><div class="kpi-grid">';
        html += kpi('Módulo de Young (E)', U.formatQuantity(res.E_Pa, 'stress', 'GPa', 3), U.formatQuantity(res.E_Pa, 'stress', 'MPa', 1), true);
        html += kpi('Família Sugerida', res.materialClass, 'Comparativo por rigidez', false);
        if (res.isotropicConstants) {
          html += kpi('Módulo Cisalhamento (G)', U.formatQuantity(res.isotropicConstants.G_Pa, 'stress', 'GPa', 2), 'Para ν = ' + U.formatNumber(res.isotropicConstants.nu, 2));
          html += kpi(
            'Módulo Volumétrico (K_vol)',
            Number.isFinite(res.isotropicConstants.K_vol_Pa)
              ? U.formatQuantity(res.isotropicConstants.K_vol_Pa, 'stress', 'GPa', 2)
              : '∞ (Incompressível)',
            'E / [3(1 - 2ν)]'
          );
        }
        html += '</div>';

        html +=
          '<div class="sizing-box">' +
          '<div><strong>Integração Ensaio → Projeto:</strong> utilize o valor caracterizado (E = ' +
          esc(U.formatNumber(res.E_GPa, 3)) +
          ' GPa) diretamente no dimensionamento de peças.</div>' +
          '<button type="button" class="btn btn-primary btn-sm" id="sendEtoProjectBtn" data-e-gpa="' +
          esc(res.E_GPa) +
          '">Usar este E no Projeto</button>' +
          '</div>';

        html +=
          '<div class="viz-box">' +
          C.renderStressStrainSVG({
            sigma_MPa: res.sigmaPlot_Pa / 1e6,
            eps: res.epsPlot,
            E_GPa: res.E_GPa,
            point1: res.point1,
            point2: res.point2
          }) +
          '<div class="viz-caption">Diagrama linear σ × ε até o ponto medido (inclinação = Módulo de Young E).</div></div></div>';

        html += renderStepsAndAlerts(res);
      } else if (tab === 'poisson') {
        var ps = state.poisson;
        res = M.solvePoisson({
          mode: ps.mode,
          loadType: ps.loadType,
          loadSource: ps.loadSource,
          sigma_Pa: ps.mode === 'dimensions' && ps.loadSource === 'stress' ? U.toSI(parseNum(ps.sigma), 'stress', ps.sigmaUnit) : undefined,
          force_N: ps.mode === 'dimensions' && ps.loadSource === 'force' ? U.toSI(parseNum(ps.force), 'force', ps.forceUnit) : undefined,
          E_Pa: ps.mode === 'dimensions' ? U.toSI(parseNum(ps.E), 'stress', ps.EUnit) : undefined,
          nu: ps.mode === 'dimensions' ? parseNum(ps.nu) : undefined,
          L0_m: U.toSI(parseNum(ps.L0), 'length', ps.L0Unit),
          section: ps.mode === 'dimensions' ? readSectionFromState('poisson') : undefined,
          measureSource: ps.measureSource,
          epsLong: ps.mode === 'coefficient' && ps.measureSource === 'strains' ? U.toSI(parseNum(ps.epsLong), 'strain', ps.epsLongUnit) : undefined,
          epsTransv: ps.mode === 'coefficient' && ps.measureSource === 'strains' ? U.toSI(parseNum(ps.epsTransv), 'strain', ps.epsTransvUnit) : undefined,
          deltaL_m: ps.mode === 'coefficient' && ps.measureSource === 'dimensions' ? U.toSI(parseNum(ps.deltaL), 'length', ps.deltaLUnit) : undefined,
          D0_m: ps.mode === 'coefficient' && ps.measureSource === 'dimensions' ? U.toSI(parseNum(ps.diameter), 'length', ps.diameterUnit) : undefined,
          deltaD_m: ps.mode === 'coefficient' && ps.measureSource === 'dimensions' ? U.toSI(parseNum(ps.deltaD), 'length', ps.deltaDUnit) : undefined
        });

        html += '<div class="card"><div class="card-title">Resultados — Coeficiente de Poisson</div><div class="kpi-grid">';
        if (res.mode === 'dimensions') {
          html += kpi(
            'Variação Longitudinal (ΔL)',
            U.formatQuantity(res.deltaL_m, 'length', 'mm', 4),
            (res.deltaL_m >= 0 ? 'Alongamento' : 'Encurtamento') + ' | Lf = ' + U.formatQuantity(res.Lf_m, 'length', 'mm', 3),
            true
          );
          if (res.transversal.type === 'circular') {
            html += kpi(
              'Variação Transversal (ΔD)',
              U.formatQuantity(res.transversal.deltaD_m, 'length', 'mm', 5),
              (res.transversal.deltaD_m <= 0 ? 'Contração de ' : 'Expansão de ') +
                U.formatQuantity(Math.abs(res.transversal.deltaD_m), 'length', 'mm', 5),
              true
            );
          } else {
            html += kpi(
              'Variações Transversais',
              'Δb = ' + U.formatQuantity(res.transversal.deltaB_m, 'length', 'mm', 5),
              'Δh = ' + U.formatQuantity(res.transversal.deltaH_m, 'length', 'mm', 5),
              true
            );
          }
          html += kpi('ε_longitudinal', U.formatNumber(res.epsLong, 6), U.formatNumber(res.epsLong * 100, 4) + '%');
          html += kpi('ε_transversal', U.formatNumber(res.epsTransv, 6), 'ΔV/V₀ ≈ ' + U.formatNumber(res.deltaVolRatio * 100, 4) + '%');
        } else {
          html += kpi('Coeficiente de Poisson (ν)', U.formatNumber(res.nu, 4), 'Adimensional', true);
          html += kpi('ε_longitudinal', U.formatNumber(res.epsLong, 6), U.formatNumber(res.epsLong * 100, 4) + '%');
          html += kpi('ε_transversal', U.formatNumber(res.epsTransv, 6), U.formatNumber(res.epsTransv * 100, 4) + '%');
          html += kpi('Variação Volumétrica', U.formatNumber(res.deltaVolRatio * 100, 4) + '%', 'ε_long · (1 - 2ν)');
        }
        html += '</div>';

        html +=
          '<div class="viz-box">' +
          C.renderSpecimenSVG({
            loadType: res.epsLong < 0 ? 'compression' : 'tension',
            epsLong: res.epsLong,
            epsTransv: res.epsTransv,
            labelTop: 'Efeito Poisson (Deformação Longitudinal × Transversal)',
            labelDeltaL: 'ε_long = ' + U.formatNumber(res.epsLong, 6) + (res.deltaL_m !== undefined ? ' | ΔL = ' + U.formatQuantity(res.deltaL_m, 'length', 'mm', 4) : ''),
            labelDeltaD:
              'ε_transv = ' +
              U.formatNumber(res.epsTransv, 6) +
              (res.transversal && res.transversal.deltaD_m !== undefined
                ? ' | ΔD = ' + U.formatQuantity(res.transversal.deltaD_m, 'length', 'mm', 5)
                : '')
          }) +
          '<div class="viz-caption">Tração alonga o eixo principal e contrai a seção transversal; compressão faz o inverso.</div></div></div>';

        html += renderStepsAndAlerts(res);
      } else if (tab === 'project') {
        var pr = state.project;
        var maxDLVal = parseNum(pr.maxDeltaL);
        var maxDDVal = parseNum(pr.maxDeltaD);
        res = M.solveIntegratedProject({
          loadType: pr.loadType,
          force_N: U.toSI(parseNum(pr.force), 'force', pr.forceUnit),
          L0_m: U.toSI(parseNum(pr.L0), 'length', pr.L0Unit),
          section: readSectionFromState('project'),
          E_Pa: U.toSI(parseNum(pr.E), 'stress', pr.EUnit),
          nu: parseNum(pr.nu),
          sigmaYield_Pa: U.toSI(parseNum(pr.sigmaYield), 'stress', pr.sigmaYieldUnit),
          safetyFactor: parseNum(pr.safetyFactor),
          maxDeltaL_m: Number.isFinite(maxDLVal) && maxDLVal > 0 ? U.toSI(maxDLVal, 'length', pr.maxDeltaLUnit) : null,
          maxDeltaD_m:
            pr.sectionType === 'circular' && Number.isFinite(maxDDVal) && maxDDVal > 0
              ? U.toSI(maxDDVal, 'length', pr.maxDeltaDUnit)
              : null,
          piMode: pr.piMode
        });

        html += '<div class="card"><div class="card-title">Diagnóstico de Engenharia — Projeto Integrado</div>';

        // Status badges
        html += '<div class="status-grid">';
        html +=
          '<div class="status-badge-box ' +
          (res.checks.resistanceOk ? 'ok' : 'fail') +
          '"><div><strong>Resistência</strong><div class="kpi-sub">|σ| = ' +
          U.formatNumber(Math.abs(res.sigma_Pa) / 1e6, 2) +
          ' / ' +
          U.formatNumber(res.sigmaAdm_Pa / 1e6, 2) +
          ' MPa</div></div><span class="status-pill">' +
          (res.checks.resistanceOk ? 'Aprovado' : 'Reprovado') +
          '</span></div>';

        if (res.checks.axialStiffnessOk !== null) {
          html +=
            '<div class="status-badge-box ' +
            (res.checks.axialStiffnessOk ? 'ok' : 'fail') +
            '"><div><strong>Rigidez Axial</strong><div class="kpi-sub">|ΔL| = ' +
            U.formatNumber(Math.abs(res.deltaL_m) * 1e3, 3) +
            ' mm</div></div><span class="status-pill">' +
            (res.checks.axialStiffnessOk ? 'Aprovado' : 'Reprovado') +
            '</span></div>';
        }
        if (res.checks.transvStiffnessOk !== null) {
          html +=
            '<div class="status-badge-box ' +
            (res.checks.transvStiffnessOk ? 'ok' : 'fail') +
            '"><div><strong>Variação Transversal</strong><div class="kpi-sub">|ΔD| = ' +
            U.formatNumber(Math.abs(res.transversal.deltaD_m) * 1e3, 4) +
            ' mm</div></div><span class="status-pill">' +
            (res.checks.transvStiffnessOk ? 'Aprovado' : 'Reprovado') +
            '</span></div>';
        }
        html += '</div>';

        // KPIs
        html += '<div class="kpi-grid">';
        html += kpi('Tensão Atuante (σ)', U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 2), 'FS real = ' + U.formatNumber(res.safetyFactorReal, 2) + ' (req. ' + U.formatNumber(res.safetyFactorReq, 2) + ')', true);
        html += kpi('Alongamento (ΔL)', U.formatQuantity(res.deltaL_m, 'length', 'mm', 3), 'ε = ' + U.formatNumber(res.epsLong * 100, 4) + '%');
        if (res.transversal.type === 'circular') {
          html += kpi('Variação Diâmetro (ΔD)', U.formatQuantity(res.transversal.deltaD_m, 'length', 'mm', 4), 'Df = ' + U.formatQuantity(res.transversal.Df_m, 'length', 'mm', 3));
        } else if (res.transversal.type === 'rectangular') {
          html += kpi('Δb / Δh', U.formatQuantity(res.transversal.deltaB_m, 'length', 'mm', 4), U.formatQuantity(res.transversal.deltaH_m, 'length', 'mm', 4));
        } else {
          html += kpi('ΔD_ext (Tubo)', U.formatQuantity(res.transversal.deltaDext_m, 'length', 'mm', 4), 'ε_transv = ' + U.formatNumber(res.epsTransv, 6));
        }
        html += kpi('Rigidez Axial (k)', U.formatQuantity(res.k_axial_Nm, 'stiffness', 'kN/mm', 2), 'Área A₀ = ' + U.formatQuantity(res.area_m2, 'area', 'mm2', 2));
        html += '</div>';

        // Dimensionamento sugerido
        var suggestText = 'Área mínima governante: ' + U.formatQuantity(res.sizing.areaMinGov_m2, 'area', 'mm2', 2);
        var applyDimMm = null;
        if (res.sizing.dProject_m) {
          applyDimMm = (res.sizing.dProject_m * 1e3 * 1.001).toFixed(2);
          suggestText += ' | Diâmetro mínimo sugerido: D = ' + U.formatNumber(res.sizing.dProject_m * 1e3, 2) + ' mm';
        } else if (res.sizing.outerDiameterMin_m) {
          applyDimMm = (res.sizing.outerDiameterMin_m * 1e3 * 1.001).toFixed(2);
          suggestText += ' | D_ext mínimo sugerido: ' + U.formatNumber(res.sizing.outerDiameterMin_m * 1e3, 2) + ' mm';
        } else if (res.sizing.heightMin_m) {
          applyDimMm = (res.sizing.heightMin_m * 1e3 * 1.001).toFixed(2);
          suggestText += ' | Altura mínima sugerida (h): ' + U.formatNumber(res.sizing.heightMin_m * 1e3, 2) + ' mm';
        }

        html +=
          '<div class="sizing-box">' +
          '<div><strong>Dimensionamento Governante (' +
          esc(res.sizing.governingCriterion) +
          '):</strong><div style="font-size:12.5px;margin-top:2px;">' +
          esc(suggestText) +
          '</div></div>' +
          (applyDimMm
            ? '<button type="button" class="btn btn-primary btn-sm" id="applyProjectSizingBtn" data-dim-mm="' +
              esc(applyDimMm) +
              '" data-sec-type="' +
              esc(pr.sectionType) +
              '">Aplicar dimensão mínima</button>'
            : '') +
          '</div>';

        html +=
          '<div class="viz-box">' +
          C.renderSpecimenSVG({
            loadType: res.loadType,
            epsLong: res.epsLong,
            epsTransv: res.epsTransv,
            labelTop: 'Status Geral: ' + (res.checks.overallOk ? 'PROJETO APROVADO' : 'REVISAR DIMENSIONAMENTO'),
            labelDeltaL: 'ΔL = ' + U.formatQuantity(res.deltaL_m, 'length', 'mm', 3) + ' | σ = ' + U.formatQuantity(res.sigma_Pa, 'stress', 'MPa', 2),
            labelDeltaD: 'FS real = ' + U.formatNumber(res.safetyFactorReal, 2) + ' | E = ' + U.formatQuantity(res.E_Pa, 'stress', 'GPa', 1)
          }) +
          '</div></div>';

        html += renderStepsAndAlerts(res);
      }

      container.innerHTML = html;

      // Guarda memória em texto para cópia rápida
      state.lastSummaryText = (res.steps || [])
        .map(function (st) {
          return st.title + '\n  ' + st.detail;
        })
        .join('\n\n');
    } catch (err) {
      container.innerHTML =
        '<div class="card">' +
        '<div class="alert alert-danger" style="margin-bottom:0;">' +
        '<strong>Dados inválidos ou incompletos:</strong> ' +
        esc(err.message) +
        '</div>' +
        '</div>';
      state.lastSummaryText = '';
    }
  }

  function renderTabs() {
    var nav = document.getElementById('navTabs');
    nav.innerHTML = MODULES.map(function (m) {
      var cls = m.id === state.activeTab ? 'nav-tab active' : 'nav-tab';
      return (
        '<button type="button" class="' +
        cls +
        '" data-tab-btn="' +
        m.id +
        '">' +
        '<span class="nav-sym">' +
        esc(m.sym) +
        '</span>' +
        '<span>' +
        esc(m.title) +
        '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderActiveModule() {
    var mod = MODULES.filter(function (m) {
      return m.id === state.activeTab;
    })[0];
    document.getElementById('moduleTitle').textContent = mod.title;
    document.getElementById('moduleSubtitle').textContent = mod.subtitle;
    document.getElementById('moduleFormula').textContent = mod.formula;
    document.getElementById('formContainer').innerHTML = renderFormForTab(state.activeTab);
    renderTabs();
    computeAndRenderResults();
  }

  function bindGlobalEvents() {
    document.getElementById('navTabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tab-btn]');
      if (!btn) return;
      state.activeTab = btn.getAttribute('data-tab-btn');
      renderActiveModule();
    });

    var formPanel = document.getElementById('formPanel');

    formPanel.addEventListener('click', function (e) {
      var segBtn = e.target.closest('[data-seg-tab]');
      if (segBtn) {
        var t = segBtn.getAttribute('data-seg-tab');
        var f = segBtn.getAttribute('data-seg-field');
        var v = segBtn.getAttribute('data-seg-val');
        state[t][f] = v;
        renderActiveModule();
        return;
      }

      var presetBtn = e.target.closest('[data-preset-tab]');
      if (presetBtn) {
        var pt = presetBtn.getAttribute('data-preset-tab');
        var pidx = Number(presetBtn.getAttribute('data-preset-idx'));
        var preset = PRESETS[pt][pidx];
        if (preset && preset.data) {
          Object.keys(preset.data).forEach(function (k) {
            state[pt][k] = preset.data[k];
          });
          renderActiveModule();
        }
        return;
      }

      if (e.target && e.target.id === 'calculateBtn') {
        computeAndRenderResults();
      } else if (e.target && e.target.id === 'resetBtn') {
        var fresh = createInitialState();
        state[state.activeTab] = fresh[state.activeTab];
        renderActiveModule();
      }
    });

    formPanel.addEventListener('input', function (e) {
      var el = e.target;
      var t = el.getAttribute('data-tab');
      var f = el.getAttribute('data-field');
      if (!t || !f) return;
      state[t][f] = el.value;
      if (t === 'project' && (f === 'E' || f === 'nu' || f === 'sigmaYield')) {
        state.project.materialId = 'custom';
      }
      computeAndRenderResults();
    });

    formPanel.addEventListener('change', function (e) {
      var el = e.target;
      var t = el.getAttribute('data-tab');
      var f = el.getAttribute('data-field');
      if (!t || !f) return;
      state[t][f] = el.value;

      if (t === 'project' && f === 'materialId' && el.value !== 'custom') {
        var mat = MAT.findMaterialById(el.value);
        if (mat) {
          state.project.E = String(mat.E_GPa);
          state.project.EUnit = 'GPa';
          state.project.nu = String(mat.nu);
          state.project.sigmaYield = String(mat.sigmaYield_MPa);
          state.project.sigmaYieldUnit = 'MPa';
          renderActiveModule();
          return;
        }
      }

      if (el.getAttribute('data-rerender') === '1') {
        renderActiveModule();
      } else {
        computeAndRenderResults();
      }
    });

    document.getElementById('resultsPanel').addEventListener('click', function (e) {
      if (e.target && e.target.id === 'sendEtoProjectBtn') {
        var eVal = Number(e.target.getAttribute('data-e-gpa'));
        if (Number.isFinite(eVal) && eVal > 0) {
          state.project.materialId = 'custom';
          state.project.E = String(Number(eVal.toFixed(4)));
          state.project.EUnit = 'GPa';
          state.activeTab = 'project';
          renderActiveModule();
        }
      } else if (e.target && e.target.id === 'applyProjectSizingBtn') {
        var dimMm = e.target.getAttribute('data-dim-mm');
        var secType = e.target.getAttribute('data-sec-type');
        if (secType === 'circular') {
          state.project.diameter = dimMm;
          state.project.diameterUnit = 'mm';
        } else if (secType === 'hollow') {
          state.project.outerDiameter = dimMm;
          state.project.outerDiameterUnit = 'mm';
        } else if (secType === 'rectangular') {
          state.project.height = dimMm;
          state.project.heightUnit = 'mm';
        }
        renderActiveModule();
      } else if (e.target && e.target.id === 'copyTraceBtn') {
        var btn = e.target;
        if (!state.lastSummaryText) return;
        var markCopied = function () {
          btn.textContent = 'Copiado!';
          setTimeout(function () {
            btn.textContent = 'Copiar Memória';
          }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(state.lastSummaryText).then(markCopied).catch(function () {
            var ta = document.createElement('textarea');
            ta.value = state.lastSummaryText;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (ignore) {}
            document.body.removeChild(ta);
            markCopied();
          });
        } else {
          var taFallback = document.createElement('textarea');
          taFallback.value = state.lastSummaryText;
          document.body.appendChild(taFallback);
          taFallback.select();
          try { document.execCommand('copy'); } catch (ignore) {}
          document.body.removeChild(taFallback);
          markCopied();
        }
      }
    });

    document.getElementById('printReportBtn').addEventListener('click', function () {
      window.print();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindGlobalEvents();
    renderActiveModule();
  });
})(typeof window !== 'undefined' ? window : globalThis);
