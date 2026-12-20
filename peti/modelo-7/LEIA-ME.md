# Olimpo · protótipo 7

Abra [o mapa de telas](index.html#/mapa). Clique em uma miniatura para abrir a tela com o perfil e o cenário dela. Na entrada, digite só o **primeiro nome** (lucas, julia, helena, paulo, marta, sonia) com qualquer senha, ou use **Entrar como**, na faixa escura do alto. O botão com o seu nome, no rodapé do menu, permite alternar os papéis da mesma pessoa.

Para abrir uma tela já com a pessoa e o tema: `index.html?s=lucas.aluno&tema=escuro#/boletim`.

O cenário é maio de 2027 em uma turma fictícia. Cadastros, chamadas, respostas e notificações da demonstração ficam neste navegador. A faixa superior permite reiniciar os exemplos. As integrações com serviços externos partem de dados fictícios.

## Percursos para revisar com a equipe

- **Chamada**. Entre como Helena, abra a aula de Álgebra da semana 13 e registre a presença da turma. Entre como Lucas para ver a falta e a notificação.
- **Avaliações**. Explore a montagem e a fila de correção como professora, depois abra o boletim, o histórico de respostas e a revisão de erros como aluno.
- **Atendimento**. Abra Falar com a equipe como Lucas, selecione um assunto e envie o pedido. Troque para o perfil responsável e registre uma resposta. Confira o retorno no histórico e no sininho como aluno.
- **Gestão**. Como Paulo, abra a ficha de um aluno e o acompanhamento da trilha. Como Sônia, experimente cadastro, importação, mudança de trilha e o encerramento de ano.

## O que mudou na revisão da spec 149

- Links sem sublinhado (só a cor e o peso); sublinhado só na classe `link-texto`, para frase corrida.
- Menu lateral fixo, sem item marcado pela página; busca e notificações no alto, conta, trocar perfil e tema no rodapé. A barra de cima do app não existe mais.
- Selos com um vocabulário só (`SELO_FRASES` em `js/nucleo.js`): o mesmo texto tem sempre a mesma cor. O que está normal fica quieto (ponto verde e texto); só o que pede olhar ganha fundo.
- Calendário igual ao do site (`css/calendario.css` e `js/calendario.js` são cópias de `static/`).
- Termos do aluno (não enviado, em análise, aceito; recusa com motivo) e Medalhas na ficha. Olimpíadas saiu.
- Prova em PDF com o visualizador (`visorPdf`) no aluno, na montagem e na correção.
- Pares de telas com a mesma faixa de abas: Frequência e Justificativas, Notas e Relatórios, Mensagens e Famílias.

## Referência para implementar no Peti-App

Abra o [guia visual navegável](index.html#/guia). As abas trazem exemplos de paleta, hierarquia de texto, formulários, cartões, tabelas, listas, menus, confirmações e avisos. No código do Peti-App, use `docs/design.md`, `docs/tema.md` e `docs/guia-componentes.html` para consultar as classes, as variáveis de marca e os exemplos de HTML.

| Onde padronizar primeiro | Contrato visual |
| --- | --- |
| Cadastro, conta, avaliação e justificativa | Use a classe `campo`, com rótulo associado ao controle e ajuda ou erro junto ao campo. Posicione as ações de salvar e cancelar de forma consistente. |
| Alunos, pessoas, frequência e correção | Use `tabela` para comparar colunas e `lista-itens` para avisos e materiais. Mantenha os rótulos legíveis e a ação junto ao item no celular. |
| Agenda, disciplinas, boletim e painéis | Use `cartao` para uma unidade de conteúdo. Quando todo o cartão abre um destino, dê ao seu título um link e mantenha foco pelo teclado. |
| Mensagens, fila de trabalho e menu | Use pendências para o que espera uma ação do perfil atual, sininho para eventos e aviso breve depois de salvar. O menu da conta dá acesso à troca de perfil. |
| Exclusão de dados e formulários curtos | Use um diálogo com título, consequência e ações. Peça uma segunda confirmação para exclusão permanente. |

Comece com os componentes de `static/css/sistema.css` e `static/css/gestao.css`. A identidade parte de `static/tema/nes/tema.json`. As peças novas em `css/prototipo.css` são propostas para reaproveitar no Peti-App. Os fluxos de exemplo ajudam a discutir as decisões com a equipe. Confira regras, permissões, validações e persistência no `SPECIFICATION.md` ao implementar no Django.
