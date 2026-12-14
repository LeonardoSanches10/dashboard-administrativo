// =============================================================
// tema.js
// Interruptor de modo claro / escuro. A escolha fica salva no
// navegador; sem escolha salva, o painel segue o tema do sistema.
// =============================================================

const CHAVE_TEMA = 'dashboard:tema';
const botaoTema = document.getElementById('alternar-tema');

function temaAtual() {
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro';
}

function mostrarEstadoDoBotao() {
  const escuro = temaAtual() === 'escuro';
  botaoTema.setAttribute('aria-checked', String(escuro));
  botaoTema.querySelector('.botao-redondo').textContent = escuro ? '🌙' : '☀️';
}

function aplicarTema(tema, salvar = true) {
  document.documentElement.dataset.tema = tema;
  if (salvar) localStorage.setItem(CHAVE_TEMA, tema);
  mostrarEstadoDoBotao();
  recriarGraficos();
  if (typeof atualizar === 'function' && Painel.chamados) atualizar();
}

botaoTema.addEventListener('click', () => {
  aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro');
});

// Se o usuário ainda não escolheu, acompanha a troca de tema do sistema
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (evento) => {
  if (!localStorage.getItem(CHAVE_TEMA)) aplicarTema(evento.matches ? 'escuro' : 'claro', false);
});

mostrarEstadoDoBotao();
