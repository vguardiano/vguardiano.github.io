/* Olimpo · modelo 6 · telas do aluno. Ordem do início: recado da coordenação, aula de agora, o que fazer, disciplinas. */

const JUST = {analise: ['Em análise', 'atencao'], aceita: ['Aceita: falta abonada', 'ok'], recusada: ['Não aceita', 'alerta']};
const seloJust = f => f.just ? selo(...JUST[f.just.status]) : f.dispensa ? selo('Sem justificativa') : selo('Sem justificativa', 'alerta');
const eid = () => S.sessao.pessoa;
const aFazer = () => S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && situacao(a) === 'aberta' && !resp(a, eid())).sort((a, b) => a.fim.localeCompare(b.fim));
const faltasSemResposta = () => S.faltas.filter(f => f.aluno === eid() && !f.just && !f.dispensa).sort((a, b) => S.aulas[b.aula].data.localeCompare(S.aulas[a.aula].data));
const entrarAulaBtn = a => {
  if (S.presentes.includes(`${eid()}|${a.id}`)) return selo('Presença registrada', 'ok');
  const min = (new Date(`${a.data}T${a.ini}:00`).getTime() - relogio()) / 6e4;
  return min <= 10 && min > -15 ? `<button class="btn" data-ac="entrar-aula" data-id="${a.id}">Entrar na aula</button>` : `<a class="btn sec" href="#/aula/${a.id}">Ver a aula</a>`;
};
const cartaoDisc = (o, velha) => {
  const f = frequencia(eid(), o.id), m = media(eid(), o.id), a = velha ? null : proximaAula(o.id), n = velha ? 0 : aFazer().filter(x => x.of === o.id).length;
  return `<a class="cartao" style="--c:var(--d-${o.cor})" href="#/disciplina/${o.id}"><h3>${o.nome}</h3><span class="fraco">${velha ? trilhaNome(o.trilha) : nomeDe(o.prof)}</span>${n ? `<span>${selo(`${plural(n, 'lista', 'listas')} para fazer`, 'atencao')}</span>` : ''}<span class="pe">${velha ? `<span>Média final: <strong>${nota10(m)}</strong></span><span>Terminou em ${o.final}</span>` : `<span>Próxima aula: <strong>${quando(a.data, a.ini).toLowerCase()}</strong></span><span>Média: <strong>${nota10(m)}</strong> · Frequência: <strong ${f.exata < .75 ? 'class="text-alerta"' : ''}>${f.pct}%</strong></span>`}</span></a>`;
};

tela('aluno', 'inicio', 'Início', () => {
  const recados = mensagensDoAluno().filter(m => m.prioridade && !m.lidos.includes(eid()));
  const prox = minhasOfertas().map(o => proximaAula(o.id)).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini))[0], o = of(prox.of);
  const faz = [
    ...aFazer().map(a => ({nivel: difDias(HOJE, a.fim.slice(0, 10)) <= 2 ? 'alerta' : 'atencao', titulo: a.titulo, txt: `${of(a.of).nome} · até ${quandoDT(a.fim).toLowerCase()} (${faltaTxt(a.fim)})`, link: `#/prova/${a.id}`, acao: Object.keys(S.andamento[a.id]?.[eid()]?.r || {}).length ? 'Continuar' : 'Fazer'})),
    ...faltasSemResposta().slice(0, 1).map(f => { const a = S.aulas[f.aula]; return {nivel: 'atencao', titulo: `Você faltou à aula de ${of(a.of).nome}`, txt: `${quando(a.data, a.ini)}. Teve um motivo? Conte para o professor.`, link: '#/faltas', acao: 'Justificar'}; }),
    ...S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && situacao(a) === 'agendada' && difDias(HOJE, a.ini.slice(0, 10)) <= 14).slice(0, 2).map(a => ({nivel: 'info', titulo: `${a.titulo} está chegando`, txt: `${of(a.of).nome} · ${quandoDT(a.ini).toLowerCase()}`, link: `#/disciplina/${a.of === 'ger' ? 'alg' : a.of}/avaliacoes`, acao: 'Ver'})),
  ];
  return `${cab(`Boa tarde, ${primeiroNome(eid())}`, `${SEMANA_LONGA[diaDe(HOJE)]}, ${+HOJE.slice(8)} de ${MESES[+HOJE.slice(5, 7) - 1]}`)}
  ${recados.map(m => `<section class="recado" id="rec-${m.id}"><div class="de">Recado da coordenação · ${quando(m.data, m.hora).toLowerCase()}</div><h2>${esc(m.titulo)}</h2><p>${esc(m.txt)}</p><button class="btn" data-ac="li-recado" data-id="${m.id}">Li e entendi</button></section>`).join('')}
  <section class="agora" style="--c:var(--d-${o.cor})"><div class="q"><small>Próxima aula: ${quando(prox.data, prox.ini).toLowerCase()}</small><h2>${o.nome}</h2><span>${esc(prox.tema) || 'O professor ainda vai definir o tema'}</span></div>${prox.data === HOJE ? `<div class="text-right"><small class="block">Começa em</small>${contador(`${prox.data}T${prox.ini}`)}</div>` : ''}${entrarAulaBtn(prox)}</section>
  <section class="secao"><header><h2>Para fazer</h2><a href="#/avaliacoes">Ver todas as avaliações</a></header>${listaPend(faz)}</section>
  <section class="secao"><header><h2>Minhas disciplinas</h2><a href="#/disciplinas/anteriores">Ver disciplinas anteriores</a></header><div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">${minhasOfertas().map(x => cartaoDisc(x)).join('')}</div></section>`;
});
ACOES['li-recado'] = d => { const m = S.avisos.find(x => x.id === d.id), el = $('#rec-' + d.id); m.lidos.push(eid()); S.notifs.filter(n => n.para === eid() && n.txt === m.titulo).forEach(n => { n.lida = true; }); el?.classList.add('sai'); setTimeout(() => { refazer(); avisar('Recado marcado como lido. Ele continua em Mensagens.'); }, el ? 240 : 0); };
ACOES['entrar-aula'] = d => { S.presentes.push(`${eid()}|${d.id}`); refazer(); avisar('Presença registrada! No site, a sala do Meet abriria em outra aba.'); };

tela('aluno', 'disciplinas', 'Disciplinas', ([aba = 'atuais']) => {
  const v = ofertasAnteriores(), porTrilha = {}; v.forEach(o => (porTrilha[o.trilha] ||= []).push(o));
  return `${cab('Disciplinas', aba === 'atuais' ? trilhaNome(eu().trilha) : 'Tudo o que você já cursou continua guardado: mural, aulas, provas e respostas.')}${abas('#/disciplinas', [['atuais', 'Cursando agora'], ['anteriores', 'Anteriores']], aba)}
  ${aba === 'atuais' ? `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${minhasOfertas().map(o => cartaoDisc(o)).join('')}</div>` : Object.entries(porTrilha).map(([t, os]) => `<section class="mb-8"><h2>${trilhaNome(t)}</h2><div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${os.map(o => cartaoDisc(o, true)).join('')}</div></section>`).join('') || vazio('Nenhuma disciplina anterior', 'Quando uma disciplina terminar, ela aparece aqui.')}`;
});

/* ---------- Página da disciplina, como no Classroom: mural, aulas, avaliações ---------- */
const postHTML = (a, meu) => `<article class="post ${a.auto ? 'auto' : ''}" id="post-${a.id}"><header>${pessoa(a.por, {foto: true})}<small>${quando(a.data, a.hora)}</small>${a.auto ? selo('aviso automático') : ''}${meu && !a.auto ? `<span class="flex-1"></span><button class="copia" data-ac="editar-aviso" data-id="${a.id}">Editar</button><button class="copia" data-ac="apagar-aviso" data-id="${a.id}">Apagar</button>` : ''}</header><h3>${esc(a.titulo)}</h3><p>${esc(a.txt)}</p>${a.link ? `<div class="acoes"><a class="btn sec peq" href="#/${papel() === 'aluno' ? (aval(a.link).gabarito || resp(aval(a.link), eid()) ? 'resultado' : 'prova') : 'respostas'}/${a.link}">Abrir ${TIPO[aval(a.link).tipo].toLowerCase()}</a></div>` : ''}</article>`;
const muralDa = id => S.avisos.filter(a => a.of === id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
const linhaAvAluno = a => {
  const s = situacao(a), r = resp(a, eid()), n = notaAv(a, eid());
  const [destino, txt] = s === 'aberta' && !r ? [`#/prova/${a.id}`, 'Fazer'] : r ? [`#/resultado/${a.id}`, s === 'liberada' ? 'Ver correção' : 'Ver o que enviei'] : ['', ''];
  const st = s === 'aberta' ? (r ? selo('Entregue', 'ok') : selo(faltaTxt(a.fim), 'atencao')) : s === 'agendada' ? selo(`abre ${quandoDT(a.ini).toLowerCase()}`, 'cor') : !r ? selo('Você não entregou', 'alerta') : s === 'correcao' ? selo('Em correção', 'atencao') : selo('Corrigida', 'ok');
  const dentro = `<span class="q"><strong>${esc(a.titulo)}</strong><small>${of(a.of).nome} · ${a.tipo === 'simulado' ? quandoDT(a.ini) : `até ${dm(a.fim)}`}</small></span>${st}${n != null ? `<strong style="font:600 24px var(--serifa)">${nota10(n)}</strong>` : ''}${txt ? `<span class="faz">${txt}${ico('seta', 16)}</span>` : ''}`;
  return `<li>${destino ? `<a class="linha" href="${destino}">${dentro}</a>` : dentro}</li>`;
};
tela('aluno', 'disciplina', 'Disciplina', ([id, aba = 'mural']) => {
  const o = of(id); if (!o || !podeVerOferta(id)) return semAcesso.html();
  const f = frequencia(eid(), id), as = aulasDa(id), avs = avsDa(id).filter(a => !a.rascunho);
  const T = {
    mural: () => muralDa(id).map(a => postHTML(a)).join('') || vazio('O mural está vazio', 'Os recados do professor aparecem aqui.'),
    aulas: () => { const sem = {}; as.filter(a => o.encerrada || a.semana <= SEMANA_ATUAL + 1).forEach(a => (sem[a.semana] ||= []).push(a)); return Object.entries(sem).sort((a, b) => b[0] - a[0]).map(([s, v]) => `<section class="mb-5"><h3 class="mb-1">Semana ${s}${+s === SEMANA_ATUAL && !o.encerrada ? ' (esta semana)' : ''}</h3><ul class="lista">${v.map(a => { const ft = faltaDe(eid(), a.id); return `<li><a class="linha" href="#/aula/${a.id}"><span class="q"><strong>${esc(a.tema) || 'Tema a definir'}</strong><small>${quando(a.data, a.ini)}${a.materiais.length ? ` · ${plural(a.materiais.length, 'material', 'materiais')}` : ''}</small></span>${a.cancelada ? selo('não houve aula') : ft ? selo(ft.just?.status === 'aceita' ? 'falta abonada' : 'você faltou', ft.just?.status === 'aceita' ? 'ok' : 'alerta') : ''}${ico('seta', 18)}</a></li>`; }).join('')}</ul></section>`).join(''); },
    avaliacoes: () => avs.length ? `<ul class="lista">${avs.slice().reverse().map(linhaAvAluno).join('')}</ul>` : vazio('Nenhuma avaliação ainda'),
  };
  return `<header class="disc-cabeca" style="--c:var(--d-${o.cor})"><a class="volta" href="#/disciplinas${o.encerrada ? '/anteriores' : ''}">${ico('volta', 16)}Disciplinas</a><h1 tabindex="-1">${o.nome}</h1><p>${trilhaNome(o.trilha)} · Professor: ${nomeDe(o.prof)}${o.monitor ? ` · Monitor: ${nomeDe(o.monitor)}` : ''}</p></header>
  ${o.encerrada ? caixa('info', `<strong>Disciplina encerrada em ${o.final}.</strong> Você pode consultar tudo, mas não dá mais para enviar respostas.`) : ''}
  <div class="numeros mb-6"><a href="#/boletim"><strong>${nota10(media(eid(), id))}</strong><span>${o.encerrada ? 'média final' : 'média até agora'}</span></a><a href="${o.encerrada ? `#/disciplina/${id}/aulas` : '#/faltas'}"><strong class="${f.exata < .75 ? 'ruim' : ''}">${f.pct}%</strong><span>de frequência (mínimo 75%)</span></a>${o.encerrada ? `<a href="#/disciplina/${id}/avaliacoes"><strong>${avs.length}</strong><span>provas e listas</span></a>` : `<a href="#/aula/${proximaAula(id).id}"><strong style="font-size:21px;line-height:34px">${quando(proximaAula(id).data, proximaAula(id).ini)}</strong><span>próxima aula</span></a>`}</div>
  ${abas(`#/disciplina/${id}`, [['mural', 'Mural'], ['aulas', 'Aulas e materiais'], ['avaliacoes', 'Provas e listas', o.encerrada ? 0 : aFazer().filter(a => a.of === id).length]], aba)}${(T[aba] || T.mural)()}`;
});
const materiaisHTML = (a, editar) => a.materiais.length ? `<div class="grid gap-2">${a.materiais.map((m, i) => `<div class="flex gap-2"><button class="arquivo" data-ac="abrir-arquivo" data-nome="${esc(m.nome)}"><span class="tipo">${m.tipo}</span><span class="q">${esc(m.nome)}</span><span class="faz">Abrir</span></button>${editar ? `<button class="quad" style="height:auto;width:46px" data-ac="tirar-material" data-id="${a.id}" data-i="${i}" aria-label="Remover ${esc(m.nome)}">${ico('x', 18)}</button>` : ''}</div>`).join('')}</div>` : vazio('Nenhum material nesta aula');
ACOES['abrir-arquivo'] = d => janela({titulo: esc(d.nome), corpo: '<div class="folha"><p>No site, o arquivo de verdade abre aqui.</p></div>', ok: 'Fechar', cancelar: ''});
tela('aluno', 'aula', 'Aula', ([id]) => {
  const a = S.aulas[id]; if (!a || !podeVerOferta(a.of)) return semAcesso.html();
  const o = of(a.of), f = faltaDe(eid(), id);
  return `${cab(esc(a.tema) || 'Tema a definir', `${o.nome} · ${quando(a.data, a.ini)} às ${hr(a.fim)}`, aulaPassou(a) || a.cancelada ? '' : entrarAulaBtn(a), [`#/disciplina/${a.of}/aulas`, o.nome])}
  ${a.cancelada ? caixa('', `<strong>Não houve aula.</strong> ${esc(a.cancelada)}`) : ''}${f ? caixa(f.just?.status === 'aceita' ? 'ok' : 'alerta', `<strong>Você faltou a esta aula.</strong> ${f.just ? JUST[f.just.status][0] + '.' : o.encerrada ? '' : `<button class="btn peq" style="margin-left:10px" data-ac="justificar" data-id="${f.id}">Justificar</button>`}`) : ''}
  <div class="grid gap-7 lg:grid-cols-3"><div class="lg:col-span-2"><h2>Sobre a aula</h2><p>${esc(a.desc) || 'O professor ainda vai escrever a descrição desta aula.'}</p></div><div><h2>Materiais</h2>${materiaisHTML(a)}</div></div>`;
});

/* ---------- Agenda da semana (aluno e equipe) ---------- */
function agendaHTML(desvio, base) {
  const s = SEMANA_ATUAL + desvio, seg = somaDias(INICIO_ANO, (s - 1) * 7), os = minhasOfertas();
  const dias = [0, 1, 2, 3, 4].map(i => somaDias(seg, i)), av = S.avaliacoes.filter(a => !a.rascunho && minhasOfertasIds().includes(a.of) && a.tipo === 'simulado');
  return `<div class="flex items-center gap-3 mb-4 flex-wrap"><a class="btn sec peq" ${s > 1 ? `href="#/${base}/${desvio - 1}"` : 'aria-disabled="true" style="opacity:.4"'}>${ico('volta', 16)}Anterior</a><strong>Semana ${s}: ${dm(seg)} a ${dm(dias[4])}</strong><a class="btn sec peq" ${s < 16 ? `href="#/${base}/${desvio + 1}"` : 'aria-disabled="true" style="opacity:.4"'}>Próxima${ico('seta', 16)}</a>${desvio ? `<a href="#/${base}">Voltar para hoje</a>` : ''}${seletorTrilha()}</div>
  <div style="overflow-x:auto"><div class="semana">${dias.map(d => `<div class="dia ${d === HOJE ? 'hoje' : ''}"><h3>${SEMANA_LONGA[diaDe(d)]}, ${dm(d)}</h3>${os.flatMap(o => aulasDa(o.id)).filter(a => a.data === d).sort((a, b) => a.ini.localeCompare(b.ini)).map(a => `<a class="aula ${a.cancelada ? 'canc' : aulaPassou(a) ? 'passada' : a.tema ? '' : 'sem'}" style="--c:var(--d-${of(a.of).cor})" href="#/aula/${a.id}"><b>${hr(a.ini)} · ${of(a.of).nome}</b><span>${a.cancelada ? esc(a.cancelada) : esc(a.tema) || 'Tema a definir'}</span>${papel() === 'admin' && !S.ui.trilha ? `<small>${S.trilhas[of(a.of).trilha].nome}</small>` : ''}</a>`).join('')}${av.filter(a => a.ini.slice(0, 10) === d).map(a => `<a class="aula" style="--c:var(--selo-vermelho);font-weight:600" href="#/${papel() === 'aluno' ? (resp(a, eid()) ? `resultado/${a.id}` : 'avaliacoes') : `respostas/${a.id}`}"><b>${hr(a.ini.slice(11))} · Simulado</b><span>${esc(a.titulo)}</span></a>`).join('')}</div>`).join('')}</div></div>`;
}
tela('aluno', 'agenda', 'Agenda', ([d = 0]) => `${cab('Agenda', 'Clique em uma aula para ver o tema e os materiais.')}${agendaHTML(+d || 0, 'agenda')}`);

/* ---------- Avaliações ---------- */
tela('aluno', 'avaliacoes', 'Avaliações', ([aba = 'fazer']) => {
  const v = S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && !a.rascunho).sort((a, b) => b.ini.localeCompare(a.ini));
  const g = {fazer: aFazer(), chegando: v.filter(a => situacao(a) === 'agendada').reverse(), correcao: v.filter(a => resp(a, eid()) && ['aberta', 'correcao'].includes(situacao(a))), corrigidas: v.filter(a => situacao(a) === 'liberada')};
  return `${cab('Avaliações', 'Suas listas e simulados.')}${abas('#/avaliacoes', [['fazer', 'Para fazer', g.fazer.length], ['chegando', 'Chegando'], ['correcao', 'Em correção'], ['corrigidas', 'Corrigidas']], aba)}${g[aba]?.length ? `<ul class="lista">${g[aba].map(linhaAvAluno).join('')}</ul>` : `<div class="tudo-certo">${ico('ok', 22)}<div><strong>Nada aqui</strong><span>${aba === 'fazer' ? 'Você está em dia com as listas e simulados.' : 'Nenhuma avaliação nesta situação.'}</span></div></div>`}`;
});

/* ---------- Fazer a prova: questão por questão, página inteira ou PDF ---------- */
const andamento = (id, quem = eid()) => ((S.andamento[id] ||= {})[quem] ||= {r: {}, i: 0});
function questaoFazer(av, it, n, and) {
  const q = S.questoes[it.q], v = and.r[it.q] || {};
  return `<section class="questao" id="q-${it.q}"><header><strong>Questão ${n} de ${av.itens.length}</strong><span>${String(it.valor).replace('.', ',')} pontos</span></header><p class="formula">${esc(q.txt)}</p>${q.tipo === 'objetiva' ? `<div class="alts" role="radiogroup" aria-label="Alternativas da questão ${n}">${q.alts.map((a, i) => `<label class="opcao"><input type="radio" name="${it.q}" value="${i}" data-muda="resp-alt" data-av="${av.id}" data-q="${it.q}" ${v.alt === i ? 'checked' : ''}><span>${'ABCDE'[i]}) <span class="formula">${esc(a)}</span></span></label>`).join('')}</div>` : `<label class="block mt-3">Sua resposta<textarea class="mt-1" data-muda="resp-txt" data-av="${av.id}" data-q="${it.q}" placeholder="Escreva aqui ou envie uma foto da folha.">${esc(v.txt)}</textarea></label><div class="mt-3">${arquivoBotao('foto-' + it.q, 'Enviar foto ou PDF da folha')}</div>`}</section>`;
}
const respondidas = (av, and) => av.itens.filter(i => { const r = and.r[i.q]; return r && (r.alt != null || r.txt?.trim()); }).length;
function provaHTML(av, previa) {
  const and = andamento(av.id, previa ? 'previa' : eid()), o = of(av.of), n = respondidas(av, and), tot = av.itens.length;
  const fim = av.modo === 'pdf' ? '' : `<button class="btn" data-ac="${previa ? 'fim-previa' : 'entregar'}" data-id="${av.id}">Terminar e entregar</button>`;
  const topo = `<div class="fixo"><div class="flex items-center gap-4 flex-wrap"><div class="flex-1"><strong>${esc(av.titulo)}</strong><small class="block">${o.nome} · ${av.tipo === 'simulado' ? `termina às ${hr(av.fim.slice(11))}` : `entregue até ${quandoDT(av.fim).toLowerCase()}`}</small></div>${tot ? `<span id="prog-n">${n} de ${tot} respondidas</span>` : ''}${fim}</div>${tot ? `<div class="mt-2" id="prog-b">${barra(Math.round(n / tot * 100))}</div>` : ''}</div>`;
  if (av.modo === 'pdf') return `${topo}<div class="grid gap-7 lg:grid-cols-2"><div><h2>1. Baixe a prova</h2><button class="arquivo" data-ac="abrir-arquivo" data-nome="${esc(av.pdf || 'prova.pdf')}"><span class="tipo">PDF</span><span class="q">${esc(av.pdf || 'prova.pdf')}</span><span class="faz">Abrir</span></button></div><form data-envia="${previa ? 'fim-previa' : 'entregar-pdf'}" data-id="${av.id}"><h2>2. Envie a sua resolução</h2><p>Resolva no papel, tire fotos e junte em um arquivo só. Dá para trocar o arquivo até o fim do prazo.</p><div class="mb-4">${arquivoBotao('arquivo', 'Escolher PDF ou foto')}</div><button class="btn">Entregar</button></form></div>`;
  if (av.modo === 'pagina') return `${topo}${av.itens.map((it, i) => questaoFazer(av, it, i + 1, and)).join('')}<div class="text-right">${fim}</div>`;
  const i = Math.min(and.i, tot - 1);
  return `${topo}<nav class="saltos mb-4" aria-label="Ir para a questão">${av.itens.map((it, k) => `<button data-ac="ir-questao" data-id="${av.id}" data-i="${k}" data-quem="${previa ? 'previa' : ''}" class="${respondidas({itens: [it]}, and) ? 'feita' : ''}" ${k === i ? 'aria-current="true"' : ''} aria-label="Questão ${k + 1}">${k + 1}</button>`).join('')}</nav>${questaoFazer(av, av.itens[i], i + 1, and)}<div class="flex justify-between gap-3"><button class="btn sec" data-ac="ir-questao" data-id="${av.id}" data-i="${i - 1}" data-quem="${previa ? 'previa' : ''}" ${i ? '' : 'disabled'}>${ico('volta', 16)}Anterior</button>${i < tot - 1 ? `<button class="btn" data-ac="ir-questao" data-id="${av.id}" data-i="${i + 1}" data-quem="${previa ? 'previa' : ''}">Próxima${ico('seta', 16)}</button>` : fim}</div>`;
}
tela('aluno', 'prova', 'Fazer a prova', ([id]) => {
  const av = aval(id); if (!av || !minhasOfertasIds().includes(av.of)) return semAcesso.html();
  if (resp(av, eid()) || situacao(av) !== 'aberta') return `${cab(esc(av.titulo), of(av.of).nome, '', ['#/avaliacoes', 'Avaliações'])}${vazio(resp(av, eid()) ? 'Você já entregou' : situacao(av) === 'agendada' ? `Abre ${quandoDT(av.ini).toLowerCase()}` : 'O prazo terminou')}${resp(av, eid()) ? `<p class="mt-4"><a class="btn" href="#/resultado/${id}">Ver o que enviei</a></p>` : ''}`;
  return `<a class="volta" href="#/avaliacoes">${ico('volta', 16)}Sair (as respostas ficam salvas)</a><h1 class="oculto" tabindex="-1">${esc(av.titulo)}</h1>${provaHTML(av)}`;
});
function guardarResposta(d, v) {
  const previa = rotaAtual().nome === 'previa', and = andamento(d.av, previa ? 'previa' : eid()), av = aval(d.av);
  and.r[d.q] = {...and.r[d.q], ...v}; salvar();
  const n = respondidas(av, and); $('#prog-n').textContent = `${n} de ${av.itens.length} respondidas`; $('#prog-b').innerHTML = barra(Math.round(n / av.itens.length * 100));
  avisar('Resposta salva.', {tempo: 1800});
}
MUDA['resp-alt'] = (v, d) => guardarResposta(d, {alt: +v});
MUDA['resp-txt'] = (v, d) => guardarResposta(d, {txt: v});
ACOES['ir-questao'] = d => { andamento(d.id, d.quem || eid()).i = +d.i; refazer(); $('.questao')?.animate([{opacity: 0, transform: `translateX(${18}px)`}, {opacity: 1, transform: 'none'}], {duration: 180, easing: 'ease-out'}); };
ACOES.entregar = async d => {
  const av = aval(d.id), and = andamento(d.id), branco = av.itens.map((it, i) => respondidas({itens: [it]}, and) ? 0 : i + 1).filter(Boolean);
  const ok = await confirmar(branco.length ? `Entregar com ${plural(branco.length, 'questão em branco', 'questões em branco')}?` : 'Entregar agora?', `${branco.length ? `<strong>Falta responder: ${branco.join(', ')}.</strong><br>` : 'Você respondeu tudo. '}Depois de entregar, não dá para mudar as respostas.`, 'Entregar', {cancelar: 'Voltar para a prova', perigo: branco.length > 0});
  if (!ok) return;
  const itensR = {};
  for (const {q, valor} of av.itens) { const Q = S.questoes[q], r = and.r[q] || {}; itensR[q] = Q.tipo === 'objetiva' ? {alt: r.alt ?? null, nota: r.alt === Q.certa ? +valor : 0} : {txt: r.txt || '', nota: r.txt?.trim() ? null : 0, coment: ''}; }
  concluirEntrega(av, {itens: itensR});
};
ENVIA['entregar-pdf'] = async (d, f) => { if (!d.arquivo) return avisar('Escolha o arquivo da sua resolução antes de entregar.', {tom: 'erro-t'}); if (await confirmar('Entregar este arquivo?', `<strong>${esc(d.arquivo)}</strong><br>Você pode trocar o arquivo até o fim do prazo.`, 'Entregar')) concluirEntrega(aval(f.dataset.id), {arquivo: d.arquivo, nota: null, coment: '', itens: {}}); };
function concluirEntrega(av, dados) { (S.respostas[av.id] ||= {})[eid()] = {em: HOJE, hora: AGORA, corrPor: null, ...dados}; delete S.andamento[av.id]?.[eid()]; salvar(); ir(`#/resultado/${av.id}`); avisar('Entregue! Você recebe uma notificação quando a nota sair.'); }

/* ---------- Prova corrigida ---------- */
function respostaHTML(av, aluno, {mostra = true} = {}) {
  const r = resp(av, aluno), quem = r.corrPor && nomeDe(r.corrPor);
  if (av.modo === 'pdf') return `<div class="grid gap-6 lg:grid-cols-2"><div class="folha" aria-label="Prova enviada em PDF"><strong>${esc(r.arquivo)}</strong><br>1) 6 · 8 = 10 · h, logo h = 4,8 ${mostra && r.nota != null ? '<mark>✓ 40</mark>' : ''}<br>2) (6 − 2) · 180° = 720° ${mostra && r.nota != null ? '<mark>✓ 30</mark>' : ''}<br>3) Os triângulos são semelhantes, então os lados são proporcionais… ${mostra && r.nota != null ? '<mark>faltou a altura</mark>' : ''}</div><div>${mostra && r.nota != null ? `<h2>Comentário da correção</h2><div class="coment">${bolinha(r.corrPor)}<div><strong>${quem}</strong><p>${esc(r.coment)}</p></div></div>` : caixa('info', 'O arquivo foi recebido. A correção e a nota aparecem aqui quando forem liberadas.')}</div></div>`;
  return av.itens.filter(i => r.itens[i.q]).map((it, n) => {
    const q = S.questoes[it.q], x = r.itens[it.q], cl = !mostra ? '' : x.nota >= it.valor ? 'certa' : x.nota > 0 ? 'meia' : 'errada';
    return `<section class="questao ${cl}"><header><strong>Questão ${n + 1}</strong><span>${mostra ? `<strong class="text-tinta">${x.nota ?? '…'}</strong> de ${it.valor} pontos` : `${it.valor} pontos`}</span></header><p class="formula">${esc(q.txt)}</p>
    ${q.tipo === 'objetiva' ? `<div class="alts">${q.alts.map((a, i) => `<div class="alt-ver ${mostra && i === q.certa ? 'boa' : mostra && i === x.alt ? 'ruim' : ''}"><span>${'ABCDE'[i]})</span><span class="formula">${esc(a)}</span>${i === x.alt ? `<em>${papel() === 'aluno' ? 'sua resposta' : 'marcou esta'}${mostra ? (i === q.certa ? ' · certa' : ' · errada') : ''}</em>` : mostra && i === q.certa ? '<em>resposta certa</em>' : ''}</div>`).join('')}</div>` : `<div class="escrita">${esc(x.txt) || '<em>Em branco</em>'}</div>`}
    ${mostra && x.coment ? `<div class="coment">${bolinha(r.corrPor)}<div><strong>${quem} comentou</strong><p>${esc(x.coment)}</p></div></div>` : ''}${mostra ? `<details class="mt-3"><summary style="cursor:pointer;color:var(--cor);font-weight:600;min-height:32px">Ver a resolução</summary><p class="mt-2">${esc(q.exp)}</p></details>` : ''}</section>`;
  }).join('');
}
tela('aluno', 'resultado', 'Prova corrigida', ([id]) => {
  const av = aval(id), r = av && resp(av, eid()); if (!av) return semAcesso.html();
  const volta = ['#/boletim', 'Boletim'], o = of(av.of);
  if (!r) return `${cab(esc(av.titulo), o.nome, '', volta)}${vazio('Você não entregou esta avaliação', `O prazo terminou ${quandoDT(av.fim).toLowerCase()}. Se teve um motivo, fale com o professor.`)}`;
  const n = notaAv(av, eid()), m = mediaTurma(av);
  return `${cab(esc(av.titulo), `${o.nome} · ${TIPO[av.tipo]} · enviada ${quando(r.em, r.hora).toLowerCase()}`, '', volta)}
  ${n == null ? caixa('info', `<strong>Entregue e em correção.</strong> Suas respostas estão guardadas abaixo. A nota aparece aqui quando o professor liberar.`) : `<div class="numeros mb-6"><div><strong>${nota10(n)}</strong><span>sua nota</span></div><div><strong>${nota10(m)}</strong><span>média da turma</span></div><div><strong style="font-size:21px;line-height:34px">${nomeDe(r.corrPor || o.prof)}</strong><span>corrigiu</span></div></div>`}${respostaHTML(av, eid(), {mostra: n != null})}`;
});

/* ---------- Boletim: prova a prova, por disciplina ---------- */
const provaBol = (av, aluno) => {
  const s = situacao(av), r = resp(av, aluno), n = notaAv(av, aluno), m = n != null ? mediaTurma(av) : null, abre = r || s === 'liberada';
  const d = `<small>${TIPO[av.tipo]} · ${dm(av.ini)} · peso ${PESO[av.tipo]}</small><strong>${esc(av.titulo.split(' · ')[0])}</strong>${n != null ? `<span class="v">${nota10(n)}</span><span class="regua" title="Média da turma: ${nota10(m)}"><i style="width:${n * 10}%"></i><b style="left:${m * 10}%"></b></span><small>${r ? `turma: ${nota10(m)}` : 'não entregou'}</small>` : `<span class="v">${{aberta: r ? 'Entregue' : 'Aberta', agendada: 'Ainda não abriu', correcao: r ? 'Em correção' : 'Não entregou'}[s]}</span>`}`;
  return abre ? `<a class="prova ${n == null ? 'sem' : ''}" href="#/resultado/${av.id}">${d}<span class="abre">${n != null ? 'Ver correção' : 'Ver o que enviei'}</span></a>` : s === 'aberta' ? `<a class="prova sem" href="#/prova/${av.id}">${d}<span class="abre">Fazer agora</span></a>` : `<div class="prova sem">${d}</div>`;
};
tela('aluno', 'boletim', 'Boletim', ([aba = 'atual']) => {
  const os = aba === 'atual' ? minhasOfertas() : ofertasAnteriores(), todas = [...os, ...(aba === 'atual' && eu().trilha === 'p3r' ? [GERAL] : [])];
  const ms = os.map(o => media(eid(), o.id)).filter(x => x != null), g = ms.length ? soma(ms, x => x) / ms.length : null;
  const melhor = os.filter(o => media(eid(), o.id) != null).sort((a, b) => media(eid(), b.id) - media(eid(), a.id));
  return `${cab('Boletim', 'Clique em uma prova para ver as suas respostas e a correção.', '<button class="btn sec" data-ac="imprimir">Imprimir ou salvar em PDF</button>')}${abas('#/boletim', [['atual', trilhaNome(eu().trilha)], ['anteriores', 'Anteriores']], aba)}
  ${os.length ? `<div class="numeros mb-6"><div><strong>${nota10(g)}</strong><span>média geral</span></div>${aba === 'atual' ? `<a href="#/faltas"><strong>${freqGeral(eid())}%</strong><span>de frequência</span></a>` : ''}${melhor.length > 1 ? `<a href="#/disciplina/${melhor[0].id}"><strong style="font-size:21px;line-height:34px">${melhor[0].nome}</strong><span>sua maior média</span></a><a href="#/disciplina/${melhor.at(-1).id}"><strong style="font-size:21px;line-height:34px">${melhor.at(-1).nome}</strong><span>onde vale estudar mais</span></a>` : ''}</div>
  ${todas.map(o => { const f = o.geral ? null : frequencia(eid(), o.id), vs = avsDa(o.id).filter(a => !a.rascunho); return `<section class="bol" style="--c:var(--d-${o.cor})"><header><div class="q"><h2 style="margin:0">${o.geral ? o.nome : `<a class="nome" style="color:inherit" href="#/disciplina/${o.id}"><span>${o.nome}</span></a>`}</h2><small>${o.geral ? 'Juntam todas as disciplinas e não entram na média de cada uma' : `${nomeDe(o.prof)}${aba === 'atual' ? '' : ` · ${trilhaNome(o.trilha)}`}`}</small></div>${f ? `<div class="dado"><strong ${f.exata < .75 ? 'class="text-alerta"' : ''}>${f.pct}%</strong><span>frequência</span></div>` : ''}<div class="dado"><div class="grande">${nota10(media(eid(), o.id))}</div><span>média</span></div></header><div class="provas">${vs.map(a => provaBol(a, eid())).join('')}</div></section>`; }).join('')}<p class="fraco">Na barrinha de cada prova, o traço escuro marca a média da turma. Média da disciplina: lista vale peso 1 e simulado vale peso 2.</p>` : vazio('Nada por aqui ainda')}`;
});
ACOES.imprimir = () => print();

/* ---------- Faltas e justificativas ---------- */
tela('aluno', 'faltas', 'Faltas', () => {
  const v = S.faltas.filter(f => f.aluno === eid()).sort((a, b) => S.aulas[b.aula].data.localeCompare(S.aulas[a.aula].data));
  return `${cab('Faltas', 'Veja as aulas que você perdeu e justifique quando tiver um motivo. Falta com justificativa aceita não conta.')}
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">${minhasOfertas().map(o => { const f = frequencia(eid(), o.id); return `<a class="cartao" style="--c:var(--d-${o.cor})" href="#/disciplina/${o.id}/aulas"><h3>${o.nome}</h3><strong style="font:600 28px/1 var(--serifa)" ${f.exata < .75 ? 'class="text-alerta"' : ''}>${f.pct}%</strong>${barra(f.pct, f.exata < .75)}<small>${f.exata < .75 ? 'Abaixo do mínimo de 75%' : `${plural(f.perdeu, 'falta', 'faltas')} em ${f.total} aulas`}</small></a>`; }).join('')}</div>
  <h2>Aulas que você perdeu</h2>${v.map(f => { const a = S.aulas[f.aula], o = of(a.of), j = f.just; return `<article class="bloco mb-3" id="${f.id}" style="border-left:6px solid var(--d-${o.cor})"><div class="flex flex-wrap items-center gap-4"><div class="flex-1" style="flex-basis:260px"><strong style="font-size:17px">${o.nome}</strong> ${seloJust(f)}<div>${SEMANA_LONGA[diaDe(a.data)]}, ${dma(a.data)}, das ${hr(a.ini)} às ${hr(a.fim)}</div><small>Aula: <a href="#/aula/${a.id}">${esc(a.tema)}</a></small></div>${!j ? `<div class="acoes"><button class="btn" data-ac="justificar" data-id="${f.id}">Justificar</button>${f.dispensa ? '' : `<button class="btn sec" data-ac="nao-justificar" data-id="${f.id}">Não vou justificar</button>`}</div>` : j.status === 'analise' ? `<button class="btn sec" data-ac="cancelar-just" data-id="${f.id}">Cancelar o pedido</button>` : ''}</div>
  ${j ? `<div class="mt-3 pt-3" style="border-top:1px solid var(--linha)"><p><strong>Seu motivo (${esc(j.tipo.toLowerCase())}):</strong> ${esc(j.motivo)}${j.anexo ? ` <span class="fraco">Anexo: ${esc(j.anexo)}</span>` : ''}</p>${j.status === 'analise' ? `<p class="fraco" style="margin:0">Enviado ${quando(j.em).toLowerCase()}. O professor ou a coordenação vai responder.</p>` : `<div class="coment">${bolinha(j.respPor)}<div><strong>${nomeDe(j.respPor)} respondeu em ${dm(j.respEm)}</strong><p>${esc(j.resp) || (j.status === 'aceita' ? 'Justificativa aceita.' : 'Justificativa não aceita.')}</p></div></div>`}</div>` : ''}</article>`; }).join('') || `<div class="tudo-certo">${ico('ok', 22)}<div><strong>Nenhuma falta</strong><span>Você participou de todas as aulas até agora.</span></div></div>`}`;
});
ACOES.justificar = async d => {
  const f = S.faltas.find(x => x.id === d.id), a = S.aulas[f.aula];
  const r = await janela({titulo: 'Justificar a falta', ok: 'Enviar', corpo: `<p><strong>${of(a.of).nome}</strong>, ${quando(a.data, a.ini).toLowerCase()}</p>${campo('O que aconteceu?', `<select name="tipo">${opcoes(['Saúde', 'Compromisso escolar', 'Internet ou equipamento', 'Motivo familiar', 'Outro'].map(x => [x, x]), 'Saúde')}</select>`)}${campo('Explique em poucas palavras', '<textarea name="motivo"></textarea>')}${campo('Comprovante, se tiver', arquivoBotao('anexo'))}`, valida: x => x.motivo.trim().length < 5 ? 'Explique o motivo em pelo menos uma frase.' : ''});
  if (!r) return;
  f.just = {status: 'analise', tipo: r.tipo, motivo: r.motivo.trim(), anexo: r.anexo || '', em: HOJE}; f.dispensa = false;
  const o = of(a.of), c = S.trilhas[o.trilha].coord; notificar(o.prof, 'Novo pedido de justificativa', `${eu().nome} · ${o.nome}`, '#/justificativas', 'prof'); if (c) notificar(c, 'Novo pedido de justificativa', `${eu().nome} · ${o.nome}`, '#/justificativas', 'coord');
  refazer(); $('#' + CSS.escape(f.id))?.classList.add('pulsar'); avisar('Justificativa enviada. Agora ela está em análise.');
};
ACOES['nao-justificar'] = d => { const f = S.faltas.find(x => x.id === d.id); f.dispensa = true; refazer(); avisar('Certo, a falta fica sem justificativa.', {desfazer: () => { f.dispensa = false; refazer(); }}); };
ACOES['cancelar-just'] = async d => { if (!await confirmar('Cancelar o pedido?', 'A falta volta a ficar sem justificativa. Você pode enviar outra depois.', 'Cancelar o pedido', {perigo: true, cancelar: 'Manter'})) return; S.faltas.find(x => x.id === d.id).just = null; refazer(); avisar('Pedido cancelado.'); };

/* ---------- Mensagens da coordenação ---------- */
tela('aluno', 'mensagens', 'Mensagens', () => `${cab('Mensagens da coordenação', 'Os recados de cada disciplina ficam no mural dela.')}${mensagensDoAluno().map(m => { const l = m.lidos.includes(eid()); return `<article class="${l ? 'post' : 'recado'}" id="rec-${m.id}"><header class="flex gap-3 items-center mb-2">${bolinha(m.por)}<span><strong>${nomeDe(m.por)}</strong> <small>${quando(m.data, m.hora)}</small></span>${m.prioridade ? selo('importante', 'alerta') : ''}</header><h3>${esc(m.titulo)}</h3><p>${esc(m.txt)}</p>${l ? '' : `<button class="btn" data-ac="li-recado" data-id="${m.id}">Li e entendi</button>`}</article>`; }).join('') || vazio('Nenhuma mensagem')}`);
