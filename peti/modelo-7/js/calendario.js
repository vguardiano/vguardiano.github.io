/* Calendário de aulas (dia/semana/mês/ano) das grades do professor e do aluno.
 *
 * Lê o contêiner #calendario (data-data-inicial="AAAA-MM-DD", data-modo) e os
 * dados em <script type="application/json">: #dados-calendario (aulas) e,
 * se houver, #dados-semanas-trilha (selo da semana curricular). Clicar numa aula
 * dispara "aula-clicada" no contêiner (detail = dados da aula); quem usa o
 * calendário decide o que fazer com ela. */
/* Cópia de static/js/calendario_aulas.js, com 3 mudanças para o protótipo:
   1. vira a função iniciarCalendario(raiz), que o protótipo chama depois de desenhar a tela;
   2. "hoje" é o dia da demonstração (data-hoje); 3. a aula pode trazer a própria cor (aula.cor). */
function iniciarCalendario(RAIZ) {
    RAIZ = RAIZ || document;
    var CONTAINER = RAIZ.querySelector("#calendario");
    if (!CONTAINER) return;
    var TODAS_AULAS = JSON.parse(RAIZ.querySelector("#dados-calendario").textContent);
    var ELEMENTO_SEMANAS = RAIZ.querySelector("#dados-semanas-trilha");
    var SEMANAS_TRILHA = ELEMENTO_SEMANAS ? JSON.parse(ELEMENTO_SEMANAS.textContent) : [];
    function rotuloDa(aula) { return aula.rotulo || aula.disciplina; }

    var PALETA = ["#2f5fd1", "#1a7f4f", "#b3261e", "#8a6100", "#6b3fa0", "#0f7d8c", "#c0562b", "#4a5568"];
    function corDisciplina(nome) {
        var soma = 0;
        for (var i = 0; i < nome.length; i += 1) soma += nome.charCodeAt(i);
        return PALETA[soma % PALETA.length];
    }

    // ---- Datas: sempre via "T00:00:00" local pra não sofrer o
    // deslocamento de fuso horário do parse padrão de "YYYY-MM-DD"
    // (mesmo cuidado já usado no preview de data_fim do wizard de trilha).
    function paraData(iso) { return new Date(iso + "T00:00:00"); }
    function pad2(n) { return n < 10 ? "0" + n : String(n); }
    function chaveISO(data) {
        return data.getFullYear() + "-" + pad2(data.getMonth() + 1) + "-" + pad2(data.getDate());
    }
    function somarDias(data, n) {
        var d = new Date(data);
        d.setDate(d.getDate() + n);
        return d;
    }
    function somarMeses(data, n) {
        var d = new Date(data);
        d.setMonth(d.getMonth() + n);
        return d;
    }
    function inicioDaSemana(data) {
        var diasDesdeSegunda = (data.getDay() + 6) % 7;
        return somarDias(data, -diasDesdeSegunda);
    }
    function mesmoDia(a, b) {
        return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }

    // Qual "semana curricular" (1..numero_semanas) contém essa data --
    // null se cair fora de todas (antes/depois da trilha, ou dentro do
    // recesso). Usado pra mostrar "Semana N" na barra do calendário
    // conforme o usuário navega, além dos quadrados de "Detalhes e edição".
    function semanaCurricularDe(data) {
        for (var i = 0; i < SEMANAS_TRILHA.length; i += 1) {
            var semana = SEMANAS_TRILHA[i];
            if (data >= paraData(semana.inicio) && data <= paraData(semana.fim)) return semana.numero;
        }
        return null;
    }

    // Todas as semanas curriculares distintas cobertas pelo período
    // exibido no momento -- no modo "semana" os 7 dias exibidos podem
    // cair em duas semanas curriculares diferentes (trilha que não
    // começa numa segunda), então o selo da barra do calendário
    // precisa listar as duas, não só a da data-âncora.
    function semanasCurricularesDoPeriodo() {
        var datas;
        if (estado.modo === "semana") {
            var inicio = inicioDaSemana(estado.data);
            datas = [];
            for (var i = 0; i < 7; i += 1) datas.push(somarDias(inicio, i));
        } else {
            datas = [estado.data];
        }
        var numeros = [];
        datas.forEach(function (data) {
            var numero = semanaCurricularDe(data);
            if (numero && numeros.indexOf(numero) === -1) numeros.push(numero);
        });
        return numeros;
    }

    function formatarListaSemanas(numeros) {
        if (numeros.length === 1) return "Semana curricular " + numeros[0];
        return "Semanas curriculares " + numeros.slice(0, -1).join(", ") + " e " + numeros[numeros.length - 1];
    }

    var aulasPorDia = {};
    TODAS_AULAS.forEach(function (aula) {
        (aulasPorDia[aula.data] = aulasPorDia[aula.data] || []).push(aula);
    });

    // Faixa de horário da grade: calculada a cada renderização a partir
    // só das aulas do período exibido no momento (dias visíveis em modo
    // semana/dia), não da trilha inteira -- uma aula tardia isolada
    // numa única semana não deve esticar a grade de TODAS as semanas,
    // só da que a contém. Margem de 1h pra cima/baixo; fallback 7h-22h
    // se o período não tiver nenhuma aula.
    function calcularFaixaDeHorarioParaDias(dias) {
        var chaves = dias.map(chaveISO);
        var minutos = [];
        TODAS_AULAS.forEach(function (aula) {
            if (chaves.indexOf(aula.data) === -1) return;
            minutos.push(paraMinutos(aula.inicio), paraMinutos(aula.fim));
        });
        if (!minutos.length) return { inicio: 7 * 60, fim: 22 * 60 };
        return {
            inicio: Math.max(0, Math.floor(Math.min.apply(null, minutos) / 60) * 60 - 60),
            fim: Math.min(24 * 60, Math.ceil(Math.max.apply(null, minutos) / 60) * 60 + 60),
        };
    }

    function paraMinutos(horaTexto) {
        var partes = horaTexto.split(":");
        return parseInt(partes[0], 10) * 60 + parseInt(partes[1], 10);
    }

    var hoje = CONTAINER.dataset.hoje ? paraData(CONTAINER.dataset.hoje) : new Date();
    hoje.setHours(0, 0, 0, 0);
    // Sem data pedida, abre em hoje. Datas pedidas valem como estão.
    var dataInicial = CONTAINER.dataset.dataInicial ? paraData(CONTAINER.dataset.dataInicial) : hoje;
    var MODOS = ["dia", "semana", "mes", "ano"];
    var modoInicial = MODOS.indexOf(CONTAINER.dataset.modo) === -1 ? "semana" : CONTAINER.dataset.modo;

    var estado = { modo: modoInicial, data: dataInicial };

    function criarEvento(aula, curto) {
        var link = document.createElement("a");
        link.href = "#aula-" + aula.id;
        link.className = "cal-evento" + (aula.cancelada ? " cancelada" : "");
        link.style.background = aula.cor || corDisciplina(aula.disciplina);
        link.textContent = curto ? (aula.inicio + " " + rotuloDa(aula)) : (aula.inicio + "–" + aula.fim + " " + rotuloDa(aula));
        link.dataset.aula = aula.id;
        link.title = rotuloDa(aula) + (aula.titulo ? " — " + aula.titulo : "");
        link.addEventListener("click", function (evento) {
            evento.preventDefault();
            CONTAINER.dispatchEvent(new CustomEvent("aula-clicada", { detail: aula, bubbles: true }));
        });
        return link;
    }

    // ---- Mês ----
    function renderizarMes(corpo, dataBase) {
        var mes = document.createElement("div");
        var nomesDias = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
        var cabecalho = document.createElement("div");
        cabecalho.className = "cal-cabecalho-dias";
        nomesDias.forEach(function (nome) {
            var div = document.createElement("div");
            div.textContent = nome;
            cabecalho.appendChild(div);
        });
        mes.appendChild(cabecalho);

        var primeiroDoMes = new Date(dataBase.getFullYear(), dataBase.getMonth(), 1);
        var inicioGrade = inicioDaSemana(primeiroDoMes);
        var grade = document.createElement("div");
        grade.className = "cal-mes-grade";

        var semanaCurricularAnterior = null;
        for (var i = 0; i < 42; i += 1) {
            var dia = somarDias(inicioGrade, i);
            var celula = document.createElement("div");
            celula.className = "cal-mes-dia";
            if (dia.getMonth() !== dataBase.getMonth()) celula.classList.add("fora-do-mes");
            if (mesmoDia(dia, hoje)) celula.classList.add("hoje");

            // Divisória: uma semana curricular pode não bater com a
            // semana de calendário (segunda-domingo) se a trilha não
            // começa numa segunda -- aqui marca visualmente onde uma
            // semana curricular termina e a próxima começa.
            var numeroSemanaDia = semanaCurricularDe(dia);
            if (i > 0 && numeroSemanaDia !== semanaCurricularAnterior) {
                celula.classList.add("nova-semana-curricular");
            }
            semanaCurricularAnterior = numeroSemanaDia;

            var linhaTopo = document.createElement("div");
            linhaTopo.className = "cal-mes-dia-topo";
            var numero = document.createElement("span");
            numero.className = "cal-mes-dia-numero";
            numero.textContent = dia.getDate();
            linhaTopo.appendChild(numero);
            if (numeroSemanaDia) {
                var semanaLabel = document.createElement("span");
                semanaLabel.className = "cal-mes-dia-semana";
                semanaLabel.textContent = numeroSemanaDia;
                linhaTopo.appendChild(semanaLabel);
            }
            celula.appendChild(linhaTopo);

            var eventosDoDia = aulasPorDia[chaveISO(dia)] || [];
            var eventosContainer = document.createElement("div");
            eventosDoDia.slice(0, 3).forEach(function (aula) { eventosContainer.appendChild(criarEvento(aula, true)); });
            if (eventosDoDia.length > 3) {
                var mais = document.createElement("span");
                mais.className = "cal-mais";
                mais.textContent = "+" + (eventosDoDia.length - 3) + " mais";
                eventosContainer.appendChild(mais);
            }
            celula.appendChild(eventosContainer);
            grade.appendChild(celula);
        }
        mes.appendChild(grade);
        corpo.appendChild(mes);
    }

    // ---- Semana / Dia (grade de horas) ----
    function renderizarGradeDeHoras(corpo, dias) {
        var PX_POR_HORA = 48;
        var faixa = calcularFaixaDeHorarioParaDias(dias);
        var minutoInicioGrade = faixa.inicio;
        var minutoFimGrade = faixa.fim;
        var totalMinutos = minutoFimGrade - minutoInicioGrade;
        var alturaTotal = (totalMinutos / 60) * PX_POR_HORA;

        // Uma semana curricular pode não bater com a semana de
        // calendário se a trilha não começa numa segunda -- calculado
        // uma vez aqui e reaproveitado nos cabeçalhos e nas colunas,
        // pra marcar visualmente onde uma semana curricular termina
        // e a próxima começa dentro do período exibido.
        var semanasCurricularesPorDia = dias.map(function (dia) { return semanaCurricularDe(dia); });

        var cabecalho = document.createElement("div");
        cabecalho.className = "cal-semana-cabecalho";
        cabecalho.style.gridTemplateColumns = "3.2rem repeat(" + dias.length + ", 1fr)";
        var gutterVazio = document.createElement("div");
        cabecalho.appendChild(gutterVazio);
        dias.forEach(function (dia, indice) {
            var celula = document.createElement("div");
            celula.className = "cal-dia-cabecalho" + (mesmoDia(dia, hoje) ? " hoje" : "");
            if (indice > 0 && semanasCurricularesPorDia[indice] !== semanasCurricularesPorDia[indice - 1]) {
                celula.classList.add("nova-semana-curricular");
            }
            var nome = document.createElement("span");
            nome.className = "cal-dia-nome";
            nome.textContent = dia.toLocaleDateString("pt-BR", { weekday: "short" });
            var numero = document.createElement("span");
            numero.className = "cal-dia-numero";
            numero.textContent = dia.getDate();
            celula.appendChild(nome);
            celula.appendChild(numero);
            if (semanasCurricularesPorDia[indice]) {
                var semanaLabel = document.createElement("span");
                semanaLabel.className = "cal-dia-semana-curricular";
                semanaLabel.textContent = "Sem. " + semanasCurricularesPorDia[indice];
                celula.appendChild(semanaLabel);
            }
            cabecalho.appendChild(celula);
        });
        corpo.appendChild(cabecalho);

        var grade = document.createElement("div");
        grade.className = "cal-grade-horas";
        grade.style.gridTemplateColumns = "3.2rem repeat(" + dias.length + ", 1fr)";
        grade.style.height = alturaTotal + "px";
        // grid-template-rows explícito (não só height no container):
        // com uma única row implícita "auto", o navegador não é
        // obrigado a esticar gutter/colunas até o fim do container --
        // isso garante que cada coluna realmente tenha alturaTotal
        // de altura, base pro position:absolute dos eventos dentro dela.
        grade.style.gridTemplateRows = alturaTotal + "px";

        var gutter = document.createElement("div");
        gutter.className = "cal-gutter-horas";
        for (var minuto = minutoInicioGrade; minuto <= minutoFimGrade; minuto += 60) {
            var rotulo = document.createElement("div");
            rotulo.className = "cal-hora-rotulo";
            rotulo.style.top = ((minuto - minutoInicioGrade) / 60) * PX_POR_HORA + "px";
            rotulo.textContent = pad2(Math.floor(minuto / 60)) + ":00";
            gutter.appendChild(rotulo);
        }
        grade.appendChild(gutter);

        dias.forEach(function (dia, indice) {
            var coluna = document.createElement("div");
            coluna.className = "cal-dia-coluna";
            if (indice > 0 && semanasCurricularesPorDia[indice] !== semanasCurricularesPorDia[indice - 1]) {
                coluna.classList.add("nova-semana-curricular");
            }

            for (var m = minutoInicioGrade; m <= minutoFimGrade; m += 60) {
                var linha = document.createElement("div");
                linha.className = "cal-linha-hora";
                linha.style.top = ((m - minutoInicioGrade) / 60) * PX_POR_HORA + "px";
                coluna.appendChild(linha);
            }

            var eventosDoDia = aulasPorDia[chaveISO(dia)] || [];
            eventosDoDia.forEach(function (aula) {
                var inicioMin = Math.max(paraMinutos(aula.inicio), minutoInicioGrade);
                var fimMin = Math.min(paraMinutos(aula.fim), minutoFimGrade);
                var bloco = criarEvento(aula, false);
                bloco.className = bloco.className.replace("cal-evento", "cal-evento-bloco");
                bloco.style.top = ((inicioMin - minutoInicioGrade) / 60) * PX_POR_HORA + "px";
                bloco.style.height = Math.max(((fimMin - inicioMin) / 60) * PX_POR_HORA, 18) + "px";
                var horaSpan = document.createElement("span");
                horaSpan.className = "cal-evento-hora";
                horaSpan.textContent = aula.inicio + "–" + aula.fim + " BRT";
                bloco.textContent = "";
                bloco.appendChild(horaSpan);
                bloco.appendChild(document.createTextNode(rotuloDa(aula)));
                if (aula.titulo) {
                    var tituloSpan = document.createElement("span");
                    tituloSpan.className = "cal-evento-hora";
                    tituloSpan.textContent = aula.titulo;
                    bloco.appendChild(tituloSpan);
                }
                coluna.appendChild(bloco);
            });

            grade.appendChild(coluna);
        });
        corpo.appendChild(grade);
    }

    // ---- Ano ----
    function renderizarAno(corpo, dataBase) {
        var grade = document.createElement("div");
        grade.className = "cal-ano-grade";

        for (var mesIndice = 0; mesIndice < 12; mesIndice += 1) {
            var primeiroDoMes = new Date(dataBase.getFullYear(), mesIndice, 1);
            var bloco = document.createElement("div");
            bloco.className = "cal-ano-mes";

            var titulo = document.createElement("h3");
            titulo.textContent = primeiroDoMes.toLocaleDateString("pt-BR", { month: "long" });
            titulo.addEventListener("click", (function (data) {
                return function () { estado.modo = "mes"; estado.data = data; renderizar(); };
            })(primeiroDoMes));
            bloco.appendChild(titulo);

            var cabecalhoDias = document.createElement("div");
            cabecalhoDias.className = "cal-ano-cabecalho-dias";
            ["S", "T", "Q", "Q", "S", "S", "D"].forEach(function (letra) {
                var div = document.createElement("div");
                div.textContent = letra;
                cabecalhoDias.appendChild(div);
            });
            bloco.appendChild(cabecalhoDias);

            var gradeDias = document.createElement("div");
            gradeDias.className = "cal-ano-grade-dias";
            var inicioGrade = inicioDaSemana(primeiroDoMes);
            for (var i = 0; i < 42; i += 1) {
                var dia = somarDias(inicioGrade, i);
                var celula = document.createElement("div");
                celula.className = "cal-ano-dia";
                if (dia.getMonth() !== mesIndice) {
                    celula.classList.add("fora-do-mes");
                } else {
                    if (mesmoDia(dia, hoje)) celula.classList.add("hoje");
                    celula.addEventListener("click", (function (data) {
                        return function () { estado.modo = "dia"; estado.data = data; renderizar(); };
                    })(dia));
                }
                celula.textContent = dia.getDate();
                if ((aulasPorDia[chaveISO(dia)] || []).length && dia.getMonth() === mesIndice) {
                    var ponto = document.createElement("span");
                    ponto.className = "cal-ano-ponto";
                    celula.appendChild(ponto);
                }
                gradeDias.appendChild(celula);
            }
            bloco.appendChild(gradeDias);
            grade.appendChild(bloco);
        }
        corpo.appendChild(grade);
    }

    var FORMATADOR_TITULO = {
        dia: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" }),
        mes: new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }),
        ano: new Intl.DateTimeFormat("pt-BR", { year: "numeric" }),
    };

    function tituloDoPeriodo() {
        if (estado.modo === "semana") {
            var inicio = inicioDaSemana(estado.data);
            var fim = somarDias(inicio, 6);
            var mesmoMes = inicio.getMonth() === fim.getMonth();
            var fmtDia = new Intl.DateTimeFormat("pt-BR", { day: "2-digit" });
            var fmtDiaMes = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
            return (mesmoMes ? fmtDia.format(inicio) : fmtDiaMes.format(inicio)) + " – " +
                fmtDiaMes.format(fim) + " de " + fim.getFullYear();
        }
        return FORMATADOR_TITULO[estado.modo].format(estado.data);
    }

    function renderizar() {
        RAIZ.querySelectorAll(".cal-modo").forEach(function (botao) {
            botao.classList.toggle("ativo", botao.dataset.modo === estado.modo);
        });
        RAIZ.querySelector("#cal-titulo").textContent = tituloDoPeriodo();

        var badgeSemana = RAIZ.querySelector("#cal-semana-atual");
        var numerosSemana = semanasCurricularesDoPeriodo();
        if (numerosSemana.length) {
            badgeSemana.textContent = formatarListaSemanas(numerosSemana);
            badgeSemana.hidden = false;
        } else {
            badgeSemana.hidden = true;
        }

        var corpo = RAIZ.querySelector("#cal-corpo");
        corpo.innerHTML = "";

        if (estado.modo === "mes") {
            renderizarMes(corpo, estado.data);
        } else if (estado.modo === "ano") {
            renderizarAno(corpo, estado.data);
        } else if (estado.modo === "semana") {
            var inicio = inicioDaSemana(estado.data);
            var dias = [];
            for (var i = 0; i < 7; i += 1) dias.push(somarDias(inicio, i));
            renderizarGradeDeHoras(corpo, dias);
        } else {
            renderizarGradeDeHoras(corpo, [estado.data]);
        }
    }

    RAIZ.querySelectorAll(".cal-modo").forEach(function (botao) {
        botao.addEventListener("click", function () {
            estado.modo = botao.dataset.modo;
            renderizar();
        });
    });

    RAIZ.querySelector("#cal-hoje").addEventListener("click", function () {
        estado.data = new Date(hoje);
        renderizar();
    });
    RAIZ.querySelector("#cal-anterior").addEventListener("click", function () {
        estado.data = deslocarPeriodo(-1);
        renderizar();
    });
    RAIZ.querySelector("#cal-proximo").addEventListener("click", function () {
        estado.data = deslocarPeriodo(1);
        renderizar();
    });
    function deslocarPeriodo(sinal) {
        if (estado.modo === "dia") return somarDias(estado.data, sinal);
        if (estado.modo === "semana") return somarDias(estado.data, sinal * 7);
        if (estado.modo === "ano") return somarMeses(estado.data, sinal * 12);
        return somarMeses(estado.data, sinal);
    }

    renderizar();
}
