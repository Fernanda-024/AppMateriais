(function (global) {
  'use strict';

  var MatLab = (global.MatLab = global.MatLab || {});

  var MATERIALS_DB = [
    {
      id: 'steel-a36',
      name: 'Aço Estrutural (ASTM A36)',
      category: 'Metais Ferrosos',
      E_GPa: 200,
      nu: 0.30,
      sigmaYield_MPa: 250,
      sigmaUlt_MPa: 400,
      description: 'Amplamente utilizado em estruturas metálicas, tirantes e perfis.'
    },
    {
      id: 'steel-1045',
      name: 'Aço Carbono SAE 1045 (Laminado)',
      category: 'Metais Ferrosos',
      E_GPa: 205,
      nu: 0.29,
      sigmaYield_MPa: 310,
      sigmaUlt_MPa: 565,
      description: 'Aço de médio carbono para eixos, parafusos e componentes mecânicos.'
    },
    {
      id: 'aluminum-6061',
      name: 'Liga de Alumínio 6061-T6',
      category: 'Metais Não-Ferrosos',
      E_GPa: 68.9,
      nu: 0.33,
      sigmaYield_MPa: 276,
      sigmaUlt_MPa: 310,
      description: 'Liga leve estrutural com excelente relação resistência/peso.'
    },
    {
      id: 'copper',
      name: 'Cobre Eletrolítico (Recozido)',
      category: 'Metais Não-Ferrosos',
      E_GPa: 110,
      nu: 0.34,
      sigmaYield_MPa: 70,
      sigmaUlt_MPa: 220,
      description: 'Alta condutividade térmica e elétrica, elevada ductilidade.'
    },
    {
      id: 'brass',
      name: 'Latão Comercial (C36000)',
      category: 'Metais Não-Ferrosos',
      E_GPa: 97,
      nu: 0.34,
      sigmaYield_MPa: 125,
      sigmaUlt_MPa: 340,
      description: 'Liga Cu-Zn com boa usinabilidade e resistência à corrosão.'
    },
    {
      id: 'titanium',
      name: 'Liga de Titânio Ti-6Al-4V',
      category: 'Ligas Especiais',
      E_GPa: 113.8,
      nu: 0.34,
      sigmaYield_MPa: 880,
      sigmaUlt_MPa: 950,
      description: 'Aplicações aeroespaciais e biomédicas de alta solicitação mecânica.'
    },
    {
      id: 'hdpe',
      name: 'Polietileno de Alta Densidade (PEAD)',
      category: 'Polímeros',
      E_GPa: 1.08,
      nu: 0.42,
      sigmaYield_MPa: 26,
      sigmaUlt_MPa: 32,
      description: 'Termoplástico semicristalino de baixa rigidez e boa tenacidade.'
    },
    {
      id: 'nylon66',
      name: 'Poliamida 6,6 (Nylon Seco)',
      category: 'Polímeros',
      E_GPa: 2.8,
      nu: 0.39,
      sigmaYield_MPa: 55,
      sigmaUlt_MPa: 75,
      description: 'Polímero de engenharia para engrenagens, buchas e elementos leves.'
    }
  ];

  var ELASTIC_RANGES = [
    { minGPa: 0, maxGPa: 0.1, label: 'Elastômeros / Borrachas' },
    { minGPa: 0.1, maxGPa: 5, label: 'Polímeros Termoplásticos e Termofixos' },
    { minGPa: 5, maxGPa: 20, label: 'Madeiras Estruturais / Compósitos Leves' },
    { minGPa: 20, maxGPa: 42, label: 'Concreto / Rochas Estruturais' },
    { minGPa: 42, maxGPa: 50, label: 'Ligas de Magnésio' },
    { minGPa: 65, maxGPa: 76, label: 'Ligas de Alumínio / Vidros Comuns' },
    { minGPa: 90, maxGPa: 135, label: 'Ligas de Cobre, Latão e Titânio' },
    { minGPa: 135, maxGPa: 185, label: 'Ferros Fundidos / Níquel-Cromo' },
    { minGPa: 185, maxGPa: 225, label: 'Aços Carbono, Ligados e Inoxidáveis' },
    { minGPa: 225, maxGPa: 500, label: 'Cerâmicas Técnicas / Ligas Refratárias' },
    { minGPa: 500, maxGPa: Infinity, label: 'Carbetos / Materiais Ultra-rígidos' }
  ];

  function classifyModulus(E_Pa) {
    if (!Number.isFinite(E_Pa) || E_Pa <= 0) return 'Não classificável';
    var E_GPa = E_Pa / 1e9;
    for (var i = 0; i < ELASTIC_RANGES.length; i++) {
      var r = ELASTIC_RANGES[i];
      if (E_GPa >= r.minGPa && E_GPa < r.maxGPa) {
        return r.label;
      }
    }
    return 'Material de Engenharia';
  }

  function findMaterialById(id) {
    for (var i = 0; i < MATERIALS_DB.length; i++) {
      if (MATERIALS_DB[i].id === id) return MATERIALS_DB[i];
    }
    return null;
  }

  MatLab.materials = {
    MATERIALS_DB: MATERIALS_DB,
    ELASTIC_RANGES: ELASTIC_RANGES,
    classifyModulus: classifyModulus,
    findMaterialById: findMaterialById
  };
})(typeof window !== 'undefined' ? window : globalThis);
