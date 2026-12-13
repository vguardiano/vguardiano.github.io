# Mini-spec: protótipo visual do PETI (modo rápido)

Status: aprovada e implementada em 12/12/2026

## O quê e por quê
Um site **de mentira**, que abre direto do arquivo (`index.html`, sem servidor e sem internet). Ele mostra como o PETI deveria ser **no mundo ideal**, já com tudo o que os RF e as specs das semanas 2 e 3 pedem. Serve para mostrar aos devs o que pedir: cada tela traz anotações com os RF, as specs e o que muda em relação ao site atual.

Nada é salvo e nada vai para o servidor. Os botões só navegam ou mostram o resultado esperado.

## Para quem
Para os 4 devs e para a coordenação, que clicam e entendem a experiência pretendida para cada papel.

## Telas (por papel, com troca de papel no topo)

| Papel | Telas | RF / specs |
|---|---|---|
| **Todos** | Entrar e primeiro acesso; sininho de notificações; seletor de papel | RF-01, RF-23, RF-25 · 033, 053, 069 |
| **Aluno** | Início com cartões das disciplinas, prazos da semana e avisos · Página da disciplina (mural, atividades por semana, conteúdo) · Minhas aulas em grade e detalhe da aula (título, vídeo, materiais) · Avaliações disponíveis com filtro de situação · Fazer prova numa página (progresso e prazo) · Entrega em PDF com comprovante · Boletim por disciplina com "baixar PDF" · Frequência e pedido de justificativa | RF-18, RF-19, RF-20, RF-26, RF-30, RF-35, RF-36, RF-37, RF-40 · 047, 048, 055, 059, 063, 067, 071, 075 |
| **Prof. de disciplina e monitor** | Painel com as disciplinas, aulas de hoje e alunos em alerta · Mural da oferta (postar, editar, avisos automáticos) · Grade de aulas e remarcar olhando a agenda dos alunos · Editar aula com arquivos relacionados, um por um · Visão do monitor (só as ofertas que ele monitora) | RF-07, RF-09, RF-20, RF-26, RF-27, RF-30 · 016, 037, 039, 041, 043, 060, 064, 068, 069, 072 |
| **Prof. de avaliações** | Painel com pendências por disciplina e contador · Banco de questões com filtros, versões e pedido ao admin · Montar prova (do banco, reordenar, soma 100, modo de resposta) · Correção única (respostas online e PDFs, nota e comentário) · Liberar gabarito, gravar notas e "Recalcular?" com prévia | RF-12, RF-14, RF-16, RF-32, RF-33, RF-34 · 014, 024, 028, 034, 038, 042, 046, 054, 058, 062, 074 |
| **Admin e prof. de trilha** | Painel com números da trilha e pendências · Pessoas e papéis · Importar planilha com prévia · Migrar alunos de trilha · Monitores e permissões (delegação) · Pedidos de questão · Log de ações · Pesos e exportação de notas · Trilha com semanas e recesso opcional | RF-02, RF-03, RF-04, RF-05, RF-06, RF-18, RF-22, RF-32 · 008, 029, 032, 040, 044, 045, 050, 057, 061, 065, 073, 076 |

## Como vai ser
- **Visual:** identidade nova e sóbria, de cara institucional e escolar:
  - títulos em serifa clássica, texto em fonte do sistema, uma cor forte e muito branco;
  - sem gradientes, sem emojis e sem ícones decorativos;
  - telas com hierarquia clara: o que fazer agora vem primeiro.
- **Offline de verdade:** só fontes do sistema e nenhum arquivo de fora.
- **Anotações para os devs:** botão "Mostrar notas" no topo. Ele marca na tela os pontos numerados, com RF, spec e o que muda.
- **Dados fictícios e coerentes:** trilha "Curso de Verão NES 2027", Turma A, disciplinas de Matemática e Computação. Um aviso discreto diz que são fictícios.
- **Funciona no celular:** a tela do aluno é pensada primeiro para o celular.
- **Arquivos:** `prototipos/modelo-1/index.html`, `estilo.css`, `app.js` e esta mini-spec (a pasta antiga `prototipo/` virou `prototipos/modelo-1/` em 12/12).

## Fora do escopo
- Qualquer mudança no código do PETI.
- Login real, banco, envio de arquivo de verdade.
- Commits: a pasta está no `.git/info/exclude`.
- Decisões que ainda são do time:
  - dados do cadastro: o protótipo mostra só nome, e-mail e trilha, como hoje, e marca isso como "a decidir";
  - 2 ou 3 modos de resposta: o protótipo mostra os 3 e marca o terceiro como "a decidir".

## Pronto quando
- [x] `index.html` abre com dois cliques, sem internet, no Chrome (conferido). Firefox: ainda não conferido.
- [x] Cada papel da tabela tem todas as suas telas, navegáveis pelo menu e pelos botões.
- [x] "Mostrar notas" aparece em todas as telas, com RF e spec corretos.
- [x] Nenhuma tela quebra em 360 px de largura.
- [x] O `git status` do projeto não mostra a pasta `prototipos/`.

## Correção (modo rápido) · 12/12/2026
- **Problema:** em telas largas, o conteúdo ficava colado ao menu lateral e sobrava um espaço vazio grande à direita. A causa era o `max-width:1180px` do `.conteudo` sem centralização.
- **Correção:** `.conteudo` ganhou `width:100%;margin:0 auto`. O conteúdo continua com no máximo 1180px e fica centralizado na área ao lado do menu, com margens iguais dos dois lados.
- **Pronto quando:** em telas largas, a margem à esquerda é igual à da direita; em telas estreitas e no celular, nada muda.
