// =============================================================
// dados.js
// De onde vêm os chamados:
//  - "helpdesk": os chamados reais criados no Sistema de Chamados.
//    No GitHub Pages os dois projetos ficam no mesmo domínio,
//    então compartilham o mesmo localStorage.
//  - "demonstracao": 180 dias de chamados simulados, gerados
//    sempre iguais (semente fixa) para o painel ter volume.
// =============================================================

const CHAVE_HELPDESK = 'helpdesk:chamados';

function lerHelpdesk() {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_HELPDESK));
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

// Gerador de números aleatórios com semente (mulberry32):
// a mesma semente gera sempre a mesma sequência.
function criarAleatorio(semente) {
  return function () {
    semente = (semente + 0x6D2B79F5) | 0;
    let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sorteia uma chave respeitando os pesos, ex.: { baixa: 30, alta: 20 }
function sortear(aleatorio, pesos) {
  const total = Object.values(pesos).reduce((a, b) => a + b, 0);
  let x = aleatorio() * total;
  for (const [chave, peso] of Object.entries(pesos)) {
    x -= peso;
    if (x < 0) return chave;
  }
  return Object.keys(pesos)[0];
}

const TITULOS_POR_CATEGORIA = {
  'Acesso / Senha': ['Usuário bloqueado no ERP', 'Reset de senha do e-mail', 'Criar acesso para novo colaborador', 'Sem permissão na pasta da rede'],
  Software: ['Erro ao gerar relatório', 'Sistema lento ao emitir nota', 'Atualização do ERP travou', 'Planilha não abre'],
  Impressora: ['Impressora térmica sem imprimir', 'Etiqueta saindo cortada', 'Instalar driver de impressora', 'Impressora offline na rede'],
  Hardware: ['Monitor piscando', 'Teclado com teclas falhando', 'Computador não liga', 'Leitor de código de barras sem funcionar'],
  Rede: ['Setor sem internet', 'Wi-Fi caindo toda hora', 'Ponto de rede sem sinal', 'VPN não conecta'],
  Outros: ['Dúvida sobre o sistema', 'Trocar ramal de lugar', 'Configurar celular corporativo'],
};

const SETORES = ['Financeiro', 'Comercial', 'Expedição', 'Faturamento', 'RH', 'Almoxarifado', 'Recepção'];

// Técnicos com "estilos" diferentes, para o ranking ter o que mostrar
const PERFIL_TECNICO = {
  'Leonardo Sanches': { peso: 40, velocidade: 0.85 },
  'Ana Souza': { peso: 35, velocidade: 0.95 },
  'Carlos Lima': { peso: 25, velocidade: 1.25 },
};

function gerarDemonstracao(dias = 180) {
  const aleatorio = criarAleatorio(2026);
  const agora = Date.now();
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const chamados = [];
  let id = 5001;

  for (let d = dias - 1; d >= 0; d--) {
    const dia = new Date(hoje.getTime() - d * UM_DIA);
    const fimDeSemana = dia.getDay() === 0 || dia.getDay() === 6;
    // Volume cresce um pouco ao longo do tempo (empresa crescendo)
    const crescimento = 1 + ((dias - d) / dias) * 0.35;
    const quantidade = Math.round((fimDeSemana ? 1 + aleatorio() * 2 : 4 + aleatorio() * 5) * crescimento);

    for (let i = 0; i < quantidade; i++) {
      const criado = dia.getTime() + (8 + aleatorio() * 10) * UMA_HORA; // horário comercial
      if (criado > agora) continue;

      const prioridade = sortear(aleatorio, { baixa: 30, media: 40, alta: 20, critica: 10 });
      const categoria = sortear(aleatorio, { 'Acesso / Senha': 28, Software: 24, Impressora: 16, Hardware: 14, Rede: 10, Outros: 8 });
      const tecnico = sortear(aleatorio, Object.fromEntries(Object.entries(PERFIL_TECNICO).map(([n, p]) => [n, p.peso])));
      const titulos = TITULOS_POR_CATEGORIA[categoria];

      // Tempo de resolução: uma fração do SLA, maior para técnicos mais lentos.
      // Às vezes passa do prazo, como na vida real.
      const fator = (0.1 + aleatorio() * 1.0) * PERFIL_TECNICO[tecnico].velocidade;
      const esquecido = d < 30 && aleatorio() < 0.02; // alguns recentes ficam parados no backlog
      const resolvido = esquecido ? null : criado + SLA_HORAS[prioridade] * fator * UMA_HORA;
      const pendente = !resolvido || resolvido > agora;

      chamados.push({
        id: id++,
        titulo: titulos[Math.floor(aleatorio() * titulos.length)],
        solicitante: 'Colaborador',
        setor: SETORES[Math.floor(aleatorio() * SETORES.length)],
        categoria,
        prioridade,
        status: pendente ? (aleatorio() < 0.6 ? 'andamento' : 'aberto') : 'resolvido',
        tecnico,
        criadoEm: new Date(criado).toISOString(),
        resolvidoEm: pendente ? null : new Date(resolvido).toISOString(),
      });
    }
  }
  return chamados;
}

const FONTES = {
  demonstracao: { nome: 'Demonstração', simulado: true, carregar: () => gerarDemonstracao() },
  helpdesk: { nome: 'Meu HelpDesk', simulado: false, carregar: lerHelpdesk },
};
