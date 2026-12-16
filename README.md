# MateriaisLab — Mecânica dos Materiais no SI

Aplicação web interativa voltada à resolução de problemas práticos da disciplina de **Ciência e Tecnologia dos Materiais**, estruturada no Sistema Internacional de Unidades (SI).

## Módulos Implementados
1. **Tensão Normal ($\sigma = F / A_0$)** — Seção circular maciça, tubular, retangular ou área direta; carga admissível e dimensionamento de seção mínima.
2. **Deformação Específica ($\varepsilon = \Delta L / L_0$)** — Exibição simultânea em adimensional, porcentagem (`%`) e microstrain (`µε`), além de cálculos inversos.
3. **Lei de Hooke ($\sigma = K \cdot \varepsilon$ e $F = k_{\text{axial}} \cdot \Delta L$)** — Distinção entre rigidez específica/constitutiva e rigidez axial estrutural, com verificação de limite elástico.
4. **Módulo de Elasticidade / Módulo de Young ($E$)** — Determinação por 1 ponto, 2 pontos ($\Delta\sigma / \Delta\varepsilon$) ou dados brutos de ensaio de tração, com diagrama $\sigma \times \varepsilon$, módulos derivados ($G$ e $K_{\text{vol}}$) e classificação orientativa do material.
5. **Coeficiente de Poisson ($\nu = -\varepsilon_{\text{transv}} / \varepsilon_{\text{long}}$)** — Variações longitudinais e transversais ($\Delta L$, $\Delta D$, $\Delta b$, $\Delta h$), variação volumétrica e validação física ($-1 < \nu \le 0{,}5$).
6. **Projeto Integrado** — Verificação combinada de resistência ($FS$) e rigidez ($\Delta L_{\text{máx}}$, $|\Delta D|_{\text{máx}}$) com biblioteca de materiais e sugestão automática de dimensionamento mínimo.

## Como Executar Localmente
- **Opção 1 (Direto no navegador):** abra o arquivo `index.html` no Microsoft Edge, Chrome ou Firefox.
- **Opção 2 (Via servidor local Python):** execute `iniciar_app.bat` ou rode:
  ```powershell
  python server.py 8765
  ```
- **Testes unitários:** abra `tests/test-runner.html` (via `http://127.0.0.1:8765/tests/test-runner.html` ou diretamente no navegador) para visualizar o resultado da suíte em `tests/engine.test.js`.

## Como Hospedar na Vercel
Como o projeto é 100% estático (`index.html`, `src/` e `tests/` na raiz, sem necessidade de build), você pode hospedá-lo gratuitamente na Vercel enviando esta pasta para um repositório no **GitHub** e importando o repositório em [vercel.com](https://vercel.com) com **Framework Preset: Other** (deixando Build Command e Output Directory vazios), ou enviando diretamente via **Vercel CLI** (`vercel --prod`).
