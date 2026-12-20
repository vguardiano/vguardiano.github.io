# Olimpo · protótipo 7

Abra [o mapa de telas](index.html#/mapa). Clique em uma miniatura para abrir a tela com o perfil e o cenário dela. Use **Entrar como**, na faixa superior, para experimentar ações de outros perfis sobre a mesma turma. O menu da conta permite alternar os papéis associados à mesma pessoa.

O cenário é maio de 2027 em uma turma fictícia. Cadastros, chamadas, respostas e notificações da demonstração ficam neste navegador. A faixa superior permite reiniciar os exemplos. As integrações com serviços externos partem de dados fictícios.

## Percursos para revisar com a equipe

- **Chamada**. Entre como Helena, abra a aula de Álgebra da semana 13 e registre a presença da turma. Entre como Lucas para ver a falta e a notificação.
- **Avaliações**. Explore a montagem e a fila de correção como professora, depois abra o boletim, o histórico de respostas e a revisão de erros como aluno.
- **Atendimento**. Abra Falar com a equipe como Lucas, selecione um assunto e envie o pedido. Troque para o perfil responsável e registre uma resposta. Confira o retorno no histórico e no sininho como aluno.
- **Gestão**. Como Paulo, abra a ficha de um aluno e o acompanhamento da trilha. Como Sônia, experimente cadastro, importação, mudança de trilha e o encerramento de ano.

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
