// =============================================================
// utils.js
// Constantes e formatadores. As regras de SLA são as mesmas do
// Sistema de Chamados, para os dois projetos "falarem a mesma língua".
// =============================================================

const SLA_HORAS = { critica: 4, alta: 8, media: 24, baixa: 72 };
const PRIORIDADES = ['critica', 'alta', 'media', 'baixa'];
const ROTULO_PRIORIDADE = { critica: 'Crítica', alta: 'Alta', media: 'Média', baixa: 'Baixa' };

const UMA_HORA = 3600 * 1000;
const UM_DIA = 24 * UMA_HORA;

function escaparHtml(texto) {
  const mapa = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(texto ?? '').replace(/[&<>"']/g, (c) => mapa[c]);
}

const formatoNumero = new Intl.NumberFormat('pt-BR');
const formatoDecimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const formatoPorcento = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });

// 5.2 -> "5,2 h"   |   43 -> "1,8 dias"
function formatarHoras(horas) {
  if (horas == null) return '—';
  if (horas < 1) return `${Math.round(horas * 60)} min`;
  if (horas < 24) return `${formatoDecimal.format(horas)} h`;
  return `${formatoDecimal.format(horas / 24)} dias`;
}

function formatarData(data) {
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

// Chave do dia no horário local, ex.: "2026-12-13"
function chaveDoDia(data) {
  const d = new Date(data);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function media(numeros) {
  return numeros.length ? numeros.reduce((a, b) => a + b, 0) / numeros.length : null;
}

// Lê uma cor definida no CSS (assim a paleta fica num lugar só)
function corCss(nome) {
  return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
}

// Cada parte do painel (indicadores, gráficos, tabelas) se registra aqui
// e é chamada pelo app.js sempre que o período ou a fonte mudam.
const renderizadores = [];
function aoAtualizar(funcao) {
  renderizadores.push(funcao);
}
