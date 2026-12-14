// =============================================================
// app.js
// Guarda as escolhas do usuário (período e fonte), carrega os
// dados e pede para cada parte do painel se redesenhar.
// =============================================================

const Painel = {
  dias: 30,
  fonte: 'demonstracao',
  chamados: [],
};

// Cada parte do painel (indicadores, gráficos, tabelas) se registra aqui
const renderizadores = [];
function aoAtualizar(funcao) {
  renderizadores.push(funcao);
}

function carregarFonte() {
  Painel.chamados = FONTES[Painel.fonte].carregar();
}

function atualizarFiltros() {
  document.querySelectorAll('#periodo [data-dias]').forEach((botao) => {
    botao.setAttribute('aria-checked', String(Number(botao.dataset.dias) === Painel.dias));
  });
  document.getElementById('fonte').value = Painel.fonte;
  document.getElementById('selo-simulado').hidden = !FONTES[Painel.fonte].simulado;

  const total = Painel.chamados.length;
  document.getElementById('resumo-fonte').textContent = total
    ? `${formatoNumero.format(total)} chamados na fonte "${FONTES[Painel.fonte].nome}". Comparando os últimos ${Painel.dias} dias com os ${Painel.dias} dias anteriores.`
    : '';
}

function atualizar() {
  atualizarFiltros();
  const periodos = intervalos(Painel.dias);
  renderizadores.forEach((funcao) => funcao(Painel.chamados, periodos, Painel.dias));
}

// ---------- Eventos ----------
document.getElementById('periodo').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-dias]');
  if (!botao) return;
  Painel.dias = Number(botao.dataset.dias);
  atualizar();
});

document.getElementById('fonte').addEventListener('change', (evento) => {
  Painel.fonte = evento.target.value;
  carregarFonte();
  atualizar();
});

// Se a fonte for o HelpDesk e ele mudar em outra aba, atualiza sozinho
window.addEventListener('storage', (evento) => {
  if (evento.key === CHAVE_HELPDESK && Painel.fonte === 'helpdesk') {
    carregarFonte();
    atualizar();
  }
});

carregarFonte();
atualizar();
