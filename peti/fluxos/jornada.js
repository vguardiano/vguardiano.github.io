"use strict";

(() => {
    const aulas = {
        inducao: {
            titulo: "Princípio da indução", local: "raciocinio", quando: "Hoje · 14h–15h", pessoa: "Lia",
            descricao: "Use um caso base e um passo indutivo para demonstrar uma afirmação. Ao final, aplique a estratégia à soma dos primeiros números naturais.",
            tarefa: { aluno: "entrar", disciplina: "abrir", trilha: "grade" },
            materiais: [
                { id: "roteiro-inducao", titulo: "Roteiro de indução", tipo: "Roteiro de estudo", conteudo: ["Caso base: verifique a afirmação para n = 1.", "Hipótese: suponha a afirmação válida para n = k. Passo indutivo: use essa hipótese para demonstrar o caso n = k + 1.", "Pratique: use os dois passos para demonstrar que 1 + 2 + ⋯ + n = n(n + 1) / 2."] },
                { id: "lista-inducao", titulo: "Exercícios de preparação", tipo: "Exercícios", conteudo: ["Escreva o caso base de uma demonstração que começa em n = 2.", "Explique com suas palavras a diferença entre verificar vários exemplos e demonstrar que a afirmação vale para qualquer n."] },
            ],
        },
        analise: {
            titulo: "Análise de algoritmos", local: "algoritmos", quando: "Sex · 10h–11h", pessoa: "Lia",
            descricao: "Compare a quantidade de passos necessários para encontrar um número em listas de tamanhos diferentes.",
            tarefa: { disciplina: "remarcar", admin: "alerta" },
            materiais: [{ id: "custo", titulo: "Guia de custo e busca", tipo: "Leitura", conteudo: ["Compare a busca linear e a busca binária em uma lista ordenada de oito elementos.", "Anote quantas posições foram verificadas. Repita o exemplo com 16 elementos."] }],
        },
        introducao: {
            titulo: "Introdução a algoritmos", local: "algoritmos", quando: "Seg · 10h–11h · encerrada", pessoa: "Lia",
            descricao: "Revise instruções em sequência, condições e formas de descrever uma solução.",
            tarefa: { aluno: "justificar", avaliacoes: "revisar-falta" },
            materiais: [{ id: "passos", titulo: "Passo a passo de um algoritmo", tipo: "Resumo da aula", conteudo: ["Identifique as entradas e a saída esperada.", "Separe a solução em passos e indique quando uma condição muda a sequência.", "Teste com um exemplo simples e um caso de limite."] }],
        },
        invariantes: {
            titulo: "Invariantes", local: "raciocinio", quando: "Seg · 14h–15h", pessoa: "Lia",
            descricao: "Identifique o que permanece verdadeiro a cada passo de um processo.",
            tarefa: { disciplina: "material" },
            materiais: [{ id: "invariantes", titulo: "Preparação para Invariantes", tipo: "Roteiro de estudo", conteudo: ["Pense em uma busca que elimina parte de uma lista a cada passo.", "O que deve continuar verdadeiro sobre a parte restante da lista até o fim da busca?"] }],
        },
        oficina: {
            titulo: "Oficina de estratégias", local: "oficinas", quando: "Seg · 10h–11h", pessoa: "Nina",
            descricao: "Resolva um problema em pequenos grupos e compare as estratégias usadas.",
            tarefa: {},
            materiais: [{ id: "oficina", titulo: "Atividade da oficina", tipo: "Exercício", conteudo: ["Escolha duas formas de resolver o mesmo problema.", "Registre o primeiro passo e identifique quando as estratégias começam a divergir."] }],
        },
    };

    const aulaPorTarefa = {
        entrar: "inducao", abrir: "inducao", grade: "inducao", apoio: "invariantes", material: "invariantes",
        remarcar: "analise", justificar: "introducao", "revisar-falta": "introducao", "agenda-trilha": "oficina",
    };

    const atalhos = {
        aluno: [["aulas", "Minhas aulas"], ["avaliacoes", "Avaliações"], ["frequencia", "Frequência"], ["boletim", "Boletim"], ["mural", "Mural"]],
        disciplina: [["grade", "Minhas aulas"], ["presenca", "Presença"], ["mural", "Mural"], ["avaliacoes", "Avaliações"], ["banco", "Banco de questões"]],
        avaliacoes: [["avaliacoes", "Avaliações"], ["montar", "Montar avaliação"], ["correcao", "Correções"], ["resultados", "Gabarito e notas"], ["justificativas", "Justificativas"]],
        trilha: [["trilhas", "Minhas trilhas"], ["grade", "Grade"], ["mural", "Avisos gerais"], ["avaliacoes", "Avaliações"], ["banco", "Banco de questões"]],
        admin: [["pessoas", "Pessoas"], ["trilhas", "Trilhas e grade"], ["frequencia", "Frequência"], ["avaliacoes", "Avaliações"], ["log", "Registro de ações"]],
        monitor: [["oferta", "Minha oferta"], ["aulas", "Aulas"], ["conteudo", "Materiais"], ["mural", "Mural"]],
    };

    window.PetiDemo.jornada = { aulas, aulaPorTarefa, atalhos };
})();
