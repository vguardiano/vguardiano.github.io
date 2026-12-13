# Mini-spec: modelos 2 e 3 do protótipo, e tema claro/escuro (modo rápido)

Status: aprovada e implementada · 12/12/2026

## O quê e por quê
Mais dois modelos do site ideal do PETI, para a equipe e a coordenação compararem três jeitos de navegar.
- **Mesmo conteúdo nos três modelos:** papéis, telas, dados fictícios e notas para os devs (RF e specs).
- **O que muda:** a forma de navegar e de mostrar as coisas.

## Pastas (todas fora do git)
```
peti-app/prototipos/                <- no .git/info/exclude
  index.html                        <- página para escolher e comparar os 3 modelos
  modelo-1/  (o protótipo atual, movido de prototipo/)
  modelo-2/  Caderno (substituiu "Celular primeiro" em 12/12)
  modelo-3/  Gestão compacta
```
- A pasta `prototipo/` atual é **movida**, não copiada.
- Cada modelo abre sozinho, com dois cliques no `index.html` dele.

## Modelo 2: Caderno (desde 12/12)
Substituiu o "Celular primeiro" a pedido do usuário: um estilo próprio, que não fosse só para celular.
- **Ideia:** uma mesa de estudo. A folha (papel creme) fica no centro, sobre a "mesa", com uma linha de margem à esquerda como num caderno.
- **Navegação:** abas de caderno no topo da folha, com o nome do grupo em itálico entre elas. No celular, as abas rolam para o lado e a folha ocupa a tela.
- **Leitura:** títulos grandes em serifa com fio duplo embaixo; tabelas e listas como folha pautada (sem caixas); fichas com a cor da disciplina na margem esquerda; números grandes na cor da tinta.
- **Tela de entrar:** a capa do caderno (azul-tinta) ao lado da primeira folha.
- **Pensado para:** aluno e professor, no computador ou no celular.
- **Tema escuro:** "mesa à noite", com papel escuro e tinta azul-clara.

## Modelo 3: Gestão compacta
- **Densidade:** visual denso, com tabelas compactas, cabeçalho fixo e linhas de 36 px.
- **Navegação:** menu lateral estreito, busca global no topo e atalhos de teclado. "?" mostra os atalhos; Ctrl+Enter salva e vai para o próximo na correção.
- **Ações em massa:** seleção de várias linhas (reenviar links, migrar, aceitar justificativas).
- **Pensado para:** o admin, o prof. de avaliações e a correção em volume.
- **Para o aluno:** as mesmas telas, também compactas.

## Tema claro e escuro (nos três modelos)
- **Botão no topo:** alterna "Claro" e "Escuro".
- **Primeira visita:** segue o tema do sistema. Depois, a escolha fica guardada no navegador.
- **Leitura:** todas as telas, inclusive selos, avisos, tabelas e notas para os devs, ficam legíveis nos dois temas.

## Visual (vale para os três)
- **Estilo:** sóbrio, sem gradientes, sem emojis e sem ícones decorativos.
- **Identidade de cada modelo:**
  - modelo 1: serifa clássica e verde-petróleo;
  - modelo 2: serifa em itálico, papel creme e azul-tinta;
  - modelo 3: fonte do sistema compacta e cinza-grafite com uma cor de destaque.
- **Fontes:** só do sistema, porque os modelos funcionam sem internet.

## Fora do escopo
- Mudar o código do PETI.
- Salvar dados de verdade.
- Commits.

## Pronto quando
- [x] `prototipos/index.html` abre e leva aos três modelos, com uma tabela de comparação.
- [x] Os modelos 2 e 3 têm as mesmas 45 telas do modelo 1, por papel, com "Mostrar notas".
- [x] O tema claro e escuro funciona nos três modelos e na página de escolha, e é lembrado depois de recarregar (conferido no Chrome).
- [x] Nenhuma das 135 telas (45 × 3) dá erro de JavaScript no Chrome. Capturas conferidas em 360 px, 390 px e 1280 a 1400 px.
- [x] O `git status` não mostra `prototipos/`.
- [ ] Firefox: ainda não conferido.

## Como está organizado
- `app.js` e `estilo.css` são **iguais nos três modelos** (a base). O que muda está no atributo `data-modelo` do `index.html` e no `modelo.css` dos modelos 2 e 3.
- Ao mudar uma tela, mude o `app.js` do modelo 1 e copie para `modelo-2/` e `modelo-3/`.
- Modelo 2: abas de caderno no topo (montadas em `casca()` do `app.js`) e todo o visual em `modelo-2/modelo.css`. O código antigo do "celular primeiro" (barra embaixo, folha "Mais", tabela que vira cartão) foi retirado do `app.js`.
- Modelo 3: busca no topo (`/`), atalhos (`?` mostra a lista; Alt + 1 a 9, N, T, Ctrl + Enter), seleção de várias linhas com barra de ações em massa.
