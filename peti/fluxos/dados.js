"use strict";

window.PetiDemo = (() => {
    const locais = {
        raciocinio: { nome: "Raciocínio lógico", trilha: "Fundamentos 2027", cor: "lima", sigla: "RL" },
        algoritmos: { nome: "Algoritmos", trilha: "Fundamentos 2027", cor: "uva", sigla: "AL" },
        fundamentos: { nome: "Fundamentos 2027", trilha: "Trilha · Turma de janeiro", cor: "lima", sigla: "F" },
        oficinas: { nome: "Oficinas 2027", trilha: "Trilha · Turma de fevereiro", cor: "uva", sigla: "O" },
    };

    const papeis = {
        aluno: { nome: "Aluno", pessoa: "Rafa", objetivo: "Organize seu estudo", locais: ["raciocinio", "algoritmos"] },
        disciplina: { nome: "Professor de disciplina", pessoa: "Lia", objetivo: "Prepare e acompanhe as aulas", locais: ["raciocinio", "algoritmos"] },
        avaliacoes: { nome: "Professor de avaliações", pessoa: "Davi", objetivo: "Conduza as avaliações", locais: ["raciocinio", "algoritmos"] },
        trilha: { nome: "Professor de trilha", pessoa: "Nina", objetivo: "Acompanhe o andamento da trilha", locais: ["fundamentos", "oficinas"] },
        admin: { nome: "Administrador", pessoa: "Alex", objetivo: "Cuide da operação do PETI", locais: ["fundamentos", "oficinas"] },
    };

    function item(id, local, grupo, quando, tipo, titulo, resumo, opcoes = {}) {
        return { id, local, grupo, quando, tipo, titulo, resumo, ...opcoes };
    }

    const tarefas = {
        aluno: [
            item("entrar", "raciocinio", "hoje", "Agora · 14h", "Aula ao vivo", "Princípio da indução", "A janela de entrada está aberta. Sua presença é registrada ao entrar.", {
                botao: "Entrar na aula", rf: "RF-28 · RF-37", resultado: "Presença registrada na demonstração.",
                etapas: [{ texto: "A entrada abre a sala e registra sua presença nesta aula.", enviar: "Simular entrada" }],
            }),
            item("lista", "raciocinio", "hoje", "Hoje · 21h", "Lista de exercícios", "Estratégias de demonstração", "Duas questões. O horário de entrega já considera seu prazo individual.", {
                botao: "Responder lista", rf: "RF-35 · RF-36", resultado: "Lista respondida. A dissertativa aguarda correção.",
                apos: "espera",
                etapas: [
                    { titulo: "Questão 1 de 2", texto: "Qual valor satisfaz a equação 2x + 3 = 11?", enviar: "Salvar e ir à próxima", campos: [{ nome: "alternativa", rotulo: "Escolha uma alternativa", tipo: "radio", opcoes: ["x = 3", "x = 4", "x = 7"], obrigatorio: true }] },
                    { titulo: "Questão 2 de 2", texto: "Explique como você chegou ao valor de x.", enviar: "Salvar última resposta", campos: [{ nome: "resposta", rotulo: "Sua explicação", tipo: "textarea", obrigatorio: true }] },
                ],
            }),
            item("pdf", "algoritmos", "semana", "Sex · 18h", "Simulado em PDF", "Ordenação e busca", "Enunciado e resposta em PDF. A entrega fica vinculada à sua avaliação.", {
                botao: "Abrir entrega", rf: "RF-12 · RF-36", resultado: "Entrega registrada na demonstração. Aguarda correção.", apos: "espera",
                etapas: [{ texto: "Enunciado de exemplo: descreva como ordenar uma lista de oito números e indique como verificou a resposta. Selecione um PDF fictício para simular a entrega.", campos: [{ nome: "pdf", rotulo: "PDF da resposta", tipo: "file", aceitar: ".pdf", obrigatorio: true }], enviar: "Entregar PDF" }],
            }),
            item("justificar", "algoritmos", "semana", "Aula de segunda-feira", "Frequência", "Falta em Introdução a algoritmos", "Envie o motivo da falta para revisão.", {
                botao: "Justificar falta", rf: "RF-19 · RF-30", resultado: "Justificativa enviada. A decisão aparece nesta tarefa.", apos: "espera",
                etapas: [{ texto: "O professor de avaliações ou o administrador pode revisar sua solicitação.", campos: [{ nome: "motivo", rotulo: "Motivo da falta", tipo: "textarea", obrigatorio: true }], enviar: "Enviar justificativa" }],
            }),
            item("boletim", "algoritmos", "hoje", "Publicado · ontem", "Boletim", "Resultado de Lógica de programação", "O resultado foi liberado e está disponível no boletim.", {
                botao: "Ver nota", rf: "RF-18 · RF-33", estado: "feita", detalhe: "Lógica de programação · 8,0 / 10 · 80% de aproveitamento. O gabarito está liberado.",
            }),
            item("apoio", "raciocinio", "depois", "Seg · 14h", "Próxima aula", "Invariantes", "O roteiro e os materiais de preparação estão disponíveis.", {
                botao: "Ver roteiro", rf: "RF-09 · RF-37", leitura: true, detalhe: "Roteiro da próxima aula: compare o que muda e o que se mantém a cada passo de um algoritmo. Leve um exemplo para discutir em aula.",
            }),
            item("aviso", "algoritmos", "hoje", "Hoje · 10h", "Mural", "Novo material de busca binária", "O professor publicou um roteiro para a próxima aula.", {
                botao: "Ler aviso", rf: "RF-20", leitura: true, detalhe: "Para a próxima aula, tente encontrar um número em uma lista ordenada comparando primeiro com o elemento do meio. Traga os passos que você usou.",
            }),
        ],
        disciplina: [
            item("abrir", "raciocinio", "hoje", "Agora · 14h", "Aula ao vivo", "Abrir Princípio da indução", "A aula começa em instantes. Registre a abertura dentro da janela.", {
                botao: "Abrir aula", rf: "RF-29", resultado: "Abertura da aula registrada.",
                etapas: [{ texto: "A janela de abertura está ativa para esta aula de exemplo.", enviar: "Simular abertura" }],
            }),
            item("material", "raciocinio", "semana", "Antes de segunda", "Conteúdo", "Preparar material de Invariantes", "Adicione um roteiro à aula. O item aparece no conteúdo da turma.", {
                botao: "Adicionar material", rf: "RF-09 · RF-37", resultado: "Material publicado na aula de exemplo.",
                etapas: [{ campos: [{ nome: "titulo", rotulo: "Título do material", tipo: "text", obrigatorio: true }, { nome: "texto", rotulo: "Texto do roteiro", tipo: "textarea", obrigatorio: true }], enviar: "Publicar material" }],
            }),
            item("remarcar", "algoritmos", "semana", "Sex · 10h", "Agenda", "Reagendar Análise de algoritmos", "Escolha um horário e confira o impacto na agenda da trilha.", {
                botao: "Reagendar aula", rf: "RF-27", resultado: "Novo horário confirmado. O aviso à administração foi simulado.",
                etapas: [
                    { campos: [{ nome: "horario", rotulo: "Novo horário", tipo: "select", opcoes: ["Sex · 13h–14h", "Sex · 15h–16h"], obrigatorio: true }], enviar: "Ver impacto" },
                    { titulo: "Confirme a mudança", texto: "O horário selecionado está livre neste cenário. A abertura anterior será descartada caso exista.", mostrar: "horario", enviar: "Confirmar reagendamento" },
                ],
            }),
            item("alertas", "algoritmos", "hoje", "Atualizado · hoje", "Frequência", "Consultar alunos em alerta", "Confira quem caiu abaixo da frequência exigida na disciplina.", {
                botao: "Ver frequência", rf: "RF-30", leitura: true, detalhe: "Jo · 60% (3 de 5 aulas). Mara · 67% (4 de 6 aulas). A frequência exigida nesta trilha de exemplo é 75%.",
            }),
            item("postar", "algoritmos", "depois", "Próxima semana", "Mural", "Publicar aviso na oferta", "Envie um aviso para os alunos de Algoritmos.", {
                botao: "Escrever aviso", rf: "RF-20", resultado: "Aviso publicado no mural de exemplo.",
                etapas: [{ campos: [{ nome: "titulo", rotulo: "Título", tipo: "text", obrigatorio: true }, { nome: "mensagem", rotulo: "Mensagem", tipo: "textarea", obrigatorio: true }], enviar: "Publicar aviso" }],
            }),
        ],
        avaliacoes: [
            item("corrigir", "raciocinio", "hoje", "Recebida · hoje", "Correção", "Corrigir uma resposta de Jo", "Revise a solução de Estratégias de demonstração e atribua uma nota.", {
                botao: "Corrigir resposta", rf: "RF-14 · RF-16", resultado: "Nota registrada na demonstração.",
                etapas: [{ texto: "Questão: resolva 2x + 3 = 11. Resposta de Jo: subtraí 3, obtive 2x = 8 e dividi por 2. Valor da questão: 10 pontos.", campos: [{ nome: "nota", rotulo: "Nota de 0 a 10", tipo: "number", maximo: 10, obrigatorio: true }], enviar: "Salvar correção" }],
            }),
            item("revisar-falta", "algoritmos", "hoje", "Recebida · hoje", "Justificativa", "Revisar a justificativa de Mara", "Consulte a solicitação e registre a decisão no seu escopo.", {
                botao: "Revisar pedido", rf: "RF-19", resultado: "Decisão registrada na demonstração.",
                etapas: [{ texto: "Aula: Introdução a algoritmos. Motivo informado: compromisso de saúde no horário da aula.", campos: [{ nome: "decisao", rotulo: "Decisão", tipo: "radio", opcoes: ["Aprovar", "Rejeitar"], obrigatorio: true }, { nome: "observacao", rotulo: "Observação opcional", tipo: "textarea" }], enviar: "Registrar decisão" }],
            }),
            item("gabarito", "raciocinio", "semana", "Avaliação encerrada", "Resultados", "Liberar gabarito de Argumentação", "Confira o que os alunos poderão consultar antes de liberar.", {
                botao: "Revisar liberação", rf: "RF-18 · RF-33", resultado: "Gabarito liberado na demonstração.",
                etapas: [{ texto: "Após a liberação, os alunos desta avaliação podem consultar o gabarito. Nas questões dissertativas, o resultado individual depende da conclusão da correção.", enviar: "Confirmar liberação" }],
            }),
            item("excecao", "algoritmos", "depois", "Próximo simulado", "Prazo individual", "Ajustar horário de um aluno", "Configure uma janela dentro do limite da avaliação.", {
                botao: "Ajustar prazo", rf: "RF-35", resultado: "Prazo individual ajustado na demonstração.",
                etapas: [{ texto: "Rafa tem indicação para horário especial neste cenário.", campos: [{ nome: "janela", rotulo: "Janela autorizada", tipo: "select", opcoes: ["Sex · 14h–20h", "Sáb · 9h–15h"], obrigatorio: true }], enviar: "Salvar prazo" }],
            }),
        ],
        trilha: [
            item("grade", "fundamentos", "hoje", "Semana atual", "Grade", "Completar o plano da próxima aula", "Atualize o tema e a descrição que serão usados na grade da trilha.", {
                botao: "Editar plano da aula", rf: "RF-07", resultado: "Plano da aula atualizado na grade de exemplo.",
                etapas: [{ campos: [{ nome: "tema", rotulo: "Tema da aula", tipo: "text", obrigatorio: true }, { nome: "descricao", rotulo: "Descrição", tipo: "textarea", obrigatorio: true }], enviar: "Salvar plano" }],
            }),
            item("aviso-geral", "fundamentos", "semana", "Esta semana", "Mural", "Avisar sobre a semana de simulado", "Publique uma mensagem geral aos alunos desta trilha.", {
                botao: "Publicar aviso geral", rf: "RF-20 · RF-26", resultado: "Aviso publicado na trilha de exemplo.",
                etapas: [{ campos: [{ nome: "titulo", rotulo: "Título do aviso", tipo: "text", obrigatorio: true }, { nome: "mensagem", rotulo: "Mensagem", tipo: "textarea", obrigatorio: true }], enviar: "Publicar aviso" }],
            }),
            item("agenda-trilha", "oficinas", "depois", "Próxima semana", "Grade", "Consultar as datas da próxima oficina", "Confira a sequência das aulas na trilha que você acompanha.", {
                botao: "Ver programação", rf: "RF-07 · RF-26", leitura: true, detalhe: "Segunda · 10h — Oficina de estratégias. Quinta · 10h — Resolução orientada. Consulte cada disciplina pela grade da trilha.",
            }),
        ],
        admin: [
            item("alerta", "fundamentos", "hoje", "Recebido · hoje", "Notificação", "Verificar aula sem abertura", "A aula de Análise de algoritmos gerou um alerta após a janela de abertura.", {
                botao: "Ver notificação", rf: "RF-25 · RF-29", resultado: "Notificação marcada como lida.",
                etapas: [{ texto: "Aula de exemplo às 10h. Nenhum professor atribuído registrou a abertura durante a janela.", enviar: "Marcar como lida" }],
            }),
            item("importar", "fundamentos", "semana", "Próxima turma", "Pessoas", "Importar alunos da planilha", "Confira a prévia e o destino antes de aplicar a importação.", {
                botao: "Conferir importação", rf: "RF-04 · RF-05", resultado: "Importação simulada. O resultado seria registrado no log.",
                etapas: [
                    { texto: "A planilha de exemplo tem 2 contas novas e 1 conta já cadastrada. Escolha o destino das novas matrículas.", campos: [{ nome: "destino", rotulo: "Trilha de destino", tipo: "select", opcoes: ["Fundamentos 2027", "Oficinas 2027"], obrigatorio: true }], enviar: "Revisar prévia" },
                    { titulo: "Confira antes de importar", texto: "Serão criadas duas contas com matrícula na trilha selecionada. A conta existente será mantida neste cenário.", mostrar: "destino", enviar: "Confirmar importação" },
                ],
            }),
            item("migrar", "oficinas", "semana", "Encerramento da turma", "Matrículas", "Migrar alunos para Fundamentos", "Selecione quem vai mudar e confira o que acontece com as matrículas.", {
                botao: "Selecionar alunos", rf: "RF-05 · RF-22", resultado: "Migração simulada. O histórico da trilha anterior foi preservado.",
                etapas: [
                    { texto: "Origem: Oficinas 2027. Destino: Fundamentos 2027.", campos: [{ nome: "alunos", rotulo: "Alunos elegíveis", tipo: "checkbox", opcoes: ["Jo · 90% de frequência", "Mara · 83% de frequência"], obrigatorio: true }], enviar: "Revisar migração" },
                    { titulo: "Confirme as matrículas", texto: "A matrícula de origem será encerrada e a nova será aberta no destino. Notas, presenças e respostas anteriores ficam no histórico.", mostrar: "alunos", enviar: "Confirmar migração" },
                ],
            }),
            item("catalogo", "oficinas", "depois", "Planejamento", "Trilha", "Ativar disciplina em Oficinas", "Associe uma disciplina do catálogo à trilha.", {
                botao: "Escolher disciplina", rf: "RF-31", resultado: "Disciplina ativada na trilha de exemplo.",
                etapas: [{ campos: [{ nome: "disciplina", rotulo: "Disciplina do catálogo", tipo: "select", opcoes: ["Geometria", "Probabilidade"], obrigatorio: true }], enviar: "Ativar disciplina" }],
            }),
            item("registro", "oficinas", "hoje", "Última atualização · ontem", "Registro de ações", "Consultar a última importação", "Veja um exemplo de registro administrativo.", {
                botao: "Ver registro", rf: "RF-22", leitura: true, detalhe: "Ontem · 16h20 — Alex importou duas matrículas para Oficinas 2027. Uma conta já existente foi mantida.",
            }),
        ],
    };

    return { locais, papeis, tarefas };
})();
