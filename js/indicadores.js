// =============================================================
// indicadores.js
// Os 5 números do topo, cada um comparado com o período anterior.
// A cor da variação nunca vem sozinha: sempre tem seta + texto.
// =============================================================

// melhorQuando: 'alta' (subir é bom), 'baixa' (cair é bom) ou 'neutro'
const DEFINICAO_INDICADORES = [
  { chave: 'abertos', nome: 'Chamados abertos', formatar: (v) => formatoNumero.format(v), melhorQuando: 'neutro' },
  { chave: 'resolvidos', nome: 'Chamados resolvidos', formatar: (v) => formatoNumero.format(v), melhorQuando: 'alta' },
  { chave: 'tempoMedio', nome: 'Tempo médio de resolução', formatar: formatarHoras, melhorQuando: 'baixa' },
  { chave: 'sla', nome: 'SLA cumprido', formatar: (v) => (v == null ? '—' : formatoPorcento.format(v)), melhorQuando: 'alta', pontos: true },
];

function textoVariacao(def, atual, anterior, dias) {
  const comparacao = `vs. ${dias} dias anteriores`;
  if (atual == null || anterior == null || anterior === 0) return `<span>Sem base para comparar</span>`;

  // SLA compara em pontos percentuais (90% -> 92% = +2 p.p.); o resto em %
  const diferenca = def.pontos ? (atual - anterior) * 100 : ((atual - anterior) / anterior) * 100;
  const arredondada = Math.round(diferenca);
  if (arredondada === 0) return `<span class="neutro">= estável</span> ${comparacao}`;

  const subiu = arredondada > 0;
  const seta = subiu ? '▲' : '▼';
  const unidade = def.pontos ? ' p.p.' : '%';
  let classe = 'neutro';
  if (def.melhorQuando === 'alta') classe = subiu ? 'melhor' : 'pior';
  if (def.melhorQuando === 'baixa') classe = subiu ? 'pior' : 'melhor';

  const leitura = classe === 'melhor' ? ' (melhorou)' : classe === 'pior' ? ' (piorou)' : '';
  return `<span class="${classe}">${seta} ${Math.abs(arredondada)}${unidade}${leitura}</span> ${comparacao}`;
}

function cartaoIndicador(nome, valor, variacao) {
  return `
    <article class="indicador">
      <div class="nome">${nome}</div>
      <div class="valor">${valor}</div>
      <div class="variacao">${variacao}</div>
    </article>`;
}

aoAtualizar((chamados, periodos, dias) => {
  const container = document.getElementById('indicadores');
  const atual = calcularIndicadores(chamados, periodos.atual);
  const anterior = calcularIndicadores(chamados, periodos.anterior);

  const cartoes = DEFINICAO_INDICADORES.map((def) =>
    cartaoIndicador(def.nome, def.formatar(atual[def.chave]), textoVariacao(def, atual[def.chave], anterior[def.chave], dias))
  );

  // Backlog é uma foto de agora, não tem período para comparar
  const backlog = pendentes(chamados);
  const atrasados = slaEstourados(chamados).length;
  cartoes.push(cartaoIndicador(
    'Backlog (pendentes agora)',
    formatoNumero.format(backlog.length),
    atrasados ? `<span class="pior">⚠ ${atrasados} com SLA estourado</span>` : '<span class="melhor">✔ nenhum atrasado</span>'
  ));

  container.innerHTML = cartoes.join('');
});
