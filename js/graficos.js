// =============================================================
// graficos.js
// Três gráficos com Chart.js. Cada um tem também uma tabela
// ("Ver dados em tabela") para quem não enxerga bem as cores.
// =============================================================

const graficos = {}; // instâncias do Chart.js, reaproveitadas a cada atualização

function tabelaHtml(cabecalhos, linhas) {
  return `
    <table>
      <thead><tr>${cabecalhos.map((c, i) => `<th class="${i ? 'numero' : ''}">${c}</th>`).join('')}</tr></thead>
      <tbody>${linhas.map((l) => `<tr>${l.map((v, i) => `<td class="${i ? 'numero' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
}

// Linha vertical que acompanha o mouse no gráfico de linhas
const pluginMira = {
  id: 'mira',
  afterDatasetsDraw(chart) {
    const ativo = chart.tooltip?.getActiveElements?.()[0];
    if (!ativo) return;
    const { ctx, chartArea } = chart;
    ctx.save();
    ctx.strokeStyle = corCss('--eixo');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ativo.element.x, chartArea.top);
    ctx.lineTo(ativo.element.x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

function configurarChart() {
  Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  Chart.defaults.color = corCss('--texto-suave');
  Chart.defaults.borderColor = corCss('--grade');
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.boxHeight = 8;
  Chart.defaults.plugins.tooltip.backgroundColor = '#0f172a';
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.maintainAspectRatio = false;
}

// Cria o gráfico na primeira vez; depois só troca os dados
function desenhar(id, criarConfig, atualizarDados) {
  if (!window.Chart) return; // sem Chart.js, ficam só as tabelas
  if (!graficos[id]) {
    graficos[id] = new Chart(document.getElementById(id), criarConfig());
  }
  atualizarDados(graficos[id]);
  graficos[id].update();
}

// ---------- 1. Abertos x resolvidos por dia ----------
function graficoDiario(chamados, dias) {
  const serie = serieDiaria(chamados, dias);

  desenhar('grafico-diario', () => ({
    type: 'line',
    data: {
      labels: [],
      datasets: [
        { label: 'Abertos', data: [], borderColor: corCss('--serie-1'), backgroundColor: corCss('--serie-1') },
        { label: 'Resolvidos', data: [], borderColor: corCss('--serie-2'), backgroundColor: corCss('--serie-2') },
      ],
    },
    options: {
      interaction: { mode: 'index', intersect: false },
      elements: { line: { borderWidth: 2, tension: 0 }, point: { radius: 0, hoverRadius: 5, hitRadius: 12 } },
      plugins: { legend: { position: 'top', align: 'start' } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 10, maxRotation: 0 } },
        y: { beginAtZero: true, ticks: { precision: 0 }, border: { display: false } },
      },
    },
    plugins: [pluginMira],
  }), (grafico) => {
    grafico.data.labels = serie.map((p) => formatarData(p.data));
    grafico.data.datasets[0].data = serie.map((p) => p.abertos);
    grafico.data.datasets[1].data = serie.map((p) => p.resolvidos);
  });

  document.getElementById('tabela-diario').innerHTML = tabelaHtml(
    ['Dia', 'Abertos', 'Resolvidos'],
    [...serie].reverse().map((p) => [formatarData(p.data), p.abertos, p.resolvidos])
  );
}

// ---------- 2. Chamados por categoria ----------
function graficoCategorias(chamados, periodo) {
  const dados = contarPorCategoria(chamados, periodo);
  const total = dados.reduce((s, d) => s + d.total, 0);

  desenhar('grafico-categorias', () => ({
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Chamados', data: [], backgroundColor: corCss('--serie-1') }] },
    options: {
      indexAxis: 'y',
      borderRadius: 4,
      borderSkipped: 'start',
      maxBarThickness: 22,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (c) => ` ${c.raw} chamados (${formatoPorcento.format(c.raw / total || 0)})` } },
      },
      scales: {
        x: { beginAtZero: true, ticks: { precision: 0 }, border: { display: false } },
        y: { grid: { display: false } },
      },
    },
  }), (grafico) => {
    grafico.data.labels = dados.map((d) => d.categoria);
    grafico.data.datasets[0].data = dados.map((d) => d.total);
  });

  document.getElementById('tabela-categorias').innerHTML = tabelaHtml(
    ['Categoria', 'Chamados', '% do total'],
    dados.map((d) => [escaparHtml(d.categoria), d.total, formatoPorcento.format(d.total / total || 0)])
  );
}

// ---------- 3. SLA por prioridade ----------
function graficoSla(chamados, periodo) {
  const dados = slaPorPrioridade(chamados, periodo);

  desenhar('grafico-sla', () => ({
    type: 'bar',
    data: {
      labels: [],
      datasets: [
        // Verde/vermelho são cores de "situação", sempre com o nome na legenda
        { label: '✔ Dentro do SLA', data: [], backgroundColor: corCss('--status-bom'), borderColor: '#fff', borderWidth: { top: 2 } },
        { label: '✖ Fora do SLA', data: [], backgroundColor: corCss('--status-critico'), borderRadius: { topLeft: 4, topRight: 4 }, borderSkipped: false },
      ],
    },
    options: {
      maxBarThickness: 48,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', align: 'start' },
        tooltip: {
          callbacks: {
            label: (c) => {
              const linha = dados[c.dataIndex];
              return ` ${c.dataset.label.slice(2)}: ${c.raw} (${formatoPorcento.format(c.raw / linha.total || 0)})`;
            },
          },
        },
      },
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, beginAtZero: true, ticks: { precision: 0 }, border: { display: false } },
      },
    },
  }), (grafico) => {
    grafico.data.labels = dados.map((d) => `${ROTULO_PRIORIDADE[d.prioridade]} (${SLA_HORAS[d.prioridade]} h)`);
    grafico.data.datasets[0].data = dados.map((d) => d.dentro);
    grafico.data.datasets[1].data = dados.map((d) => d.fora);
  });

  document.getElementById('tabela-sla').innerHTML = tabelaHtml(
    ['Prioridade', 'Dentro', 'Fora', '% cumprido'],
    dados.map((d) => [ROTULO_PRIORIDADE[d.prioridade], d.dentro, d.fora, d.total ? formatoPorcento.format(d.dentro / d.total) : '—'])
  );
}

// Ao trocar o tema, as cores mudam no CSS: apaga os gráficos para que
// sejam criados de novo lendo as cores novas.
function recriarGraficos() {
  if (!window.Chart) return;
  Object.keys(graficos).forEach((id) => {
    graficos[id].destroy();
    delete graficos[id];
  });
  configurarChart();
}

// ---------- Registro ----------
if (window.Chart) {
  configurarChart();
} else {
  // Sem internet o Chart.js não carrega: as tabelas continuam funcionando
  document.querySelectorAll('.area-grafico').forEach((area) => {
    area.innerHTML = '<p class="vazio">Não foi possível carregar os gráficos. Veja os dados na tabela abaixo.</p>';
  });
  document.querySelectorAll('.ver-tabela').forEach((d) => (d.open = true));
}

aoAtualizar((chamados, periodos, dias) => {
  graficoDiario(chamados, dias);
  graficoCategorias(chamados, periodos.atual);
  graficoSla(chamados, periodos.atual);
});
