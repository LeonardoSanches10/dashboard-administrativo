// =============================================================
// tabelas.js
// Ranking de técnicos e lista de chamados com SLA estourado.
// Também mostra um aviso quando a fonte escolhida está vazia.
// =============================================================

function linhaTecnico(t) {
  const sla = t.sla == null ? '—' : `
    <span class="barra-sla" aria-hidden="true"><span style="width:${Math.round(t.sla * 100)}%"></span></span>${formatoPorcento.format(t.sla)}`;
  return `
    <tr>
      <td>${escaparHtml(t.nome)}</td>
      <td class="numero">${t.resolvidos}</td>
      <td class="numero">${formatarHoras(t.tempoMedio)}</td>
      <td class="numero">${sla}</td>
      <td class="numero">${t.pendentes}</td>
    </tr>`;
}

function linhaEstourado(c) {
  return `
    <tr>
      <td>#${c.id}</td>
      <td>${escaparHtml(c.titulo)}</td>
      <td><span class="prioridade">${ROTULO_PRIORIDADE[c.prioridade]}</span></td>
      <td>${escaparHtml(c.tecnico || 'Não atribuído')}</td>
      <td class="numero"><span class="atraso">${formatarHoras(c.atrasoHoras)}</span></td>
    </tr>`;
}

aoAtualizar((chamados, periodos) => {
  // Fonte vazia: esconde o painel e explica o que fazer
  const vazio = chamados.length === 0;
  document.getElementById('aviso-vazio').hidden = !vazio;
  document.querySelectorAll('.indicadores, .grade-graficos').forEach((s) => (s.hidden = vazio));
  if (vazio) return;

  const ranking = rankingTecnicos(chamados, periodos.atual);
  document.getElementById('corpo-tecnicos').innerHTML = ranking.length
    ? ranking.map(linhaTecnico).join('')
    : '<tr><td colspan="5" class="vazio">Nenhum chamado com técnico atribuído.</td></tr>';

  const estourados = slaEstourados(chamados);
  document.getElementById('total-estourados').textContent = estourados.length
    ? (estourados.length === 1
      ? '1 chamado pendente já passou do prazo.'
      : `${estourados.length} chamados pendentes já passaram do prazo.${estourados.length > 10 ? ' Mostrando os 10 mais atrasados.' : ''}`)
    : 'Nenhum chamado pendente está fora do prazo. 🎉';
  document.getElementById('corpo-estourados').innerHTML = estourados.slice(0, 10).map(linhaEstourado).join('');
});
