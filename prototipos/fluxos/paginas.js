"use strict";

(() => {
    const { papeis, tarefas } = window.PetiDemo;

    const texto = (nome, rotulo) => ({ nome, rotulo, tipo: "text", obrigatorio: true });
    const longo = (nome, rotulo) => ({ nome, rotulo, tipo: "textarea", obrigatorio: true });
    const escolher = (nome, rotulo, opcoes) => ({ nome, rotulo, tipo: "select", opcoes, obrigatorio: true });
    const exemplo = (titulo, descricao, rotulo = "") => ({ titulo, descricao, rotulo });

    function acao(id, titulo, rf, campos, resultado, opcoes = {}) {
        const { texto: explicacao, etapas, quando = "Disponível", leitura, detalhe, estado, local, tipo = "Gestão", apos } = opcoes;
        return {
            id, titulo, rf, resumo: explicacao || resultado, tipo, quando, resultado, local, apos, leitura, detalhe, estado,
            botao: opcoes.botao || titulo,
            etapas: leitura ? undefined : etapas || [{ texto: explicacao, campos, enviar: opcoes.enviar || "Salvar na demonstração" }],
        };
    }

    const consulta = (id, titulo, rf, detalhe) => acao(id, titulo, rf, [], "", {
        leitura: true, estado: "aberta", detalhe, texto: detalhe, botao: "Abrir detalhes",
    });

    const salvarAula = (id) => acao(id, "Editar conteúdo da aula", "RF-07 · RF-09 · 055", [
        texto("tema", "Título da aula"), longo("resumo", "Resumo e orientações"),
        { nome: "video", rotulo: "Link da gravação (opcional)", tipo: "url" },
    ], "Conteúdo da aula atualizado.", { tipo: "Conteúdo", enviar: "Salvar conteúdo" });

    const novaAvaliacao = (id) => acao(id, "Criar avaliação", "RF-12 · RF-32", [
        texto("titulo", "Título da avaliação"),
        escolher("tipo", "Tipo", ["Lista", "Simulado"]),
        escolher("modo", "Como responder", ["Questão por questão", "PDF inteiro"]),
        escolher("prazo", "Prazo de exemplo", ["Sex · 18h", "Seg · 20h"]),
    ], "Avaliação criada. A administração recebeu um aviso.", { tipo: "Avaliação", enviar: "Criar avaliação" });

    const publicar = (id, titulo = "Publicar aviso") => acao(id, titulo, "RF-20 · 043", [
        texto("titulo", "Título do aviso"), longo("mensagem", "Mensagem"),
    ], "Aviso publicado no mural de exemplo.", { tipo: "Mural", enviar: "Publicar aviso" });

    const nota = (id) => acao(id, "Gravar notas", "RF-18 · RF-33 · 024", [], "Notas gravadas na demonstração.", {
        texto: "A avaliação Argumentação encerrou. Confira as notas antes de gravá-las no boletim.",
        etapas: [
            { texto: "Prévia: Jo · 8,0; Mara · 7,5. Nenhuma correção pendente neste exemplo.", enviar: "Confirmar gravação" },
        ],
    });

    const confirmar = (id, titulo, rf, detalhe, resultado) => acao(id, titulo, rf, [], resultado, {
        texto: detalhe, enviar: "Confirmar na demonstração",
    });

    const pagina = (titulo, descricao, itens, registros = [], caminhos = []) => ({ titulo, descricao, itens, registros, caminhos });
    const link = (pagina, titulo) => ({ pagina, titulo });

    papeis.monitor = { nome: "Monitor · proposta", pessoa: "Jo", objetivo: "Apoie a sua disciplina", locais: ["algoritmos"] };
    tarefas.monitor = [
        { ...salvarAula("monitor-aula"), local: "algoritmos", grupo: "hoje", quando: "Antes da próxima aula" },
        { ...publicar("monitor-aviso"), local: "algoritmos", grupo: "semana", quando: "Esta semana" },
    ];

    const teles = {
        aluno: {
            disciplinas: pagina("Disciplinas", "Encontre as aulas, atividades e materiais da sua oferta.", [], [
                exemplo("Raciocínio lógico", "Fundamentos 2027 · próxima aula hoje, às 14h", "Matrícula ativa"),
                exemplo("Algoritmos", "Fundamentos 2027 · próxima aula sexta-feira, às 10h", "Matrícula ativa"),
            ], [link("mural", "Abrir mural"), link("atividades", "Ver atividades"), link("conteudo", "Ver conteúdo")]),
            mural: pagina("Mural da disciplina", "Avisos gerais e publicações da sua oferta.", ["aviso"], [
                exemplo("Boas-vindas a Fundamentos", "A primeira semana é dedicada a estratégias de resolução. Veja as datas em Minhas aulas.", "Aviso da trilha"),
            ]),
            atividades: pagina("Atividades da disciplina", "Acompanhe as entregas da semana e retome suas respostas.", ["lista", "pdf", "boletim"], [], [link("avaliacoes", "Todas as avaliações")]),
            conteudo: pagina("Conteúdo da disciplina", "Consulte os materiais publicados para sua turma.", ["apoio"], [
                exemplo("Roteiro de busca binária", "Passos de preparação: localizar o ponto médio, comparar e reduzir o intervalo.", "Algoritmos · Semana 2"),
            ], [link("aula", "Abrir detalhe da aula")]),
            aulas: pagina("Minhas aulas", "Confira o encontro de hoje e a programação da semana.", ["entrar", "apoio"], [
                exemplo("Sex · 10h — Análise de algoritmos", "Algoritmos · estimativas de custo e exemplos.", "Programada"),
                exemplo("Seg · 10h — Introdução a algoritmos", "Algoritmos · atividade de revisão disponível.", "Encerrada"),
            ], [link("aula", "Ver detalhe da aula"), link("calendario", "Abrir calendário")]),
            aula: pagina("Detalhe da aula", "Tema, horários e próximos passos para a aula de Princípio da indução.", ["entrar"], [
                exemplo("Resumo", "Usar caso base e passo indutivo para justificar fórmulas simples."),
                exemplo("Material relacionado", "Roteiro: exemplos de soma dos primeiros números naturais."),
            ], [link("conteudo", "Todos os materiais")]),
            avaliacoes: pagina("Avaliações", "Confira o prazo individual e a situação de cada avaliação.", ["lista", "pdf", "boletim"], [], [link("prova", "Abrir prova online"), link("entrega", "Abrir entrega em PDF")]),
            prova: pagina("Responder avaliação", "Estratégias de demonstração · hoje, 21h · prazo individual.", ["lista"]),
            entrega: pagina("Entrega em PDF", "Envie a resolução de Ordenação e busca e acompanhe a correção.", ["pdf"]),
            boletim: pagina("Boletim", "Resultados liberados e notas por disciplina.", ["boletim", consulta("aluno-habilidades", "Domínio por habilidade", "RF-17 · RF-18 · proposta", "Exemplo de evolução: lógica proposicional dominada; indução em construção; prova por contradição ainda não avaliada.")], [
                exemplo("Média geral · 8,0 / 10", "Algoritmos: 8,0 · Raciocínio lógico: resultado ainda não liberado.", "Resultados liberados"),
                exemplo("Exportação do boletim", "Prévia de impressão com as notas, pesos e situação por disciplina.", "Proposta · 075"),
            ]),
            frequencia: pagina("Frequência e faltas", "Veja a sua presença e parta diretamente da aula que precisa justificar.", ["justificar"], [
                exemplo("Raciocínio lógico · 100%", "4 presenças em 4 aulas contabilizadas."),
                exemplo("Algoritmos · 75%", "3 presenças em 4 aulas contabilizadas. Frequência exigida nesta trilha: 75%."),
            ], [link("justificativas", "Acompanhar justificativas")]),
            justificativas: pagina("Minhas justificativas", "Acompanhe a solicitação e a decisão da equipe.", ["justificar"], [
                exemplo("Falta de 6 de janeiro", "Justificativa aprovada. A aula foi retirada do cálculo.", "Aprovada"),
            ]),
        },
        disciplina: {
            ofertas: pagina("Minhas disciplinas", "Abra a oferta em que você quer trabalhar.", [], [
                exemplo("Raciocínio lógico", "Fundamentos 2027 · 24 alunos · hoje às 14h"),
                exemplo("Algoritmos", "Fundamentos 2027 · 22 alunos · sexta às 10h"),
            ], [link("grade", "Abrir grade"), link("mural", "Abrir mural"), link("presenca", "Ver presença")]),
            grade: pagina("Grade de aulas", "Organize a semana e consulte as aulas da sua oferta.", ["abrir", "remarcar"], [
                exemplo("Qua · 14h — Princípio da indução", "Raciocínio lógico · abertura disponível"),
                exemplo("Sex · 10h — Análise de algoritmos", "Algoritmos · aula programada"),
            ], [link("aula", "Editar aula"), link("mudancas", "Gerenciar horários")]),
            aula: pagina("Editar aula", "Prepare resumo, gravação e arquivos relacionados.", [salvarAula("disc-aula"), "material", acao("disc-meet", "Configurar link do Meet", "RF-28", [{ nome: "meet", rotulo: "Link do Meet", tipo: "url", obrigatorio: true }], "Link do horário atualizado.")], [
                exemplo("Princípio da indução", "Fundamentos 2027 · Raciocínio lógico · quarta às 14h"),
            ], [link("conteudo", "Gerenciar materiais")]),
            mudancas: pagina("Mudanças de horário", "Revise o impacto da alteração antes de aplicar.", ["remarcar",
                acao("disc-cancelar", "Cancelar aula", "RF-27", [longo("motivo", "Motivo do cancelamento")], "Aula cancelada. A administração recebeu um aviso."),
                confirmar("disc-reativar", "Reativar aula", "RF-27", "Reativar a aula Revisão de recorrências no mesmo horário.", "Aula reativada. A administração recebeu um aviso."),
                acao("disc-avulsa", "Criar aula avulsa", "RF-27", [texto("tema", "Tema"), escolher("horario", "Horário disponível", ["Ter · 16h", "Qui · 17h"])], "Aula avulsa criada. A administração recebeu um aviso."),
            ]),
            mural: pagina("Mural da oferta", "Compartilhe avisos com a turma.", ["postar"], [
                exemplo("Novo material de busca binária", "Aviso automático do material publicado em Algoritmos.", "Publicado hoje"),
            ]),
            conteudo: pagina("Materiais da oferta", "Organize arquivos de aula e conteúdos avulsos.", ["material", consulta("disc-conteudo", "Consultar roteiro publicado", "RF-09", "Roteiro de busca binária · Aula de Algoritmos · publicado hoje às 10h.")]),
            presenca: pagina("Presença e alunos em alerta", "Acompanhe os alunos dentro das suas ofertas.", ["alertas"], [
                exemplo("Jo · 60%", "3 presenças em 5 aulas contabilizadas.", "Em alerta"),
                exemplo("Mara · 67%", "4 presenças em 6 aulas contabilizadas.", "Em alerta"),
            ]),
            avaliacoes: pagina("Avaliações da oferta", "Consulte as avaliações e prepare novas atividades.", [novaAvaliacao("disc-avaliacao"), nota("disc-notas")], [
                exemplo("Lista Estratégias de demonstração", "Raciocínio lógico · em andamento", "Fecha hoje às 21h"),
            ]),
            banco: pagina("Banco de questões", "Busque pelo enunciado, tipo, assunto ou disciplina.", [
                acao("disc-questao", "Criar questão", "RF-12 · RF-32", [texto("assunto", "Assunto"), longo("enunciado", "Enunciado dissertativo")], "Questão adicionada ao banco."),
                consulta("disc-versoes", "Versões de uma questão", "RF-32 · 042", "A versão 2 ajustou o enunciado. Avaliações respondidas preservam a versão anterior."),
            ], [exemplo("Princípio da indução", "Raciocínio lógico · dissertativa · versão 2"), exemplo("Busca em lista ordenada", "Algoritmos · objetiva · versão 1")]),
        },
        avaliacoes: {
            avaliacoes: pagina("Avaliações atribuídas", "Acompanhe atividades em andamento e avaliações encerradas.", [novaAvaliacao("aval-criar")], [
                exemplo("Estratégias de demonstração", "Raciocínio lógico · lista · questão por questão", "Em andamento"),
                exemplo("Ordenação e busca", "Algoritmos · simulado · PDF inteiro", "Recebendo entregas"),
            ], [link("montar", "Montar avaliação"), link("prazos", "Ajustar prazo")]),
            banco: pagina("Banco de questões", "Encontre questões para reutilizar e confira suas versões.", [
                consulta("aval-versoes", "Consultar versões", "RF-32 · 042", "Estratégias de indução · versão 2 atual. Uma prova respondida mantém a versão 1."),
                acao("aval-pedir", "Pedir edição de questão", "RF-32 · 046 · proposta", [longo("pedido", "Descreva a mudança")], "Pedido enviado à administração.", { tipo: "Banco de questões" }),
            ], [exemplo("Estratégias de indução", "Raciocínio lógico · dissertativa · v2"), exemplo("Busca binária", "Algoritmos · objetiva · v1")]),
            montar: pagina("Montar avaliação", "Escolha a modalidade e revise as questões que compõem a avaliação.", [novaAvaliacao("aval-montar"), acao("aval-ordenar", "Revisar ordem e valores", "RF-12 · 054 · proposta", [
                escolher("ordem", "Primeira questão", ["Princípio da indução · 40 pontos", "Estratégias de indução · 60 pontos"]),
            ], "Ordem de exemplo atualizada.")], [
                exemplo("Questões selecionadas · 100 pontos", "Princípio da indução: 40 pontos. Estratégias de indução: 60 pontos."),
            ]),
            correcao: pagina("Corrigir respostas e entregas", "Use uma entrada para as correções online e em PDF.", ["corrigir",
                acao("aval-corrigir-pdf", "Corrigir entrega em PDF", "RF-16 · 074", [
                    { nome: "nota", rotulo: "Nota de 0 a 100", tipo: "number", maximo: 100, obrigatorio: true },
                    { nome: "comentario", rotulo: "Comentário ao aluno", tipo: "textarea" },
                ], "Correção em PDF registrada.", { tipo: "Correção", texto: "Mara · Ordenação e busca. A entrega de exemplo descreve a busca binária, mas não compara as duas ordens de crescimento." }),
            ], [], [link("resultados", "Ver gabarito e notas")]),
            justificativas: pagina("Justificativas pendentes", "Revise os pedidos das trilhas atribuídas.", ["revisar-falta"]),
            resultados: pagina("Gabarito e notas", "Revise a liberação, a gravação e os recálculos das avaliações.", ["gabarito", nota("aval-gravar"), confirmar("aval-recalcular", "Recalcular notas", "RF-34 · 028", "Prévia de exemplo: Jo, de 7,5 a 8,0; Mara, de 7,0 a 7,5.", "Notas recalculadas na demonstração.")]),
            prazos: pagina("Prazos especiais", "Consulte a janela autorizada e ajuste o prazo individual.", ["excecao"]),
            habilidades: pagina("Habilidades e revisão", "Veja como ficaria a revisão das sugestões e dos resultados por habilidade.", [
                consulta("aval-ia", "Abrir sugestão de correção", "RF-15 · RF-16 · proposta", "Sugestão de exemplo: 7 de 10. A solução apresenta o caso base, mas não justifica o passo indutivo. O professor revisa antes de confirmar."),
            ], [exemplo("Princípio da indução", "3 respostas em construção; 8 com domínio de exemplo.", "Proposta · RF-17")]),
        },
        trilha: {
            trilhas: pagina("Minhas trilhas", "Consulte as trilhas sob sua atribuição.", [], [
                exemplo("Fundamentos 2027", "4 semanas · 2 disciplinas · fase atual: semana 2"),
                exemplo("Oficinas 2027", "3 semanas · próxima oficina na segunda"),
            ], [link("grade", "Abrir grade"), link("mural", "Avisos gerais")]),
            grade: pagina("Grade da trilha", "Complete temas e acompanhe o calendário da trilha.", ["grade", "agenda-trilha"], [
                exemplo("Semana 2", "Raciocínio lógico · duas aulas. Algoritmos · uma aula."),
            ], [link("aulas", "Gerenciar aulas"), link("calendario", "Abrir calendário")]),
            aulas: pagina("Aulas da trilha", "Consulte aulas programadas e ajuste datas dentro da trilha.", [
                acao("trilha-remarcar", "Reagendar aula da trilha", "RF-27", [escolher("horario", "Horário sem conflito", ["Sex · 13h", "Sex · 15h"])], "Aula reagendada na demonstração."),
                acao("trilha-cancelar", "Cancelar aula da trilha", "RF-27", [longo("motivo", "Motivo do cancelamento")], "Aula cancelada na demonstração."),
            ]),
            mural: pagina("Avisos gerais da trilha", "Escreva avisos para a trilha atribuída.", ["aviso-geral"], [
                exemplo("Bem-vindos a Fundamentos", "As atividades da próxima semana já aparecem na grade.", "Publicado ontem"),
            ]),
            avaliacoes: pagina("Avaliações da trilha", "Consulte as atividades das disciplinas atribuídas.", [novaAvaliacao("trilha-avaliacao")], [
                exemplo("Ordenação e busca", "Algoritmos · simulado · prazo sexta, às 18h"),
            ]),
            banco: pagina("Questões da trilha", "Consulte o banco e cadastre questões das disciplinas abrangidas.", [
                acao("trilha-questao", "Criar questão", "RF-32", [texto("assunto", "Assunto"), longo("enunciado", "Enunciado")], "Questão cadastrada."),
            ], [exemplo("Princípio da indução", "Raciocínio lógico · versão 2")]),
            permissoes: pagina("Atribuições e monitores", "Consulte as atribuições e veja o fluxo de monitoria proposto.", [
                acao("trilha-monitor", "Solicitar monitor para oferta", "037 · 057 · proposta", [escolher("monitor", "Pessoa", ["Jo", "Mara"]), escolher("oferta", "Oferta", ["Algoritmos", "Raciocínio lógico"])], "Solicitação enviada à administração."),
            ], [exemplo("Algoritmos", "Lia é professora. Jo aparece como monitor no cenário proposto.", "Proposta · 069")]),
            alertas: pagina("Acompanhamento da trilha", "Veja um resumo pedagógico e as ofertas que pedem atenção.", [], [
                exemplo("Algoritmos", "Dois alunos abaixo do mínimo configurado na trilha.", "Resumo proposto"),
                exemplo("Raciocínio lógico", "Uma aula da próxima semana ainda sem tema registrado."),
            ]),
            pesos: pagina("Pesos e resultados da trilha", "Consulte a composição das médias e visualize a exportação proposta.", [
                consulta("trilha-exportar", "Conferir prévia de exportação", "RF-18 · 076 · proposta", "Prévia: aluno, disciplina, média, frequência. Jo · Algoritmos · 8,0 · 60%."),
            ], [exemplo("Raciocínio lógico · peso 2", "Lista 1: peso 1 · Simulado: peso 2"), exemplo("Algoritmos · peso 1", "Lista 1: peso 1 · Simulado: peso 2")]),
            habilidades: pagina("Grafo de habilidades", "Explore o fluxo previsto de pré-requisitos da trilha.", [
                acao("trilha-habilidade", "Adicionar habilidade", "RF-08 · proposta", [texto("nome", "Nome"), escolher("anterior", "Pré-requisito", ["Lógica proposicional", "Argumentação", "Sem pré-requisito"])], "Habilidade adicionada no cenário de demonstração."),
            ], [exemplo("Lógica proposicional → Argumentação → Indução", "Exemplo de relação de pré-requisito sem ciclos.", "Proposta · RF-08")]),
        },
        admin: {
            pessoas: pagina("Pessoas e papéis", "Cadastre pessoas e confira seus papéis e vínculos.", [
                acao("admin-pessoa", "Cadastrar pessoa", "RF-04 · RF-38", [texto("nome", "Nome"), { nome: "email", rotulo: "E-mail fictício", tipo: "email", obrigatorio: true }, escolher("papel", "Papel principal", ["Aluno", "Professor de disciplina", "Professor de trilha", "Professor de avaliações", "Administrador"])], "Pessoa cadastrada na demonstração.", { enviar: "Criar conta de exemplo" }),
                acao("admin-papel", "Editar papel de uma pessoa", "RF-04 · RF-23", [escolher("pessoa", "Pessoa", ["Jo", "Mara", "Lia"]), escolher("papel", "Papel autorizado", ["Aluno", "Professor de disciplina", "Professor de trilha", "Professor de avaliações"])], "Papel atualizado."),
                confirmar("admin-desativar", "Desativar conta de exemplo", "RF-04", "Desativar uma conta de teste chamada Conta descontinuada.", "Conta de exemplo desativada."),
            ], [exemplo("Jo · aluno", "Fundamentos 2027 · conta ativa"), exemplo("Lia · professora de disciplina", "Raciocínio lógico e Algoritmos · conta ativa")], [link("matriculas", "Gerenciar matrículas"), link("importacao", "Importar alunos")]),
            matriculas: pagina("Matrículas", "Organize os vínculos e a continuidade dos alunos.", [
                acao("admin-matricular", "Matricular aluno", "RF-05", [escolher("aluno", "Aluno", ["Jo", "Mara", "Rafa"]), escolher("trilha", "Trilha", ["Fundamentos 2027", "Oficinas 2027"])], "Matrícula registrada na demonstração."),
                "migrar",
            ], [], [link("migracao", "Abrir migração")]),
            importacao: pagina("Importar alunos", "Faça a prévia, confira as linhas e confirme a importação fictícia.", ["importar"], [
                exemplo("Amostra CSV", "2 novas matrículas, 1 conta existente e nenhuma linha inválida."),
            ]),
            migracao: pagina("Migrar alunos de trilha", "Selecione alunos, revise o destino e confirme sem perder o histórico.", ["migrar"], [
                exemplo("Oficinas 2027 → Fundamentos 2027", "A frequência e as notas anteriores permanecem vinculadas à origem."),
            ]),
            trilhas: pagina("Trilhas e grade", "Consulte o planejamento e a programação de cada trilha.", [
                acao("admin-trilha", "Criar trilha", "RF-02 · RF-03", [], "Trilha e semanas criadas na demonstração.", {
                    etapas: [
                        { campos: [texto("nome", "Nome da trilha"), { nome: "inicio", rotulo: "Data de início", tipo: "date", obrigatorio: true }, escolher("modalidade", "Modalidade", ["Síncrona", "Assíncrona"])], enviar: "Configurar calendário" },
                        { texto: "Escolha um calendário de exemplo com recesso configurado.", campos: [escolher("calendario", "Calendário", ["4 semanas · recesso de 18 a 20 de janeiro", "8 semanas · recesso de 8 a 14 de fevereiro"])], enviar: "Criar trilha de exemplo" },
                    ],
                }),
                acao("admin-horario", "Alterar horário fixo", "RF-03 · RF-27", [escolher("horario", "Novo horário", ["Ter · 14h", "Qui · 16h"])], "Horário de exemplo atualizado.", { texto: "A prévia do cenário lista duas aulas futuras. As aulas anteriores ficam como estão." }),
            ], [exemplo("Fundamentos 2027", "4 semanas · Raciocínio lógico e Algoritmos"), exemplo("Oficinas 2027", "3 semanas · oficina de resolução")], [link("catalogo", "Abrir catálogo"), link("mural", "Publicar aviso geral")]),
            catalogo: pagina("Disciplinas e atribuições", "Mantenha o catálogo e relacione disciplinas e professores à trilha.", ["catalogo",
                acao("admin-disciplina", "Cadastrar disciplina", "RF-31", [texto("nome", "Nome da disciplina")], "Disciplina cadastrada."),
                acao("admin-atribuir", "Atribuir professor", "RF-04 · RF-31", [escolher("professor", "Professor", ["Lia", "Nina", "Davi"]), escolher("oferta", "Oferta", ["Fundamentos · Algoritmos", "Fundamentos · Raciocínio lógico"])], "Atribuição atualizada."),
            ]),
            permissoes: pagina("Permissões e monitores", "Confira os papéis e simule a designação de um monitor por oferta.", [
                acao("admin-monitor", "Designar monitor", "RF-04 · 037 · 069 · proposta", [escolher("pessoa", "Pessoa", ["Jo", "Mara"]), escolher("oferta", "Oferta", ["Fundamentos · Algoritmos", "Fundamentos · Raciocínio lógico"])], "Monitoria configurada na demonstração."),
            ], [exemplo("Jo · Algoritmos", "Pode acessar aulas, materiais e mural da oferta no cenário proposto.", "Proposta")]),
            pedidos: pagina("Pedidos de edição e monitoria", "Compare a proposta e registre a decisão administrativa.", [
                acao("admin-pedido", "Decidir pedido de edição", "046 · 050 · 065 · proposta", [escolher("decisao", "Decisão", ["Aceitar", "Recusar"])], "Decisão registrada. O solicitante recebeu uma notificação.", {
                    texto: "Davi propôs trocar o enunciado «Mostre a fórmula» por «Demonstre a fórmula por indução». A versão anterior fica no histórico.",
                    tipo: "Banco de questões",
                }),
            ], [exemplo("Solicitação de Nina", "Monitor para Algoritmos · Jo sugerido.", "Proposta · 057")]),
            log: pagina("Registro de ações", "Acompanhe autor, horário e resultado de ações administrativas.", ["registro"], [
                exemplo("Alex · 13 jan, 09h02", "Importou matrículas para Fundamentos 2027."),
                exemplo("Lia · 13 jan, 10h08", "Publicou material em Algoritmos."),
            ]),
            visualizacao: pagina("Visualizar como", "Confira a experiência de um papel com uma conta fictícia. Um aviso indica o modo ativo.", [
                acao("admin-visualizar", "Assumir visão de exemplo", "RF-06", [escolher("visao", "Conta fictícia", ["Rafa · Aluno", "Lia · Professor de disciplina", "Davi · Professor de avaliações", "Nina · Professor de trilha"])], "Modo Visualizar como ativado.", { enviar: "Abrir visão simulada" }),
            ]),
            avaliacoes: pagina("Gestão de avaliações", "Controle a criação, resultados, correções e banco.", [
                novaAvaliacao("admin-avaliacao"), nota("admin-notas"),
                confirmar("admin-anular", "Anular questão de exemplo", "RF-34", "O item Questão 3 deixa de contar na avaliação Argumentação.", "Questão anulada na demonstração."),
                consulta("admin-banco", "Consultar banco de questões", "RF-32", "Princípio da indução · versão 2. Busca binária · versão 1."),
            ], [], [link("pedidos", "Pedidos de edição"), link("pesos", "Pesos e resultados")]),
            frequencia: pagina("Presença e justificativas", "Veja presenças e pendências das trilhas.", [
                acao("admin-justificativa", "Revisar justificativa de Mara", "RF-19", [escolher("decisao", "Decisão", ["Aprovar", "Rejeitar"])], "Justificativa revisada na demonstração."),
                consulta("admin-presenca", "Consultar alunos em alerta", "RF-30", "Jo · 60%. Mara · 67%. Oferta Algoritmos."),
            ]),
            pesos: pagina("Pesos, notas e exportação", "Acompanhe composição da média e veja a prévia de relatórios.", [
                acao("admin-peso", "Alterar peso da disciplina", "RF-18 · 076", [escolher("disciplina", "Disciplina", ["Raciocínio lógico", "Algoritmos"]), { nome: "peso", rotulo: "Peso", tipo: "number", maximo: 20, obrigatorio: true }], "Peso atualizado."),
                consulta("admin-exportacao", "Visualizar notas e ranking", "076 · proposta", "Prévia da planilha de exemplo: 1º Rafa · 8,0; 2º Mara · 7,5. Inclui notas e pesos por disciplina."),
            ]),
            mural: pagina("Mural da trilha", "Publique comunicados gerais para uma trilha.", [publicar("admin-mural", "Publicar aviso geral")], [
                exemplo("Próxima semana de simulado", "Consulte o calendário antes de organizar sua agenda."),
            ]),
        },
        monitor: {
            oferta: pagina("Minha monitoria", "Acompanhe a oferta atribuída a você.", [], [
                exemplo("Algoritmos · Fundamentos 2027", "Jo · monitor da oferta. Lia · professora responsável.", "Proposta · 037 e 069"),
            ], [link("aulas", "Ver aulas"), link("conteudo", "Ver materiais"), link("mural", "Abrir mural")]),
            aulas: pagina("Aulas da oferta", "Veja a agenda e prepare o conteúdo com a professora.", ["monitor-aula"], [
                exemplo("Sex · 10h — Análise de algoritmos", "Algoritmos · trilha Fundamentos 2027"),
            ]),
            aula: pagina("Preparar aula", "Revise o conteúdo da aula que você acompanha.", ["monitor-aula"]),
            conteudo: pagina("Materiais da monitoria", "Consulte e acrescente materiais da oferta.", [
                acao("monitor-material", "Adicionar material de apoio", "RF-09 · 037 · proposta", [texto("titulo", "Título"), longo("material", "Conteúdo")], "Material de apoio publicado na demonstração."),
            ], [exemplo("Roteiro de busca binária", "Publicado por Lia na oferta Algoritmos.")]),
            mural: pagina("Mural da monitoria", "Comunique-se com os alunos da sua oferta.", ["monitor-aviso"], [
                exemplo("Plantão de dúvidas", "Leve uma dúvida sobre ordenação para discutirmos na sexta-feira."),
            ]),
        },
    };

    const comuns = {
        calendario: pagina("Calendário", "Confira as próximas aulas e datas de avaliação deste cenário.", [], [
            exemplo("Qua · 14h", "Princípio da indução · Raciocínio lógico."),
            exemplo("Sex · 10h", "Análise de algoritmos · Algoritmos."),
            exemplo("Sex · 18h", "Entrega de Ordenação e busca · Algoritmos."),
        ]),
        perfil: pagina("Conta e papel ativo", "Confira seu papel de demonstração ou abra as telas de acesso.", [], [], [
            link("entrar", "Entrar no PETI"), link("primeiro-acesso", "Primeiro acesso"), link("recuperar", "Esqueci minha senha"), link("senha", "Trocar senha"), link("ajuda", "Ajuda com fórmulas"),
        ]),
        entrar: pagina("Entrar no PETI", "Use uma conta fictícia para experimentar o acesso.", [
            acao("login-demo", "Simular login", "RF-01 · RF-23 · RF-24", [escolher("conta", "Conta de exemplo", ["Rafa · Aluno", "Lia · Professor de disciplina", "Davi · Professor de avaliações", "Nina · Professor de trilha", "Alex · Administrador", "Jo · Monitor"])], "Sessão de demonstração iniciada."),
        ], [], [link("primeiro-acesso", "Primeiro acesso"), link("recuperar", "Esqueci minha senha")]),
        "primeiro-acesso": pagina("Primeiro acesso", "Veja como a pessoa cria a senha a partir do convite recebido.", [
            confirmar("primeiro-demo", "Validar convite de exemplo", "RF-01", "Convite fictício de Rafa · válido por sete dias no cenário de exemplo.", "Conta pronta na demonstração."),
        ]),
        recuperar: pagina("Recuperar acesso", "Simule a solicitação de um link de recuperação.", [
            acao("recuperar-demo", "Solicitar link de exemplo", "RF-01", [{ nome: "email", rotulo: "E-mail fictício", tipo: "email", obrigatorio: true }], "Se a conta existir, receberá um link. O envio foi simulado."),
        ]),
        senha: pagina("Trocar senha", "Confira a sequência de atualização de senha.", [
            confirmar("senha-demo", "Simular troca de senha", "RF-01", "O aplicativo solicita a senha atual e a confirmação da nova senha na tela real.", "Troca de senha simulada."),
        ]),
        ajuda: pagina("Ajuda com fórmulas", "Consulte exemplos de como a plataforma apresenta notação matemática.", [], [
            exemplo("Equação", "Exemplo renderizado: 2x + 3 = 11."),
            exemplo("Frações e potências", "Combine números e símbolos para descrever o raciocínio de uma resposta."),
        ]),
    };

    window.PetiDemo.paginas = teles;
    window.PetiDemo.comuns = comuns;
})();
