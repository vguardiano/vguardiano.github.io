"use strict";

window.PetiAvaliacoes = function criarAvaliacoes({ seguro, link, ir, notificar, avisar, renderizar, aoEntregar }) {
    const ofertas = { raciocinio: "Raciocínio lógico", algoritmos: "Algoritmos" };
    const banco = [
        { id: "equacao", local: "raciocinio", titulo: "Resolver uma equação", texto: "Qual valor satisfaz 2x + 3 = 11?", opcoes: ["x = 3", "x = 4", "x = 7"], correta: 1 },
        { id: "inducao", local: "raciocinio", titulo: "O caso base da indução", texto: "Se a afirmação começa em n = 2, qual é o caso base?", opcoes: ["n = 1", "n = 2", "n = 3"], correta: 1 },
        { id: "justificar", local: "raciocinio", titulo: "Justificar uma solução", texto: "Explique como você chegou ao valor de x na equação 2x + 3 = 11." },
        { id: "busca", local: "algoritmos", titulo: "Busca em uma lista ordenada", texto: "Por qual elemento uma busca binária começa?", opcoes: ["Primeiro", "Do meio", "Último"], correta: 1 },
        { id: "comparar", local: "algoritmos", titulo: "Comparar duas buscas", texto: "Explique uma diferença entre busca linear e busca binária." },
        { id: "entrada", local: "algoritmos", titulo: "Entradas e saídas", texto: "Em um algoritmo que soma dois números, o que são esses números?", opcoes: ["Entradas", "Saídas", "Condições"], correta: 0 },
    ];
    const provas = [{
        id: "demonstracao", titulo: "Estratégias de demonstração", local: "raciocinio", tipo: "Lista",
        prazo: "Hoje · 21h", itens: [comValor(banco[0], 40), comValor(banco[2], 60)],
    }];
    const respostas = new Map();
    const rascunhos = new Map();
    const autores = ["disciplina", "avaliacoes", "trilha", "admin"];
    const corretor = (papel) => ["avaliacoes", "admin"].includes(papel);
    let rascunho;
    let contador = 0;

    function comValor(questao, pontos) {
        return { ...questao, pontos };
    }

    function nova(papel) {
        return { autor: papel, titulo: "", tipo: "Lista", local: "raciocinio", prazo: "Hoje · 21h", itens: [] };
    }

    function total(prova) { return Math.round(prova.itens.reduce((soma, item) => soma + item.pontos, 0) * 100) / 100; }
    const slug = (prova) => `avaliacao-${prova.id}`;
    const aplicavel = (papel) => papel === "aluno" || autores.includes(papel);
    const encontrar = (id) => provas.find((prova) => prova.id === id);

    function estadoAluno(prova) {
        const tentativa = respostas.get(prova.id);
        if (!tentativa?.entregue) return tentativa?.valores.size ? "Em andamento" : "Disponível";
        if (!concluida(prova, tentativa)) return "Aguardando correção";
        return prova.liberada ? "Resultado disponível" : "Aguardando liberação";
    }

    function concluida(prova, tentativa) {
        return prova.itens.every((questao) => tentativa.notas.has(questao.id));
    }

    function inscricoes(papel) {
        if (!aplicavel(papel)) return [];
        return provas.filter((prova) => prova.id !== "demonstracao").map((prova) => ({
            id: prova.id, destino: slug(prova), local: prova.local, grupo: prova.prazo.startsWith("Hoje") ? "hoje" : "semana",
            quando: prova.prazo, tipo: prova.tipo, titulo: prova.titulo,
            resumo: papel === "aluno" ? estadoAluno(prova) : `${prova.itens.length} questões · ${total(prova)} pontos`,
            botao: "Abrir avaliação",
            estado: papel === "aluno" && respostas.get(prova.id)?.entregue ? (prova.liberada ? "feita" : "espera") : "aberta",
        }));
    }

    function renderBanco(editar = false, local = null) {
        const disponiveis = banco.filter((item) => !local || item.local === local);
        return `<div class="registros" id="banco-questoes">${disponiveis.map((questao) => {
            const adicionada = editar && rascunho.itens.some((item) => item.id === questao.id);
            return `<article class="registro" data-busca-questao="${seguro([questao.titulo, questao.texto, ofertas[questao.local]].join(" ").toLowerCase())}">
                <p class="categoria">${ofertas[questao.local]} · ${questao.opcoes ? "Objetiva" : "Dissertativa"}</p>
                <h2>${seguro(questao.titulo)}</h2><p>${seguro(questao.texto)}</p>
                ${editar ? `<div><button class="botao" type="button" data-adicionar-questao="${questao.id}" aria-label="Adicionar ${seguro(questao.titulo)}"${adicionada ? " disabled" : ""}>${adicionada ? "Adicionada" : "Adicionar à avaliação"}</button></div>` : ""}
            </article>`;
        }).join("")}</div><p class="vazio" id="sem-questoes" hidden>Nenhuma questão corresponde à busca.</p>`;
    }

    function montar(papel) {
        if (!rascunhos.has(papel)) rascunhos.set(papel, nova(papel));
        rascunho = rascunhos.get(papel);
        return {
            titulo: "Montar avaliação", descricao: "Escolha questões do banco, ajuste a ordem e revise os pontos antes de publicar.",
            html: `<section class="montagem" aria-label="Editor da avaliação">
                <div class="avaliacao-dados">
                    <label for="prova-titulo">Título da avaliação</label><input id="prova-titulo" data-campo-prova="titulo" value="${seguro(rascunho.titulo)}" maxlength="100" placeholder="Ex. Lista de indução" required>
                    <div class="avaliacao-campos">
                        ${seletor("tipo", "Tipo", { Lista: "Lista", Simulado: "Simulado" })}
                        ${seletor("local", "Disciplina", ofertas, rascunho.itens.length > 0)}
                        ${seletor("prazo", "Prazo do exemplo", { "Hoje · 21h": "Hoje · 21h", "Sex · 18h": "Sex · 18h" })}
                    </div>
                </div>
                <div class="montagem-colunas">
                    <section aria-label="Questões selecionadas">
                        <div class="secao-titulo"><h2>Questões da avaliação</h2><output id="total-prova" aria-live="polite" tabindex="-1">${total(rascunho)} / 100 pontos</output></div>
                        ${rascunho.itens.length ? `<ol class="ordem-prova">${rascunho.itens.map((item, pos) => `<li class="registro" data-questao-montada="${item.id}">
                            <p class="categoria">Questão ${pos + 1} · ${item.opcoes ? "Objetiva" : "Dissertativa"}</p>
                            <h3>${seguro(item.titulo)}</h3>
                            <div class="linha-editor"><label for="pontos-${item.id}">Pontos</label>
                            <input id="pontos-${item.id}" data-pontos="${item.id}" type="number" min="0.01" max="100" step="0.01" value="${item.pontos}">
                            <button class="botao" type="button" data-mover="${item.id}" data-direcao="-1" aria-label="Subir ${seguro(item.titulo)}"${pos === 0 ? " disabled" : ""}>↑</button>
                            <button class="botao" type="button" data-mover="${item.id}" data-direcao="1" aria-label="Descer ${seguro(item.titulo)}"${pos === rascunho.itens.length - 1 ? " disabled" : ""}>↓</button>
                            <button class="botao" type="button" data-remover-questao="${item.id}" aria-label="Remover ${seguro(item.titulo)}">Remover</button></div>
                        </li>`).join("")}</ol>` : '<p class="vazio">Adicione uma questão do banco para começar.</p>'}
                        <p id="erro-prova" class="erro" role="alert" hidden></p>
                        <div class="acoes-dialogo"><button class="botao" data-rascunho type="button">Salvar rascunho</button><button class="botao principal" data-publicar-prova type="button">Publicar avaliação</button></div>
                    </section>
                    <section aria-label="Banco de questões"><h2>Banco de questões</h2>
                        <label class="buscar-questoes">Buscar no banco <input type="search" data-buscar-questao placeholder="Título ou enunciado"></label>
                        ${renderBanco(true, rascunho.local)}
                    </section>
                </div>
            </section>`,
        };
    }

    function seletor(chave, rotulo, opcoes, desabilitado = false) {
        return `<label>${rotulo}<select data-campo-prova="${chave}"${desabilitado ? " disabled" : ""}>${Object.entries(opcoes).map(([valor, texto]) => `<option value="${valor}"${rascunho[chave] === valor ? " selected" : ""}>${texto}</option>`).join("")}</select></label>`;
    }

    function detalhe(prova, papel) {
        const tentativa = respostas.get(prova.id);
        const descricao = `${ofertas[prova.local]} · ${prova.tipo} · ${prova.itens.length} questões · ${prova.prazo}`;
        if (papel === "aluno") {
            const situacao = estadoAluno(prova);
            const verResultado = situacao === "Resultado disponível";
            const pontos = verResultado ? [...tentativa.notas.values()].reduce((soma, valor) => soma + valor, 0) : 0;
            return { titulo: prova.titulo, descricao, html: `<section class="painel-detalhe">
                <div class="secao-titulo"><h2>${situacao}</h2><strong>${total(prova)} pontos</strong></div>
                ${tentativa?.entregue ? `<p>${verResultado ? `Você obteve <strong>${Number(pontos.toFixed(2))} de ${total(prova)} pontos</strong>.` : "Sua entrega está registrada. O resultado aparece aqui após a correção e liberação."}</p>
                    ${verResultado ? `<ul class="respostas-prova">${prova.itens.map((item) => `<li><strong>${seguro(item.titulo)}</strong><span>${tentativa.notas.get(item.id)} / ${item.pontos} pontos</span>${item.opcoes ? `<p>Gabarito: ${seguro(item.opcoes[item.correta])}</p>` : ""}</li>`).join("")}</ul>` : ""}` :
                    `<p>Responda uma questão por vez. O progresso fica visível durante a avaliação.</p><div class="acoes-dialogo">${link(`responder-${prova.id}`, tentativa?.valores.size ? "Continuar avaliação" : "Começar avaliação", "botao principal")}</div>`}
            </section>` };
        }

        const podeLiberar = corretor(papel) || papel === "disciplina" || prova.autor === papel;
        return { titulo: prova.titulo, descricao, html: `<section class="painel-detalhe">
            <div class="secao-titulo"><h2>Questões publicadas</h2><strong>${total(prova)} pontos</strong></div>
            <ol class="respostas-prova">${prova.itens.map((item) => `<li><strong>${seguro(item.titulo)}</strong><span>${item.pontos} pontos</span><p>${seguro(item.texto)}</p></li>`).join("")}</ol>
            <p>${tentativa?.entregue ? "1 entrega recebida." : "A avaliação está disponível para Rafa."} ${prova.liberada ? "Gabarito liberado." : ""}</p>
            <div class="acoes-dialogo">
                ${tentativa?.entregue && corretor(papel) && !concluida(prova, tentativa) ? link(`corrigir-${prova.id}`, "Corrigir resposta de Rafa", "botao principal") : ""}
                ${tentativa?.entregue && concluida(prova, tentativa) && !prova.liberada && podeLiberar ? '<button type="button" class="botao principal" data-revisar-liberacao aria-expanded="false" aria-controls="confirmar-liberacao">Liberar resultado para Rafa</button>' : ""}
                ${link("avaliacoes", "Todas as avaliações", "botao")}
            </div>
            <div id="confirmar-liberacao" class="confirmacao-prova" hidden><p>Ao confirmar, Rafa poderá ver a pontuação e o gabarito.</p>
                <button type="button" class="botao principal" data-liberar-prova="${prova.id}">Confirmar liberação</button></div>
        </section>` };
    }

    function responder(prova) {
        if (!respostas.has(prova.id)) respostas.set(prova.id, { indice: 0, valores: new Map(), notas: new Map() });
        const tentativa = respostas.get(prova.id);
        if (tentativa.entregue) return detalhe(prova, "aluno");
        const pos = tentativa.indice;
        const item = prova.itens[pos];
        const valor = tentativa.valores.get(item.id);
        const ultima = pos === prova.itens.length - 1;
        return { titulo: prova.titulo, descricao: `${ofertas[prova.local]} · Prazo: ${prova.prazo}`, html: `<section class="painel-detalhe">
            <div class="secao-titulo"><h2>Questão ${pos + 1} de ${prova.itens.length}</h2><strong>${item.pontos} pontos</strong></div>
            <p class="categoria">${tentativa.valores.size} de ${prova.itens.length} respostas registradas</p>
            <progress value="${tentativa.valores.size}" max="${prova.itens.length}" aria-label="Respostas registradas"></progress>
            <form data-responder-prova="${prova.id}">
                <fieldset class="campo"><legend>${seguro(item.texto)}</legend>
                    ${item.opcoes ? item.opcoes.map((opcao, indice) => `<label class="escolha"><input type="radio" name="resposta" value="${indice}"${valor === String(indice) ? " checked" : ""} required> ${seguro(opcao)}</label>`).join("")
                        : `<label for="resposta-texto">Sua resposta</label><textarea id="resposta-texto" name="resposta" rows="5" required>${seguro(valor || "")}</textarea>`}
                </fieldset>
                <p class="erro" id="erro-resposta" role="alert" hidden></p>
                <div class="acoes-dialogo">
                    <button class="botao principal" type="submit">${ultima ? "Entregar avaliação" : "Salvar e avançar"}</button>
                    ${pos > 0 ? `<button class="botao" data-voltar-questao="${prova.id}" type="button">Questão anterior</button>` : ""}
                    ${link(slug(prova), "Sair da prova", "botao")}
                </div>
            </form>
        </section>` };
    }

    function correcao(prova) {
        const tentativa = respostas.get(prova.id);
        if (!tentativa?.entregue || concluida(prova, tentativa)) return detalhe(prova, "avaliacoes");
        return { titulo: `Corrigir ${prova.titulo}`, descricao: "Rafa · Respostas da avaliação", html: `<form class="painel-detalhe" data-corrigir-prova="${prova.id}">
            ${prova.itens.filter((item) => !item.opcoes).map((item) => `<div class="campo">
                <h2>${seguro(item.titulo)}</h2><p>${seguro(item.texto)}</p><blockquote>${seguro(tentativa.valores.get(item.id))}</blockquote>
                <label for="nota-${item.id}">Nota de 0 a ${item.pontos}</label><input id="nota-${item.id}" name="${item.id}" type="number" min="0" max="${item.pontos}" step="0.01" required>
            </div>`).join("")}
            <button class="botao principal" type="submit">Salvar correção</button>
        </form>` };
    }

    function listar(papel, local = null) {
        const lista = provas.filter((prova) => !local || local === prova.local).map((prova) => `<article class="registro">
            <p class="categoria">${ofertas[prova.local]} · ${prova.tipo} · ${seguro(prova.prazo)}</p>
            <h2>${link(slug(prova), prova.titulo, "link-titulo")}</h2>
            <p>${papel === "aluno" ? estadoAluno(prova) : `${prova.itens.length} questões · ${total(prova)} pontos${respostas.get(prova.id)?.entregue ? " · 1 entrega" : ""}`}</p>
        </article>`).join("");
        const criar = papel === "aluno" ? "" : `<div>${link("montar", "Montar nova avaliação", "botao principal")}</div>`;
        return `<section class="registros" aria-label="Avaliações online">${criar}${lista || '<p class="vazio">Nenhuma avaliação online publicada nesta disciplina.</p>'}</section>`;
    }

    function boletim() {
        return provas.filter((prova) => estadoAluno(prova) === "Resultado disponível").map((prova) => {
            const pontos = [...respostas.get(prova.id).notas.values()].reduce((soma, valor) => soma + valor, 0);
            return { titulo: prova.titulo, descricao: `${ofertas[prova.local]} · ${Number(pontos.toFixed(2))} / ${total(prova)} pontos`,
                rotulo: "Resultado liberado", destino: slug(prova) };
        });
    }

    function tela(rota, papel) {
        if (rota === "montar" && autores.includes(papel)) return montar(papel);
        const partes = /^(avaliacao|responder|corrigir)-([a-z0-9-]+)$/.exec(rota);
        if (!partes || !aplicavel(papel)) return null;
        const prova = encontrar(partes[2]);
        if (!prova) return null;
        if (partes[1] === "avaliacao") return detalhe(prova, papel);
        if (partes[1] === "responder" && papel === "aluno") return responder(prova);
        if (partes[1] === "corrigir" && corretor(papel)) return correcao(prova);
        return null;
    }

    function clicar(alvo, papel) {
        const dados = alvo.dataset;
        if (dados.adicionarQuestao) {
            const questao = banco.find((item) => item.id === dados.adicionarQuestao);
            const pontos = Math.min(100, Math.max(10, 100 - total(rascunho)));
            if (questao && !rascunho.itens.some((item) => item.id === questao.id)) rascunho.itens.push(comValor(questao, pontos));
            renderizar("#total-prova");
        } else if (dados.removerQuestao) {
            rascunho.itens = rascunho.itens.filter((item) => item.id !== dados.removerQuestao);
            renderizar("#total-prova");
        } else if (dados.mover) {
            const pos = rascunho.itens.findIndex((item) => item.id === dados.mover);
            const destino = pos + Number(dados.direcao);
            if (pos >= 0 && destino >= 0 && destino < rascunho.itens.length) {
                [rascunho.itens[pos], rascunho.itens[destino]] = [rascunho.itens[destino], rascunho.itens[pos]];
                renderizar(`[data-questao-montada="${dados.mover}"] input`);
                avisar(`Questão movida para a posição ${destino + 1}.`);
            }
        } else if ("rascunho" in dados) {
            avisar("Rascunho salvo nesta demonstração.");
        } else if ("publicarProva" in dados) {
            const erro = document.querySelector("#erro-prova");
            if (!rascunho.titulo.trim() || !rascunho.itens.length || total(rascunho) !== 100 || rascunho.itens.some((item) => item.pontos < 0.01)) {
                erro.textContent = "Informe o título e selecione questões com valores positivos que somem 100 pontos.";
                erro.hidden = false;
                return true;
            }
            const prova = { ...rascunho, titulo: rascunho.titulo.trim(), id: `nova-${++contador}` };
            provas.unshift(prova);
            rascunho = nova(papel);
            rascunhos.set(papel, rascunho);
            notificar("aluno", "Nova avaliação disponível", prova.titulo, slug(prova));
            notificar("admin", "Avaliação publicada", prova.titulo, slug(prova));
            ir(slug(prova));
            avisar("Avaliação publicada. Rafa já pode responder.");
        } else if (dados.voltarQuestao) {
            respostas.get(dados.voltarQuestao).indice -= 1;
            renderizar("h1");
        } else if ("revisarLiberacao" in dados) {
            const campo = document.querySelector("#confirmar-liberacao");
            campo.hidden = !campo.hidden;
            alvo.setAttribute("aria-expanded", String(!campo.hidden));
            if (!campo.hidden) campo.querySelector("button").focus();
        } else if (dados.liberarProva) {
            const prova = encontrar(dados.liberarProva);
            prova.liberada = true;
            notificar("aluno", "Resultado disponível", prova.titulo, slug(prova));
            renderizar("h1");
            avisar("Resultado liberado para o aluno.");
        } else {
            return false;
        }
        return true;
    }

    function filtrar(campo) {
        const busca = campo.value.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
        const registros = [...document.querySelectorAll("[data-busca-questao]")];
        for (const registro of registros) {
            registro.hidden = !registro.dataset.buscaQuestao.normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(busca);
        }
        document.querySelector("#sem-questoes").hidden = registros.some((registro) => !registro.hidden);
    }

    function entrada(campo) {
        if (campo.matches("[data-buscar-questao]")) filtrar(campo);
        if (campo.dataset.campoProva) {
            rascunho[campo.dataset.campoProva] = campo.value;
            if (campo.dataset.campoProva === "local") renderizar("[data-campo-prova=local]");
        }
        if (campo.dataset.pontos) {
            const item = rascunho.itens.find((questao) => questao.id === campo.dataset.pontos);
            item.pontos = Number(campo.value) || 0;
            document.querySelector("#total-prova").textContent = `${total(rascunho)} / 100 pontos`;
        }
    }

    function enviar(evento) {
        const form = evento.target;
        if (form.dataset.corrigirProva) {
            evento.preventDefault();
            const prova = encontrar(form.dataset.corrigirProva);
            const tentativa = respostas.get(prova.id);
            for (const [id, nota] of new FormData(form)) tentativa.notas.set(id, Number(nota));
            ir(slug(prova));
            avisar("Correção salva. Você já pode liberar o resultado.");
            return;
        }
        if (!form.dataset.responderProva) return;
        evento.preventDefault();
        const prova = encontrar(form.dataset.responderProva);
        const tentativa = respostas.get(prova.id);
        const pos = tentativa.indice;
        const item = prova.itens[pos];
        const valor = String(new FormData(form).get("resposta")).trim();
        if (!valor || valor === "null") {
            const erro = document.querySelector("#erro-resposta");
            erro.textContent = "Preencha sua resposta para continuar.";
            erro.hidden = false;
            return;
        }
        tentativa.valores.set(item.id, valor);
        if (item.opcoes) tentativa.notas.set(item.id, Number(valor) === item.correta ? item.pontos : 0);
        if (pos < prova.itens.length - 1) {
            tentativa.indice += 1;
            renderizar("h1");
            return;
        }
        tentativa.entregue = true;
        notificar("avaliacoes", "Avaliação entregue por Rafa", prova.titulo, slug(prova));
        aoEntregar(prova);
        ir(slug(prova));
        avisar("Avaliação entregue. Acompanhe a situação nesta tela.");
    }

    function entregas(papel) {
        if (!corretor(papel)) return [];
        return provas.filter((prova) => respostas.get(prova.id)?.entregue && !prova.liberada).map((prova) => {
            const aguardaCorrecao = !concluida(prova, respostas.get(prova.id));
            return { id: prova.id + "-revisao", destino: aguardaCorrecao ? `corrigir-${prova.id}` : slug(prova),
                local: prova.local, grupo: "hoje", quando: "Recebida agora", tipo: aguardaCorrecao ? "Correção" : "Resultados",
                titulo: prova.titulo, resumo: aguardaCorrecao ? "Rafa entregou uma resposta para você corrigir." : "O resultado está pronto para liberação.",
                botao: aguardaCorrecao ? "Corrigir avaliação" : "Ver resultado", estado: "aberta" };
        });
    }

    return { tela, listar, boletim, renderBanco, inscricoes, entregas, clicar, entrada, enviar, aplicavel };
};
