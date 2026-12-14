# 📊 Dashboard Administrativo · HelpDesk

Painel de indicadores para a gestão do suporte de TI: volume de chamados, tempo de resolução, cumprimento de **SLA** e desempenho de cada técnico.

É o complemento do meu [Sistema de Chamados](https://github.com/LeonardoSanches10/sistema-de-chamados). Os dois projetos usam as mesmas regras de SLA, e o painel consegue **ler os chamados reais** criados no HelpDesk.

🔗 **Demo:** https://leonardosanches10.github.io/dashboard-administrativo/

## ✨ Funcionalidades

- **Período** de 7, 30 ou 90 dias, sempre comparado com o período anterior de mesmo tamanho
- **Indicadores:** chamados abertos, resolvidos, tempo médio de resolução, % de SLA cumprido e backlog atual. A variação mostra seta, valor e se **melhorou ou piorou**, para não depender só da cor
- **Gráficos** (Chart.js):
  - abertos x resolvidos por dia, com linha vertical e tooltip que acompanham o mouse
  - chamados por categoria
  - SLA por prioridade (dentro x fora do prazo)
- **Ver dados em tabela** em cada gráfico, para acessibilidade. As tabelas continuam funcionando mesmo se o Chart.js não carregar
- **Desempenho por técnico:** resolvidos, tempo médio, % de SLA e fila atual
- **Chamados com SLA estourado:** os 10 pendentes mais atrasados
- **Duas fontes de dados:**
  - **Demonstração:** 180 dias simulados, com o selo "Dados simulados" visível
  - **Meu HelpDesk:** os chamados que você criou no Sistema de Chamados

## 🔗 Como os dois projetos se conectam

No GitHub Pages, os dois projetos ficam no mesmo domínio (`leonardosanches10.github.io`). Por isso eles compartilham o mesmo `localStorage`.

1. Abra o [Sistema de Chamados](https://leonardosanches10.github.io/sistema-de-chamados/) e crie ou resolva alguns chamados.
2. Abra o Dashboard e escolha a fonte **"Meu HelpDesk"**.
3. Com as duas abas abertas, o painel se atualiza sozinho (evento `storage`).

## 🛠️ Tecnologias

- HTML5, CSS3 (Grid) e JavaScript ES6+
- [Chart.js 4](https://www.chartjs.org/) via CDN, com um plugin próprio para a linha vertical do gráfico
- `Intl.NumberFormat` para os números em português (1.096, 17,2 h, 92%)
- Gerador de números aleatórios **com semente** (mulberry32): os dados simulados saem sempre iguais
- Paleta de cores **segura para daltonismo**. Verde e vermelho ficam reservados para "dentro/fora do SLA" e aparecem sempre com o nome junto

## 🧩 Arquitetura

| Arquivo | Responsabilidade |
|---|---|
| `js/dados.js` | Fontes de dados: leitura do HelpDesk e gerador da demonstração |
| `js/metricas.js` | **Só cálculos** (funções puras): indicadores, série diária, SLA, ranking |
| `js/indicadores.js` | Cartões do topo com a comparação entre períodos |
| `js/graficos.js` | Gráficos do Chart.js e as tabelas de cada um |
| `js/tabelas.js` | Ranking de técnicos e lista de atrasados |
| `js/app.js` | Estado (período e fonte), eventos e atualização |

Cada parte do painel se registra com `aoAtualizar(funcao)`. Quando o período ou a fonte mudam, o `app.js` chama todas. Assim, uma parte nova entra no painel sem mexer nas outras.

As métricas não mexem na tela. Elas recebem chamados e devolvem números, o que deixa fácil testar e reaproveitar numa API no futuro.

## 🚀 Como rodar

Baixe o projeto e abra o `index.html` no navegador. Os gráficos precisam de internet para carregar o Chart.js; sem internet, as tabelas continuam funcionando.

```bash
git clone https://github.com/LeonardoSanches10/dashboard-administrativo.git
```

## 🔮 Próximos passos

- [ ] Buscar os dados de uma API REST (Node.js + MySQL) junto com o Sistema de Chamados
- [ ] Filtro por técnico e por setor
- [ ] Exportar o relatório em PDF
- [ ] Modo escuro

---

Feito por **Leonardo Sanches** · [LinkedIn](https://www.linkedin.com/in/leonardo-sanches-a6277a215/) · [GitHub](https://github.com/LeonardoSanches10)
