"use strict";

(() => {
    const { locais, papeis, tarefas, paginas, comuns } = window.PetiDemo;
    const modelo = document.body.dataset.modelo;
    const raiz = document.querySelector("#conteudo");
    const seletor = document.querySelector("#papel");
    const dialogo = document.querySelector("#acao");
    const detalhe = dialogo.querySelector("#detalhe");
    const status = document.querySelector("#status");
    const avisoTopo = document.querySelector("#avisos-link");
    const navegacao = document.querySelector("#navegacao");
    const modoVisualizacao = document.querySelector("#visualizacao");
    const historico = new Map();
    const mural = [];
    const log = [];
    const grupos = { hoje: "Hoje", semana: "Nesta semana", depois: "Mais adiante" };
    const filtros = { aberta: "A fazer", espera: "Em acompanhamento", feita: "Concluídas" };
    const contas = {
        "Rafa · Aluno": "aluno", "Lia · Professor de disciplina": "disciplina",
        "Davi · Professor de avaliações": "avaliacoes", "Nina · Professor de trilha": "trilha",
        "Alex · Administrador": "admin", "Jo · Monitor": "monitor",
    };
    const caixas = Object.fromEntries(Object.keys(papeis).map((chave) => [chave, []]));
    caixas.admin.push({ titulo: "Aula sem abertura", mensagem: "Análise de algoritmos · a janela de abertura terminou.", pagina: "inicio", lida: false });
    caixas.aluno.push({ titulo: "Resultado disponível", mensagem: "Lógica de programação · abra o boletim para consultar.", pagina: "boletim", lida: false });
    caixas.disciplina.push({ titulo: "Próxima aula", mensagem: "Princípio da indução · a janela de abertura está disponível.", pagina: "grade", lida: false });
    caixas.avaliacoes.push({ titulo: "Resposta recebida", mensagem: "Jo enviou a resposta de Estratégias de demonstração.", pagina: "correcao", lida: false });
    caixas.trilha.push({ titulo: "Tema pendente", mensagem: "Uma aula de Fundamentos 2027 está sem tema.", pagina: "grade", lida: false });
    caixas.monitor.push({ titulo: "Oferta atribuída", mensagem: "Acompanhe Algoritmos no cenário de monitoria.", pagina: "oferta", lida: false });

    let papel = "aluno";
    let local = papeis[papel].locais[0];
    let filtro = "aberta";
    let acao;
    let retorno;
    let pedido;
    let entrega;
    let liberarEntrega;
    let pagina = "inicio";
    let temporizador;
    let visualizando = false;

    const seguro = (valor) => String(valor).replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));

    function registrarStatus(mensagem) {
        clearTimeout(temporizador);
        status.textContent = mensagem;
        status.hidden = false;
        temporizador = setTimeout(() => { status.hidden = true; }, 5000);
    }

    function listaAtual() {
        const lista = tarefas[papel];
        return papel === "avaliacoes" ? [...lista, ...[pedido, entrega, liberarEntrega].filter(Boolean)] : lista;
    }

    function rota(destino, papelDestino = papel) {
        return `#${papelDestino}/${destino}`;
    }

    function linkTela(destino, rotulo, classe = "") {
        return `<a class="${classe}" href="${rota(destino)}">${seguro(rotulo)}</a>`;
    }

    function registrarAviso(destino, titulo, mensagem, tela) {
        caixas[destino].unshift({ titulo, mensagem, pagina: tela, lida: false });
    }

    function listarPaginas() {
        return Object.entries({ ...paginas[papel], ...comuns });
    }

    function itensDaPagina(definicao) {
        const lista = listaAtual();
        return definicao.itens.map((item) => typeof item === "string"
            ? lista.find((tarefa) => tarefa.id === item)
            : { ...item, local: item.local || local });
    }

    function procurada(id) {
        return listaAtual().find((item) => item.id === id)
            || listarPaginas().flatMap(([, definicao]) => itensDaPagina(definicao)).find((item) => item?.id === id);
    }

    function estado(tarefa) {
        return historico.get(tarefa.id)?.estado || tarefa.estado || "aberta";
    }

    function botao(tarefa, destaque = false, nome = tarefa.botao) {
        return `<button class="botao${destaque ? " principal" : ""}" type="button" data-item="${tarefa.id}">${seguro(nome)}</button>`;
    }

    function selo(tarefa) {
        const atual = estado(tarefa);
        return atual === "aberta" ? "" : `<span class="situacao ${atual}">${filtros[atual]}</span>`;
    }

    function linha(tarefa) {
        const resultado = historico.get(tarefa.id);
        return `<article class="linha">
            <div class="momento">${seguro(tarefa.quando)}</div>
            <div class="informacao">
                <p class="categoria">${seguro(tarefa.tipo)} ${modelo === "4" || pagina !== "inicio" ? `<span>· ${locais[tarefa.local].nome}</span>` : ""}</p>
                <h3>${seguro(tarefa.titulo)}</h3>
                <p class="resumo">${seguro(resultado?.mensagem || tarefa.resumo)}</p>
                ${resultado?.detalhe ? `<p class="categoria atualizacao">${seguro(resultado.detalhe)}</p>` : ""}
            </div>
            <div class="linha-acao">${selo(tarefa)}${botao(tarefa, false, estado(tarefa) === "aberta" ? tarefa.botao : "Ver detalhes")}</div>
        </article>`;
    }

    function referencias(lista, titulo) {
        if (!lista.length) return "";
        return `<aside class="referencias" aria-label="${titulo}">
            <h2>${titulo}</h2>
            <ul>${lista.map((tarefa) => `<li><button type="button" class="referencia" data-item="${tarefa.id}">
                <span class="categoria">${seguro(tarefa.tipo)}</span>
                <strong>${seguro(tarefa.titulo)}</strong>
                <span class="referencia-acao">${seguro(tarefa.botao)} <span aria-hidden="true">↗</span></span>
            </button></li>`).join("")}</ul>
        </aside>`;
    }

    function renderizarFila() {
        const perfil = papeis[papel];
        const lista = listaAtual();
        const tarefasDeAcao = lista.filter((tarefa) => !tarefa.leitura);
        const atual = tarefasDeAcao.filter((tarefa) => estado(tarefa) === filtro);
        const prioridade = filtro === "aberta" ? atual[0] : null;
        const restantes = prioridade ? atual.slice(1) : atual;
        const orientacao = {
            aberta: "Escolha uma tarefa. Você volta para esta fila ao terminar.",
            espera: "Acompanhe respostas e correções que ainda dependem de outra pessoa.",
            feita: "Consulte o que já foi resolvido.",
        };

        raiz.innerHTML = `<header class="intro">
            <p class="data-demo">Quarta-feira, 13 de janeiro</p>
            <h1 tabindex="-1">${perfil.objetivo}</h1>
            <p class="subtitulo">Olá, ${perfil.pessoa}. ${orientacao[filtro]}</p>
        </header>
        <div class="modo-fila" role="group" aria-label="Filtrar tarefas por situação">
            ${Object.entries(filtros).map(([chave, rotulo]) => `<button type="button" data-filtro="${chave}" aria-pressed="${filtro === chave}">
                ${rotulo} <span>${tarefasDeAcao.filter((tarefa) => estado(tarefa) === chave).length}</span>
            </button>`).join("")}
        </div>
        ${prioridade ? `<section class="prioridade" aria-label="Próxima ação">
            <div class="prioridade-conteudo">
                <p class="prioridade-label">Próxima ação <span aria-hidden="true">·</span> ${seguro(prioridade.quando)}</p>
                <h2>${seguro(prioridade.titulo)}</h2>
                <p class="prioridade-local">${locais[prioridade.local].nome} · ${seguro(prioridade.tipo)}</p>
                <p class="prioridade-resumo">${seguro(prioridade.resumo)}</p>
                ${botao(prioridade, true)}
            </div>
            <div class="grafismo" aria-hidden="true"><i></i><i></i><i></i><b>↗</b></div>
        </section>` : ""}
        <div class="fila-inferior">
            <section class="lista" aria-label="${filtros[filtro]}">
                <h2>${prioridade ? "Outras tarefas" : filtros[filtro]}</h2>
                ${restantes.length ? restantes.map(linha).join("") : `<p class="vazio">${prioridade ? "Você tem uma única tarefa nesta fila." : "Nenhuma tarefa nesta situação."}</p>`}
            </section>
            ${referencias(lista.filter((tarefa) => tarefa.leitura), "Consultar")}
        </div>`;
    }

    function renderizarEspaco() {
        const perfil = papeis[papel];
        const ambiente = locais[local];
        const lista = listaAtual().filter((tarefa) => tarefa.local === local);
        const acoes = lista.filter((tarefa) => !tarefa.leitura);
        const quantas = acoes.filter((tarefa) => estado(tarefa) === "aberta").length;
        const consulta = lista.filter((tarefa) => tarefa.leitura);
        const legenda = perfil.pessoa + " · " + perfil.nome;
        raiz.innerHTML = `<div class="espaco">
            <header class="contexto ${ambiente.cor}">
                <div class="contexto-texto">
                    <p class="categoria">${ambiente.trilha}</p>
                    <h1 tabindex="-1">${ambiente.nome}</h1>
                    <p class="contexto-pessoa">${legenda}</p>
                </div>
                <div class="contexto-controle">
                    <label for="local">Trocar ${["trilha", "admin"].includes(papel) ? "trilha" : "disciplina"}</label>
                    <select id="local">${perfil.locais.map((chave) => `<option value="${chave}"${local === chave ? " selected" : ""}>${locais[chave].nome}</option>`).join("")}</select>
                </div>
                <div class="marca-contexto" aria-hidden="true">${ambiente.sigla}</div>
            </header>
            <div class="mapa">
                <section class="cronologia" aria-label="Linha do tempo">
                    <div class="mapa-titulo"><div><h2>Linha do tempo</h2><p>Quarta-feira, 13 de janeiro</p></div><span class="contagem">${quantas === 1 ? "1 ação pendente" : `${quantas} ações pendentes`}</span></div>
                    ${Object.entries(grupos).map(([grupo, rotulo]) => {
                        const eventos = acoes.filter((tarefa) => tarefa.grupo === grupo);
                        return eventos.length ? `<div class="periodo"><h3 class="periodo-titulo">${rotulo}</h3><div class="eventos">${eventos.map(linha).join("")}</div></div>` : "";
                    }).join("") || '<p class="vazio">Nenhuma ação na linha do tempo deste espaço.</p>'}
                </section>
                <aside class="lado">
                    <section class="atalhos"><h2>Áreas do seu papel</h2><ul>${Object.entries(paginas[papel]).slice(0, 5).map(([slug, definicao]) =>
                        `<li>${linkTela(slug, definicao.titulo)}</li>`).join("")}</ul>${linkTela("telas", "Ver todas as áreas", "ver-telas")}</section>
                    ${referencias(consulta, "Materiais e registros")}
                </aside>
            </div>
        </div>`;
    }

    function cabecalho(titulo, descricao) {
        return `<header class="intro pagina-intro">
            ${linkTela("inicio", modelo === "4" ? "← Voltar à fila" : "← Voltar ao espaço", "voltar")}
            <h1 tabindex="-1">${seguro(titulo)}</h1>
            <p class="subtitulo">${seguro(descricao)}</p>
        </header>`;
    }

    function renderizarCatalogo() {
        raiz.innerHTML = cabecalho("Áreas do PETI", `Telas disponíveis para ${papeis[papel].nome.toLowerCase()} na demonstração.`)
            + `<div class="catalogo">${listarPaginas().map(([slug, definicao]) => `<a class="area" href="${rota(slug)}">
                <strong>${seguro(definicao.titulo)}</strong><span>${seguro(definicao.descricao)}</span><b aria-hidden="true">↗</b>
            </a>`).join("")}</div>`;
    }

    function renderizarAvisos() {
        const caixa = caixas[papel];
        raiz.innerHTML = cabecalho("Notificações", "Os avisos ficam aqui depois que o banner desaparece.")
            + `<section class="lista avisos" aria-label="Caixa de notificações">
                ${caixa.some((item) => !item.lida) ? '<button class="botao" type="button" data-ler="todas">Marcar todas como lidas</button>' : ""}
                ${caixa.length ? caixa.map((item, indice) => `<article class="registro">
                    <p class="categoria">${item.lida ? "Lida" : "Não lida"}</p><h2>${seguro(item.titulo)}</h2><p>${seguro(item.mensagem)}</p>
                    <div class="acoes-dialogo">${linkTela(item.pagina, "Abrir assunto", "botao")}
                    ${item.lida ? "" : `<button class="botao" type="button" data-ler="${indice}">Marcar como lida</button>`}</div>
                </article>`).join("") : '<p class="vazio">Nenhum aviso nesta caixa.</p>'}
            </section>`;
    }

    function renderizarPagina(definicao) {
        const itens = itensDaPagina(definicao).filter(Boolean);
        if (pagina === "justificativas" && papel === "avaliacoes" && pedido) itens.unshift(pedido);
        if (pagina === "correcao" && papel === "avaliacoes" && entrega) itens.unshift(entrega);
        if (pagina === "resultados" && papel === "avaliacoes" && liberarEntrega) itens.unshift(liberarEntrega);
        const { caminhos } = definicao;
        const registros = pagina === "calendario" && papel === "monitor"
            ? definicao.registros.filter((registro) => registro.descricao.includes("Algoritmos"))
            : [...definicao.registros];
        if (pagina === "mural") {
            registros.unshift(...mural.filter((registro) => {
                if (papel === "admin") return true;
                if (papel === "monitor") return registro.local === "algoritmos";
                if (papel === "trilha") return registro.local === local;
                return papeis[papel].locais.includes(registro.local) || registro.local === "fundamentos";
            }));
        }
        if (pagina === "log") registros.unshift(...log);
        if (pagina === "calendario" && historico.has("remarcar") && ["aluno", "disciplina", "trilha", "admin"].includes(papel)) {
            registros[1] = { titulo: historico.get("remarcar").detalhe, descricao: "Análise de algoritmos · Algoritmos.", rotulo: "Aula reagendada" };
        }
        raiz.innerHTML = cabecalho(definicao.titulo, definicao.descricao)
            + (caminhos.length ? `<nav class="caminhos" aria-label="Continuar neste fluxo">${caminhos.map(({ pagina: destino, titulo }) => linkTela(destino, titulo, "botao")).join("")}</nav>` : "")
            + `<div class="miolo-pagina">
                ${itens.length ? `<section class="lista" aria-label="Ações desta tela"><h2>Ações e consultas</h2>${itens.map(linha).join("")}</section>` : ""}
                ${registros.length ? `<section class="registros" aria-label="Dados de exemplo">${registros.map((registro) => `<article class="registro">
                    ${registro.rotulo ? `<p class="categoria">${seguro(registro.rotulo)}</p>` : ""}
                    <h2>${seguro(registro.titulo)}</h2><p>${seguro(registro.descricao)}</p>
                </article>`).join("")}</section>` : ""}
            </div>`;
    }

    function renderizar() {
        const contagem = caixas[papel].filter((item) => !item.lida).length;
        avisoTopo.href = rota("notificacoes");
        avisoTopo.innerHTML = `Notificações${contagem ? ` <span class="badge" aria-label="${contagem} não lidas">${contagem}</span>` : ""}`;
        avisoTopo.setAttribute("aria-current", pagina === "notificacoes" ? "page" : "false");
        navegacao.innerHTML = `<a href="${rota("inicio")}" aria-current="${pagina === "inicio" ? "page" : "false"}">${modelo === "4" ? "Minha fila" : "Meu espaço"}</a>
            <a href="${rota("telas")}" aria-current="${pagina === "telas" ? "page" : "false"}">Todas as telas</a>
            <a href="${rota("perfil")}" aria-current="${pagina === "perfil" ? "page" : "false"}">Conta</a>`;
        modoVisualizacao.hidden = !visualizando;
        if (pagina === "telas") renderizarCatalogo();
        else if (pagina === "notificacoes") renderizarAvisos();
        else if (Object.hasOwn(paginas[papel], pagina)) renderizarPagina(paginas[papel][pagina]);
        else if (Object.hasOwn(comuns, pagina)) renderizarPagina(comuns[pagina]);
        else if (pagina !== "inicio") raiz.innerHTML = cabecalho("Tela indisponível", "Esta tela fica fora do papel selecionado. Abra as áreas disponíveis para continuar.") + linkTela("telas", "Ver áreas deste papel", "botao");
        else if (modelo === "4") renderizarFila();
        else renderizarEspaco();
        raiz.dataset.tela = pagina;
        raiz.dataset.papel = papel;
    }

    function campo(dados, indice) {
        const { nome, rotulo, tipo, opcoes, maximo, aceitar, obrigatorio } = dados;
        const id = `campo-${indice}`;
        const requerido = obrigatorio ? " required" : "";
        if (tipo === "radio" || tipo === "checkbox") {
            return `<fieldset class="campo"><legend>${rotulo}</legend>${opcoes.map((opcao, pos) => `<label class="escolha">
                <input type="${tipo}" name="${nome}" value="${seguro(opcao)}"${tipo === "radio" && pos === 0 ? requerido : ""}> ${seguro(opcao)}
            </label>`).join("")}</fieldset>`;
        }
        let entrada;
        if (tipo === "textarea") {
            entrada = `<textarea id="${id}" name="${nome}" rows="4"${requerido}></textarea>`;
        } else if (tipo === "select") {
            entrada = `<select id="${id}" name="${nome}"${requerido}><option value="">Selecione</option>${opcoes.map((opcao) => `<option>${seguro(opcao)}</option>`).join("")}</select>`;
        } else {
            const limites = tipo === "number" ? ` min="0" max="${maximo}" step="0.5"` : "";
            const arquivo = aceitar ? ` accept="${aceitar}"` : "";
            entrada = `<input id="${id}" name="${nome}" type="${tipo}"${limites}${arquivo}${requerido}>`;
        }
        return `<div class="campo"><label for="${id}">${rotulo}</label>${entrada}</div>`;
    }

    function renderizarAcao() {
        const { tarefa, indice, valores } = acao;
        const atual = estado(tarefa);
        const etapa = atual === "aberta" ? tarefa.etapas?.[indice] : null;
        const passos = tarefa.etapas?.length || 0;
        const descricao = historico.get(tarefa.id)?.mensagem || tarefa.detalhe || tarefa.resumo;
        detalhe.innerHTML = `
            <p class="categoria">${locais[tarefa.local].nome} · ${seguro(tarefa.tipo)}</p>
            <h2 id="acao-titulo" tabindex="-1">${seguro(etapa?.titulo || tarefa.titulo)}</h2>
            ${etapa ? `<form id="passo">
                ${passos > 1 ? `<p class="passos">${seguro(tarefa.titulo)} · Etapa ${indice + 1} de ${passos}</p>` : ""}
                ${etapa.texto ? `<p>${seguro(etapa.texto)}</p>` : ""}
                ${etapa.mostrar ? `<p class="revisao">${seguro(valores[etapa.mostrar])}</p>` : ""}
                ${(etapa.campos || []).map(campo).join("")}
                <p class="erro" id="erro" role="alert" hidden></p>
                <p class="processando" role="status" hidden>Processando a solicitação…</p>
                <div class="acoes-dialogo">
                    <button class="botao principal" type="submit">${seguro(etapa.enviar)}</button>
                    <button class="botao" type="button" data-fechar>Cancelar</button>
                </div>
            </form>` : `<p>${seguro(descricao)}</p><div class="acoes-dialogo"><button class="botao principal" type="button" data-fechar>Voltar</button></div>`}
            <details class="requisito"><summary>Requisitos relacionados</summary><p>${seguro(tarefa.rf)}</p></details>`;
    }

    function abrir(tarefa, origem) {
        retorno = origem;
        acao = { tarefa, indice: 0, valores: {} };
        renderizarAcao();
        dialogo.showModal();
        detalhe.querySelector("h2").focus();
    }

    function guardarCampos(formulario, campos) {
        const dados = new FormData(formulario);
        for (const configuracao of campos) {
            const { nome, rotulo, tipo, obrigatorio } = configuracao;
            const valores = dados.getAll(nome).map((valor) => typeof valor === "string" ? valor.trim() : valor.name);
            if (obrigatorio && !valores.some(Boolean)) {
                formulario.querySelector("#erro").hidden = false;
                formulario.querySelector("#erro").textContent = `Preencha o campo “${rotulo}” para continuar.`;
                formulario.elements.namedItem(nome)?.[0]?.focus();
                if (formulario.elements.namedItem(nome) instanceof HTMLElement) formulario.elements.namedItem(nome).focus();
                return false;
            }
            if (tipo === "file" && valores.some((valor) => !valor.toLowerCase().endsWith(".pdf"))) {
                formulario.querySelector("#erro").hidden = false;
                formulario.querySelector("#erro").textContent = "Selecione um arquivo com extensão .pdf.";
                formulario.elements.namedItem(nome).focus();
                return false;
            }
            acao.valores[nome] = valores.join(" · ");
        }
        return true;
    }

    function atualizarPedido(tarefa, valores) {
        if (tarefa.id === "justificar") {
            pedido = {
                id: "revisar-rafa", local: tarefa.local, grupo: "hoje", quando: "Agora", tipo: "Justificativa",
                titulo: "Revisar a justificativa de Rafa", resumo: "Nova solicitação para a aula de Introdução a algoritmos.",
                botao: "Revisar pedido", rf: "RF-19", resultado: "Decisão registrada para Rafa.",
                etapas: [{
                    texto: `Motivo informado por Rafa: ${valores.motivo}`,
                    campos: [{ nome: "decisao", rotulo: "Decisão", tipo: "radio", opcoes: ["Aprovar", "Rejeitar"], obrigatorio: true }],
                    enviar: "Registrar decisão",
                }],
            };
            registrarAviso("avaliacoes", "Nova justificativa de Rafa", "A solicitação está disponível para revisão.", "justificativas");
            registrarAviso("admin", "Justificativa recebida", "Rafa enviou uma justificativa para Algoritmos.", "frequencia");
        }
        if (tarefa.id === "revisar-rafa") {
            const mensagem = valores.decisao === "Aprovar"
                ? "Sua justificativa foi aprovada. A aula deixa de contar como falta no cálculo."
                : "Sua justificativa foi rejeitada. A falta continua no cálculo.";
            historico.set("justificar", { estado: "feita", mensagem });
            registrarAviso("aluno", "Justificativa revisada", mensagem, "justificativas");
        }
        if (tarefa.id === "pdf") {
            const modeloCorrecao = paginas.avaliacoes.correcao.itens[1];
            entrega = { ...modeloCorrecao, id: "corrigir-rafa-pdf", titulo: "Corrigir o PDF de Rafa", local: "algoritmos", grupo: "hoje",
                etapas: [{ ...modeloCorrecao.etapas[0], texto: "Rafa enviou um PDF de exemplo para Ordenação e busca. Use a nota para concluir a simulação." }] };
            registrarAviso("avaliacoes", "Nova entrega em PDF", "Rafa enviou uma resposta para Ordenação e busca.", "correcao");
        }
        if (tarefa.id === "corrigir-rafa-pdf") {
            const nota = valores.nota;
            liberarEntrega = {
                id: "liberar-rafa-pdf", titulo: "Liberar resultado de Ordenação e busca", local: "algoritmos",
                grupo: "hoje", quando: "Já corrigida", tipo: "Resultados", rf: "RF-33",
                resumo: "A correção está salva. Confirme a liberação para que o aluno veja o resultado.",
                botao: "Revisar liberação", resultado: "Resultado disponibilizado ao aluno.", nota,
                etapas: [{ texto: `Nota a liberar para Rafa: ${nota} de 100 pontos.`, enviar: "Confirmar liberação" }],
            };
        }
        if (tarefa.id === "liberar-rafa-pdf") {
            const mensagem = `Resultado liberado: ${tarefa.nota} de 100 pontos no cenário de exemplo.`;
            historico.set("pdf", { estado: "feita", mensagem });
            registrarAviso("aluno", "Resultado da entrega em PDF disponível", mensagem, "entrega");
        }
        if (tarefa.id === "remarcar" || tarefa.id.includes("-avaliacao") || ["aval-criar", "aval-montar", "disc-cancelar", "disc-reativar", "disc-avulsa"].includes(tarefa.id)) {
            registrarAviso("admin", tarefa.titulo, tarefa.resultado, "log");
        }
        if (tarefa.id === "remarcar") {
            registrarAviso("aluno", "Aula reagendada: Análise de algoritmos", `Novo horário no cenário: ${valores.horario}.`, "calendario");
        }
        if (["postar", "monitor-aviso", "material", "aviso-geral", "admin-mural"].includes(tarefa.id)) {
            const titulo = valores.titulo || tarefa.titulo;
            const descricao = valores.mensagem || valores.texto || tarefa.resultado;
            mural.unshift({ titulo, descricao, local: tarefa.local, rotulo: `Publicado por ${papeis[papel].pessoa}` });
            if (tarefa.local !== "oficinas") registrarAviso("aluno", titulo, descricao, "mural");
        }
        if (tarefa.id === "gabarito") {
            registrarAviso("aluno", "Gabarito de Argumentação liberado", "O resultado está disponível para consulta no boletim.", "boletim");
        }
        if (tarefa.id === "aval-pedir" || tarefa.id === "trilha-monitor") {
            registrarAviso("admin", tarefa.titulo, "Uma nova solicitação aguarda análise.", "pedidos");
        }
        if (tarefa.id === "admin-pedido") {
            registrarAviso("avaliacoes", "Pedido de edição revisado", `Decisão registrada: ${valores.decisao.toLowerCase()}.`, "banco");
        }
        if (["remarcar", "importar", "migrar", "admin-papel", "admin-monitor", "admin-pedido"].includes(tarefa.id)) {
            log.unshift({ titulo: tarefa.titulo, descricao: tarefa.resultado, rotulo: `${papeis[papel].pessoa} · agora` });
        }
    }

    seletor.innerHTML = Object.entries(papeis).map(([chave, perfil]) => `<option value="${chave}">${perfil.nome}</option>`).join("");
    seletor.addEventListener("change", () => {
        visualizando = false;
        location.hash = rota("inicio", seletor.value);
    });

    function mudarTela(focar = true) {
        const [novoPapel, novaPagina] = location.hash.slice(1).split("/");
        const valido = Object.hasOwn(papeis, novoPapel) ? novoPapel : "aluno";
        if (valido !== papel) {
            papel = valido;
            local = papeis[papel].locais[0];
            filtro = "aberta";
        }
        pagina = novaPagina && /^[a-z-]+$/.test(novaPagina) && Object.hasOwn(papeis, novoPapel) ? novaPagina : "inicio";
        seletor.value = papel;
        renderizar();
        if (focar) raiz.querySelector("h1").focus();
    }

    window.addEventListener("hashchange", () => mudarTela());
    modoVisualizacao.querySelector("button").addEventListener("click", () => {
        visualizando = false;
        location.hash = rota("visualizacao", "admin");
        registrarStatus("Você voltou à administração.");
    });

    raiz.addEventListener("change", (evento) => {
        if (evento.target.id !== "local") return;
        local = evento.target.value;
        status.hidden = true;
        renderizar();
        raiz.querySelector("#local").focus();
    });

    raiz.addEventListener("click", (evento) => {
        const alvo = evento.target.closest("button");
        if (!alvo) return;
        if (alvo.dataset.filtro) {
            filtro = alvo.dataset.filtro;
            status.hidden = true;
            renderizar();
            raiz.querySelector(`[data-filtro="${filtro}"]`).focus();
        } else if (alvo.dataset.item) {
            const tarefa = procurada(alvo.dataset.item);
            if (tarefa) abrir(tarefa, alvo);
        } else if (alvo.dataset.ler) {
            const caixa = caixas[papel];
            if (alvo.dataset.ler === "todas") caixa.forEach((item) => { item.lida = true; });
            else caixa[Number(alvo.dataset.ler)].lida = true;
            renderizar();
            raiz.querySelector("h1").focus();
            registrarStatus("Leitura registrada.");
        }
    });

    dialogo.addEventListener("click", (evento) => {
        if (evento.target.closest("[data-fechar]")) dialogo.close();
    });

    dialogo.addEventListener("close", () => {
        if (retorno?.isConnected) retorno.focus();
        else raiz.querySelector("h1").focus();
    });

    dialogo.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const formulario = evento.target;
        if (formulario.dataset.processando) return;
        const { tarefa, indice, valores } = acao;
        if (!guardarCampos(formulario, tarefa.etapas[indice].campos || [])) return;
        if (indice + 1 < tarefa.etapas.length) {
            acao.indice += 1;
            renderizarAcao();
            detalhe.querySelector("h2").focus();
            return;
        }
        formulario.dataset.processando = "true";
        formulario.querySelectorAll("button").forEach((botaoFormulario) => { botaoFormulario.disabled = true; });
        formulario.querySelector(".processando").hidden = false;
        const fechar = dialogo.querySelector(".fechar");
        fechar.disabled = true;
        const bloquearFechamento = (event) => event.preventDefault();
        dialogo.addEventListener("cancel", bloquearFechamento);
        setTimeout(() => {
            dialogo.removeEventListener("cancel", bloquearFechamento);
            fechar.disabled = false;
            const detalhe = valores.horario || valores.destino || valores.alunos || valores.titulo;
            historico.set(tarefa.id, { estado: tarefa.apos || "feita", mensagem: tarefa.resultado, detalhe });
            atualizarPedido(tarefa, valores);
            if (tarefa.id === "alerta") caixas.admin.find((item) => item.titulo === "Aula sem abertura").lida = true;
            if (tarefa.id === "admin-visualizar" || tarefa.id === "login-demo") {
                visualizando = tarefa.id === "admin-visualizar";
                location.hash = rota("inicio", contas[valores.visao || valores.conta]);
                if (tarefa.id === "login-demo") historico.delete(tarefa.id);
            }
            renderizar();
            dialogo.close();
            registrarStatus(tarefa.resultado);
        }, 320);
    });

    mudarTela(false);
})();
