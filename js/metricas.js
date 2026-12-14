// =============================================================
// metricas.js
// Só cálculos: recebe a lista de chamados e devolve números.
// Nenhuma função aqui mexe na tela, o que facilita testar.
// =============================================================

function noIntervalo(iso, inicio, fim) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= inicio && t < fim;
}

function horasDeResolucao(c) {
  return (new Date(c.resolvidoEm) - new Date(c.criadoEm)) / UMA_HORA;
}

function resolvidoDentroDoSla(c) {
  return horasDeResolucao(c) <= SLA_HORAS[c.prioridade];
}

// Período atual e o período anterior de mesmo tamanho (para comparar)
function intervalos(dias, agora = Date.now()) {
  return {
    atual: { inicio: agora - dias * UM_DIA, fim: agora + 1 },
    anterior: { inicio: agora - 2 * dias * UM_DIA, fim: agora - dias * UM_DIA },
  };
}

function abertosNoPeriodo(chamados, { inicio, fim }) {
  return chamados.filter((c) => noIntervalo(c.criadoEm, inicio, fim));
}

function resolvidosNoPeriodo(chamados, { inicio, fim }) {
  return chamados.filter((c) => c.status === 'resolvido' && noIntervalo(c.resolvidoEm, inicio, fim));
}

function pendentes(chamados) {
  return chamados.filter((c) => c.status !== 'resolvido');
}

function calcularIndicadores(chamados, periodo) {
  const resolvidos = resolvidosNoPeriodo(chamados, periodo);
  return {
    abertos: abertosNoPeriodo(chamados, periodo).length,
    resolvidos: resolvidos.length,
    tempoMedio: media(resolvidos.map(horasDeResolucao)),
    sla: resolvidos.length ? resolvidos.filter(resolvidoDentroDoSla).length / resolvidos.length : null,
  };
}

// Um ponto por dia: quantos abriram e quantos foram resolvidos
function serieDiaria(chamados, dias, agora = Date.now()) {
  const pontos = new Map();
  const hoje = new Date(agora);
  hoje.setHours(0, 0, 0, 0);

  for (let d = dias - 1; d >= 0; d--) {
    const dia = new Date(hoje.getTime() - d * UM_DIA);
    pontos.set(chaveDoDia(dia), { data: dia, abertos: 0, resolvidos: 0 });
  }
  for (const c of chamados) {
    const abertura = pontos.get(chaveDoDia(c.criadoEm));
    if (abertura) abertura.abertos++;
    if (c.resolvidoEm) {
      const resolucao = pontos.get(chaveDoDia(c.resolvidoEm));
      if (resolucao) resolucao.resolvidos++;
    }
  }
  return [...pontos.values()];
}

function contarPorCategoria(chamados, periodo) {
  const contagem = {};
  for (const c of abertosNoPeriodo(chamados, periodo)) {
    contagem[c.categoria] = (contagem[c.categoria] || 0) + 1;
  }
  return Object.entries(contagem)
    .map(([categoria, total]) => ({ categoria, total }))
    .sort((a, b) => b.total - a.total);
}

function slaPorPrioridade(chamados, periodo) {
  const resolvidos = resolvidosNoPeriodo(chamados, periodo);
  return PRIORIDADES.map((prioridade) => {
    const daPrioridade = resolvidos.filter((c) => c.prioridade === prioridade);
    const dentro = daPrioridade.filter(resolvidoDentroDoSla).length;
    return { prioridade, dentro, fora: daPrioridade.length - dentro, total: daPrioridade.length };
  });
}

function rankingTecnicos(chamados, periodo) {
  const resolvidos = resolvidosNoPeriodo(chamados, periodo);
  const nomes = [...new Set(chamados.map((c) => c.tecnico).filter(Boolean))];

  return nomes.map((nome) => {
    const meus = resolvidos.filter((c) => c.tecnico === nome);
    return {
      nome,
      resolvidos: meus.length,
      tempoMedio: media(meus.map(horasDeResolucao)),
      sla: meus.length ? meus.filter(resolvidoDentroDoSla).length / meus.length : null,
      pendentes: pendentes(chamados).filter((c) => c.tecnico === nome).length,
    };
  }).sort((a, b) => b.resolvidos - a.resolvidos);
}

// Pendentes que já passaram do prazo, do mais atrasado para o menos
function slaEstourados(chamados, agora = Date.now()) {
  return pendentes(chamados)
    .map((c) => ({ ...c, atrasoHoras: (agora - new Date(c.criadoEm)) / UMA_HORA - SLA_HORAS[c.prioridade] }))
    .filter((c) => c.atrasoHoras > 0)
    .sort((a, b) => b.atrasoHoras - a.atrasoHoras);
}
