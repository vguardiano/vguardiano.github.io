/* Olimpo · protótipo 7 · área Ensino: o dia a dia do professor e do monitor.
   Início (prof e monitor), página da disciplina da equipe (Mural, Aulas, Provas e listas, Alunos, Materiais,
   Plano de aulas), página da aula, chamada, agenda, frequência, justificativas, dúvidas, plantões, minhas
   atividades (monitor) e o desempenho de um aluno. Tudo com as peças de js/nucleo.js (CONVENCOES.md). */

/* ---------- Dados que só esta área usa ---------- */
const enCodigoMeet = id => { const l = 'abcdefghijkmnopqrstuvwxyz', p = n => Array.from({length: n}, (_, i) => l[Math.floor(sorte(`${id}meet${n}${i}`) * l.length)]).join(''); return `${p(3)}-${p(4)}-${p(3)}`; };
EXTRAS.push(s => {
  /* Link do Meet de cada disciplina. Teoria dos Números (PETI 3 Regular) fica sem, para a pendência aparecer. */
  for (const o of Object.values(s.ofertas)) if (!o.encerrada && !SEM_LINK.has(o.id)) o.link = `https://meet.google.com/${enCodigoMeet(o.id)}`;
  s.enChamadas = {};      // aula de hoje -> {por, em, hora}: a chamada já foi feita (as passadas já vêm feitas)
  s.enPlano = {};         // oferta -> {semana: tema}: o plano de aulas das 36 semanas, quando alguém muda
  s.enAtividades = [      // o que o monitor fez fora da aula e da correção (conta nas horas de monitoria)
    {id: 'at1', por: 'julia', em: '2027-05-10', horas: 2, txt: 'Resumo das aulas 11 e 12 para quem faltou'},
    {id: 'at2', por: 'caio', em: '2027-05-07', horas: 1.5, txt: 'Revisei as resoluções da Lista 2 de Geometria'},
    {id: 'at3', por: 'caio', em: '2027-04-23', horas: 2, txt: 'Montei a lista extra de congruências'},
  ];
  const a3 = s.avisos.find(a => a.id === 'a3'); if (a3) a3.fixado = true;
});
const enE = (k, v) => (S[k] ??= v);

/* ---------- Contas e peças pequenas da área ---------- */
const enOfertas = () => minhasOfertas().filter(o => papel() !== 'coord' || !S.ui.trilha || o.trilha === S.ui.trilha);
const enSeletorTrilha = () => {
  if (papel() === 'admin') return seletorTrilha();
  const ts = papel() === 'coord' ? minhasTrilhas() : [];
  return ts.length < 2 ? '' : `<div class="campo"><label for="sel-trilha">Trilha</label><select id="sel-trilha" data-muda="trilha"><option value="">Todas as minhas trilhas</option>${ts.map(t => `<option value="${t}" ${S.ui.trilha === t ? 'selected' : ''}>${esc(S.trilhas[t].nome)}</option>`).join('')}</select></div>`;
};
const enVariasTrilhas = os => unico(os.map(o => o.trilha)).length > 1;
const enHorarios = o => o.slots.map(([d, i]) => `${SEM[d]} ${hr(i)}`).join(' e ') || 'sem horário fixo';
const enPodeEditar = o => !o.encerrada && (ehGestao() || (papel() === 'prof' && o.prof === euId()));
const enPodeMaterial = o => !o.encerrada && (enPodeEditar(o) || (papel() === 'monitor' && o.monitor === euId()));
const enMin = h => +h.slice(0, 2) * 60 + +h.slice(3, 5);
const enHoras = (i, f) => (enMin(f) - enMin(i)) / 60;
const enHorasTxt = h => `${num(h, h % 1 ? 1 : 0)} h`;
const enSemTema = (os, dias = 7) => os.flatMap(o => aulasDa(o.id)).filter(a => !a.tema && !a.cancelada && !aulaPassou(a) && difDias(HOJE, a.data) <= dias);
const enChamadaAberta = a => !a.cancelada && a.data <= HOJE;
const enChamadaFeita = a => a.data < HOJE || !!enE('enChamadas', {})[a.id];
const enDuvidasAbertas = ids => (S.duvidas || []).filter(d => d.status === 'aberta' && ids.includes(d.of)).sort((a, b) => (a.em + a.hora).localeCompare(b.em + b.hora));
const enNome = id => `<span class="nome-pessoa">${retrato(id)}<span>${esc(nomeDe(id))}</span></span>`;
const enLinkAluno = id => ehGestao() ? `#/pessoa/${id}` : `#/aluno/${id}`;
const enDestinoAv = a => `#/${['rascunho', 'agendada'].includes(situacao(a)) ? 'montar' : 'respostas'}/${a.id}`;
const enSeloJust = f => !f.just ? selo('Sem justificativa') : f.just.status === 'analise' ? selo('Em análise', 'atencao') : f.just.status === 'aceita' ? selo('Aceita', 'ok') : selo('Recusada', 'erro');
const enTema = a => a.tema ? esc(a.tema) : '<span class="texto-suave">Tema a definir</span>';
const enQuandoAula = a => `${SEM[diaDe(a.data)]}, ${dm(a.data)} · ${hr(a.ini)}`;
function enSeloAula(a) {
  if (a.cancelada) return selo('Cancelada', 'erro');
  if (aulaAgora(a)) return selo('Agora', 'destaque');
  if (!a.tema) return selo('Sem tema', 'atencao');
  if (a.data === HOJE && !aulaPassou(a)) return selo('Hoje', 'destaque');
  return '';
}
const enProxima = os => os.flatMap(o => aulasDa(o.id)).filter(a => !a.cancelada && !aulaPassou(a)).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini))[0];
const enBotaoMeet = (l, txt = 'Entrar no Meet') => {
  const exemplo = l === 'https://meet.google.com/abc-defg-hij' || Object.keys(S.ofertas).some(id => l === `https://meet.google.com/${enCodigoMeet(id)}`);
  return exemplo
    ? btn(txt, {ac: 'en-meet-exemplo', icone: 'video'})
    : `<a class="btn btn-secundario" href="${esc(l)}" target="_blank" rel="noopener">${ico('video', 18)}${txt}</a>`;
};
ACOES['en-meet-exemplo'] = () => janela({titulo: 'Sala de aula demonstrativa', corpo: '<p>No Olimpo, este botão abre a sala do Google Meet da disciplina ou do plantão. Nesta demonstração, você pode voltar à aula para conferir os materiais e a chamada.</p>', ok: 'Voltar', cancelar: ''});
const enVideoId = url => (String(url || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/) || [])[1] || '';
const enTipoMat = {PDF: 'Arquivo', LINK: 'Link', 'VÍDEO': 'Vídeo'};
const enRecesso = () => { const r = S.config?.recesso; return r ? new Set(Array.from({length: semanaDe(r[1]) - semanaDe(r[0]) + 1}, (_, i) => semanaDe(r[0]) + i)) : new Set(); };
function enPlanoTema(o, s) {
  const salvo = S.enPlano?.[o.id]?.[s];
  if (salvo != null) return salvo;
  const t = TEMAS[o.nome], total = o.semanas || 16;
  return t && s <= total && t[(s - 1) % t.length] !== 'Feriado' ? t[(s - 1) % t.length] : '';
}
/* Frequência se a justificativa for aceita: a falta sai da conta. */
function enFreqSeAceitar(f) {
  const fr = frequencia(f.aluno, S.aulas[f.aula].of), t = fr.total - 1;
  return t > 0 ? Math.round((t - (fr.perdeu - 1)) / t * 100) : 100;
}

/* ---------- Bloco de destaque da próxima aula (um por tela) ---------- */
function enDestaqueAula(a) {
  const o = of(a.of), agora = aulaAgora(a), l = o.link;
  return `<section class="bloco-destaque pilha" aria-label="Próxima aula">
    <p class="rotulo">${agora ? `Acontecendo agora · até ${hr(a.fim)}` : `Próxima aula · começa em ${contador(`${a.data}T${a.ini}`)}`}</p>
    <h2 class="subtitulo">${esc(o.nome)} · ${a.tema ? esc(a.tema) : 'Tema a definir'}</h2>
    <p class="texto">${quando(a.data, a.ini)} às ${hr(a.fim)} · ${esc(S.trilhas[o.trilha].nome)}</p>
    ${!a.tema && enPodeEditar(o) ? '<p class="menor">Ainda falta o tema. Os alunos veem "Tema a definir" até você preencher.</p>' : ''}
    ${!l ? '<p class="menor">Esta disciplina ainda não tem link do Meet.</p>' : ''}
    <div class="acoes">${btn('Abrir a aula', {href: `#/aula/${a.id}`, tipo: 'destaque', icone: 'seta'})}${l ? enBotaoMeet(l) : ''}</div></section>`;
}

/* ---------- Agenda: semana e mês, cada aula clicável ---------- */
function enItemAula(a, os, cls = 'semana-aula') {
  const o = of(a.of), tr = enVariasTrilhas(os) ? ` · ${esc(S.trilhas[o.trilha].nome)}` : '';
  if (cls === 'mes-item') return `<a class="mes-item ${corDe(a.of)}${a.cancelada ? ' cancelada' : ''}" href="#/aula/${a.id}" title="${esc(`${hr(a.ini)} ${o.nome}: ${a.cancelada ? 'cancelada' : a.tema || 'sem tema'}`)}">${hr(a.ini)} ${esc(o.nome)}${a.cancelada ? ' (cancelada)' : a.tema ? '' : ' (sem tema)'}</a>`;
  return `<a class="semana-aula ${corDe(a.of)}${a.cancelada ? ' cancelada' : ''}" href="#/aula/${a.id}"><strong>${hr(a.ini)} · ${esc(o.nome)}</strong>${tr}<br>${a.cancelada ? `Cancelada: ${esc(a.cancelada)}` : a.tema ? esc(a.tema) : selo('Sem tema', 'atencao')}</a>`;
}
const enPlantoesDe = os => ehEnsino() ? (S.plantoes || []).filter(p => os.some(o => o.id === p.of)) : [];
function enSemanaHTML(os, seg) {
  const dias = [0, 1, 2, 3, 4].map(i => somaDias(seg, i)), aulas = os.flatMap(o => aulasDa(o.id)), pls = enPlantoesDe(os);
  return `<div class="semana">${dias.map(d => {
    const as = aulas.filter(a => a.data === d).sort((a, b) => a.ini.localeCompare(b.ini)), ps = pls.filter(p => p.data === d), fer = (S.feriados || []).find(f => f.data === d);
    return `<div class="semana-dia${d === HOJE ? ' hoje' : ''}"><header><span>${SEM[diaDe(d)]}, ${dm(d)}</span>${d === HOJE ? '<span>hoje</span>' : ''}</header>${fer ? `<p class="menor texto-suave">Feriado: ${esc(fer.nome)}</p>` : ''}${as.map(a => enItemAula(a, os)).join('')}${ps.map(p => `<a class="semana-aula ${corDe(p.of)}" href="#/plantao/${p.id}"><strong>${hr(p.ini)} · Plantão</strong><br>${esc(of(p.of).nome)}: ${esc(p.tema)}</a>`).join('')}${!as.length && !ps.length && !fer ? '<p class="menor texto-suave">Sem aula</p>' : ''}</div>`;
  }).join('')}</div>`;
}
function enMesHTML(os, ini) {
  const mes = ini.slice(0, 7), fim = somaDias(isoDe(new Date(+ini.slice(0, 4), +ini.slice(5, 7), 0)), 0), aulas = os.flatMap(o => aulasDa(o.id)), pls = enPlantoesDe(os);
  const dias = []; for (let d = segundaDa(ini); d <= fim || diaDe(d) !== 1; d = somaDias(d, 1)) dias.push(d);
  return `<div class="mes">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<div class="mes-cab">${x}</div>`).join('')}${dias.map(d => {
    const as = aulas.filter(a => a.data === d).sort((a, b) => a.ini.localeCompare(b.ini)), fer = (S.feriados || []).find(f => f.data === d);
    return `<div class="mes-dia${d.slice(0, 7) !== mes ? ' fora' : ''}${d === HOJE ? ' hoje' : ''}"><span class="n">${+d.slice(8)}</span>${d === HOJE ? '<span class="so-leitor"> (hoje)</span>' : ''}${fer ? `<span class="mes-item">${esc(fer.nome)}</span>` : ''}${as.map(a => enItemAula(a, os, 'mes-item')).join('')}${pls.filter(p => p.data === d).map(p => `<a class="mes-item ${corDe(p.of)}" href="#/plantao/${p.id}">${hr(p.ini)} Plantão</a>`).join('')}</div>`;
  }).join('')}</div>`;
}

/* ---------- Início do professor e do monitor ---------- */
tela('prof monitor', 'inicio', 'Início', () => {
  const os = minhasOfertas(), p = pendencias(), nome = esc(primeiroNome(euId()));
  if (!os.length) return `${cab(`Olá, ${nome}`)}${vazio('Você ainda não tem disciplina', 'Quando a administração incluir você em uma disciplina, ela aparece aqui.')}`;
  const prox = enProxima(os), ids = minhasOfertasIds();
  const cartoes = os.map(o => {
    const al = alertas([o]).length, st = enSemTema([o]).length, du = enDuvidasAbertas([o.id]).length, pa = proximaAula(o.id);
    return cartaoLink({ir: `#/disciplina/${o.id}`, titulo: esc(o.nome), cor: corDe(o.id), txt: `${esc(S.trilhas[o.trilha].nome)} · ${enHorarios(o)}${papel() === 'monitor' ? ` · ${esc(nomeDe(o.prof))}` : ''}`,
      corpo: `${barraFreq(freqOferta(o.id), {rotulo: 'Frequência média'})}<p class="menor texto-suave">${plural(alunosDa(o.id).length, 'aluno', 'alunos')} · média ${nota10(mediaOferta(o.id))} · próxima aula ${pa ? quando(pa.data, pa.ini).toLowerCase() : 'não marcada'}</p>${al || st || du || !o.link ? `<div class="linha-p">${al ? selo(`${al} abaixo de ${FREQ_MIN()}%`, 'erro') : ''}${st ? selo(plural(st, 'aula sem tema', 'aulas sem tema'), 'atencao') : ''}${du ? selo(plural(du, 'dúvida', 'dúvidas'), 'destaque') : ''}${!o.link ? selo('Sem link do Meet', 'atencao') : ''}</div>` : ''}`});
  }).join('');
  const marcadas = S.avaliacoes.filter(a => ids.includes(a.of) && ['rascunho', 'agendada', 'aberta'].includes(situacao(a))).sort((a, b) => a.ini.localeCompare(b.ini)).slice(0, 4);
  const meusPl = (S.plantoes || []).filter(x => ids.includes(x.of) && x.data >= HOJE).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  return `${cab(`Olá, ${nome}`, {sub: p.length ? `${plural(p.length, 'coisa espera', 'coisas esperam')} por você. A de cima é a mais urgente.` : 'Nada esperando por você agora.', acoes: papel() === 'prof' ? btn('Criar prova ou lista', {href: '#/nova-prova', icone: 'mais'}) : btn('Criar plantão', {ac: 'en-novo-plantao', icone: 'mais'})})}
  <div class="pilha-g">
    <div class="lado"><div>${secao('O que precisa de você', listaPend(p))}</div><aside>${prox ? enDestaqueAula(prox) : vazio('Nenhuma aula marcada', 'Quando houver aula nas suas disciplinas, a próxima aparece aqui.')}</aside></div>
    ${secao(`Esta semana <span class="contagem">semana ${SEMANA_ATUAL}</span>`, enSemanaHTML(os, segundaDa(HOJE)), {acao: link('Ver a agenda', '#/agenda')})}
    ${secao('Minhas disciplinas', `<div class="grade">${cartoes}</div>`)}
    ${papel() === 'prof' ? secao('Provas e listas marcadas', listaItens(marcadas.map(a => ({titulo: esc(a.titulo || 'Sem título'), txt: `${esc(of(a.of).nome)} · ${situacao(a) === 'aberta' ? `aberta até ${quandoDT(a.fim).toLowerCase()}` : quandoDT(a.ini)}`, ir: enDestinoAv(a), lado: seloSit(a)})), {vazioTxt: 'Nenhuma prova ou lista marcada.'}), {acao: link('Ver todas', '#/avaliacoes')})
      : secao('Próximos plantões', listaItens(meusPl.map(x => ({titulo: `${esc(of(x.of).nome)}: ${esc(x.tema)}`, txt: `${quando(x.data, x.ini)} · ${plural(x.inscritos.length, 'inscrito', 'inscritos')}`, ir: `#/plantao/${x.id}`})), {vazioTxt: 'Nenhum plantão marcado.'}), {acao: link('Ver os plantões', '#/plantoes')})}
  </div>`;
});

/* O que é desta área no início de cada papel. Cada pendência vai só para quem resolve. */
function enPendChamada(os) {
  return os.flatMap(o => aulasDa(o.id)).filter(a => a.data === HOJE && aulaPassou(a) && !a.cancelada && !enChamadaFeita(a))
    .map(a => ({nivel: 'atencao', titulo: `Falta a chamada da aula de hoje, ${hr(a.ini)}`, txt: `${of(a.of).nome}. Sem a chamada, a frequência não conta esta aula.`, link: `#/chamada/${a.id}`, acao: 'Fazer a chamada'}));
}
function enPendDuvidas(os) {
  const v = enDuvidasAbertas(os.map(o => o.id)); if (!v.length) return [];
  const velha = difDias(v[0].em, HOJE) >= 1;
  return [{nivel: velha ? 'atencao' : 'neutro', titulo: `${plural(v.length, 'dúvida de aluno espera', 'dúvidas de alunos esperam')} resposta`, txt: velha ? `A mais antiga é de ${quando(v[0].em, v[0].hora).toLowerCase()}.` : 'Chegaram hoje.', nomes: v.slice(0, 4).map(d => [`${primeiroNome(d.aluno)}: ${d.titulo}`, `#/duvida/${d.id}`]), link: v.length === 1 ? `#/duvida/${v[0].id}` : '#/duvidas', acao: 'Responder'}];
}
function enPendAlerta(os, link) {
  const al = alertas(os); if (!al.length) return [];
  const n = unico(al.map(x => x.aluno)).length;
  return [{nivel: 'erro', titulo: `${plural(n, 'aluno está', 'alunos estão')} abaixo de ${FREQ_MIN()}% de frequência`, nomes: al.slice(0, 4).map(x => [`${nomeDe(x.aluno)} (${x.pct}% em ${of(x.of).nome})`, `#/aluno/${x.aluno}`]), txt: 'Vale uma mensagem ao aluno ou um aviso à coordenação.', link: link(al), acao: 'Ver quem são'}];
}
PENDENCIAS.prof.push(() => {
  const os = minhasOfertas(), v = [];
  for (const a of enSemTema(os)) { const d = difDias(HOJE, a.data); v.push({nivel: d <= 1 ? 'erro' : 'atencao', titulo: `A aula de ${quando(a.data).toLowerCase()} está sem tema`, txt: `${of(a.of).nome} · ${hr(a.ini)}. Os alunos veem "Tema a definir".`, link: `#/aula/${a.id}`, acao: 'Pôr o tema'}); }
  v.push(...enPendAlerta(os, () => '#/frequencia'));
  const js = justsPendentes(os);
  if (js.length) v.push({nivel: 'atencao', titulo: `${plural(js.length, 'justificativa de falta espera', 'justificativas de falta esperam')} a sua resposta`, txt: `A mais antiga é de ${dm(js[0].just.em)}. Aceitar tira a falta da conta.`, nomes: js.slice(0, 4).map(f => [`${nomeDe(f.aluno)} (${of(S.aulas[f.aula].of).nome})`, '#/justificativas']), link: '#/justificativas', acao: 'Responder'});
  v.push(...enPendDuvidas(os), ...enPendChamada(os));
  for (const o of os.filter(o => !o.link)) { const pa = proximaAula(o.id); v.push({nivel: 'atencao', titulo: `${o.nome} está sem link do Meet`, txt: `Sem o link, os alunos não entram pelo site.${pa ? ` A próxima aula é ${quando(pa.data, pa.ini).toLowerCase()}.` : ''}`, link: `#/disciplina/${o.id}/aulas`, acao: 'Pôr o link'}); }
  return v;
});
PENDENCIAS.monitor.push(() => {
  const os = minhasOfertas(), v = [...enPendDuvidas(os), ...enPendAlerta(os, al => `#/disciplina/${al[0].of}/alunos`), ...enPendChamada(os)];
  for (const p of (S.plantoes || []).filter(x => x.por === euId())) {
    if (p.data < HOJE && !p.presentes) v.push({nivel: 'atencao', titulo: `Marque quem foi ao plantão de ${dm(p.data)}`, txt: `${of(p.of).nome}: ${p.tema}. Conta nas suas horas de monitoria.`, link: `#/plantao/${p.id}`, acao: 'Marcar presença'});
    else if (p.data >= HOJE && difDias(HOJE, p.data) <= 1) v.push({nivel: 'neutro', titulo: `Plantão ${quando(p.data, p.ini).toLowerCase()}`, txt: `${of(p.of).nome}: ${p.tema}. ${plural(p.inscritos.length, 'inscrito', 'inscritos')}.`, link: `#/plantao/${p.id}`, acao: 'Ver o plantão'});
  }
  return v;
});

/* ---------- Página da disciplina (equipe) ---------- */
const enMural = ofId => S.avisos.filter(a => a.of === ofId).sort((a, b) => (b.fixado ? 1 : 0) - (a.fixado ? 1 : 0) || (b.data + b.hora).localeCompare(a.data + a.hora));
function enRecadoHTML(a, o) {
  const pode = !o.encerrada && (ehGestao() || a.por === euId() || o.prof === euId()), av = a.link && aval(a.link);
  return `<article class="cartao aviso-mural${a.fixado ? ' aviso-mural-geral' : ''}" id="rec-${a.id}"><div class="aviso-mural-topo"><div class="aviso-mural-cabeca"><p class="aviso-mural-titulo">${esc(a.titulo)}${a.fixado ? selo('Fixado', 'destaque') : ''}${a.auto ? selo('Automático') : ''}</p><p class="menor texto-suave">${esc(nomeDe(a.por))} · ${quando(a.data, a.hora).toLowerCase()}</p></div>
    ${pode ? `<div class="aviso-mural-acoes">${btn(a.fixado ? 'Desafixar' : 'Fixar no alto', {ac: 'en-fixar', dados: {id: a.id}, peq: true})}${a.auto ? '' : btn('Editar', {ac: 'en-editar-recado', dados: {id: a.id}, peq: true})}${btn('Apagar', {ac: 'en-apagar-recado', dados: {id: a.id}, peq: true, tipo: 'perigo'})}</div>` : ''}</div>
    <p class="texto aviso-mural-texto">${esc(a.txt)}</p>${av ? `<p class="menor">${link(`Abrir ${esc(av.titulo)}`, enDestinoAv(av))}</p>` : ''}</article>`;
}
const enAbas = {
  mural: o => {
    const v = enMural(o.id);
    return `${!o.encerrada ? `<details class="cartao escrever-para-turma"${v.length ? '' : ' open'}><summary>Escrever para a turma</summary><form class="pilha" data-envia="en-recado" data-of="${o.id}" novalidate>${campo('Título', entrada('titulo', '', 'text', 'maxlength="200"'))}${campo('Recado', area('txt', '', 4), {ajuda: 'Os alunos recebem um aviso no sininho.'})}${marcar('fixado', 'Fixar no alto do mural')}<div class="acoes"><button class="btn">Publicar no mural</button></div></form></details>` : ''}
    <div class="pilha">${v.map(a => enRecadoHTML(a, o)).join('') || vazio('O mural está vazio', 'Escreva o primeiro recado para a turma.')}</div>`;
  },
  aulas: o => {
    const as = aulasDa(o.id), futuras = as.filter(a => !aulaPassou(a)), dadas = as.filter(aulaPassou).reverse(), al = alunosDa(o.id).length, pode = enPodeEditar(o);
    const hoje = futuras.find(a => a.data === HOJE && !a.cancelada);
    const linha = (a, comPres) => ({ir: `#/aula/${a.id}`, c: [enQuandoAula(a), `${a.cancelada ? `${esc(a.tema === 'Feriado' ? a.cancelada : 'Cancelada')}` : enTema(a)} ${enSeloAula(a)}`, ...(comPres ? [a.cancelada ? '—' : `${al - alunosDa(o.id).filter(p => faltaDe(p.id, a.id)).length} de ${al}`] : []), String(a.materiais.length)]});
    const semanas = unico(futuras.map(a => a.semana ?? semanaDe(a.data)));
    return `<div class="cartao linha-entre"><div><p class="titulo-3">Link da sala (Meet)</p><p class="menor texto-suave">${o.link ? esc(o.link) : 'Ainda não tem link. Sem ele, os alunos não entram pelo site.'}</p></div><div class="acoes">${o.link ? enBotaoMeet(o.link, 'Abrir') : ''}${pode ? btn(o.link ? 'Trocar o link' : 'Pôr o link', {ac: 'en-link-meet', dados: {of: o.id}, tipo: o.link ? 'sec' : 'principal'}) + btn('Criar aula extra', {ac: 'en-aula-extra', dados: {of: o.id}, icone: 'mais'}) : ''}</div></div>
    ${hoje ? enDestaqueAula(hoje) : ''}
    ${semanas.map(s => { const v = futuras.filter(a => (a.semana ?? semanaDe(a.data)) === s), seg = segundaDa(v[0].data); return secao(`Semana ${s} <span class="menor texto-suave">${dm(seg)} a ${dm(somaDias(seg, 4))}</span>`, tabela(['Quando', 'Tema', ['Materiais']], v.map(a => linha(a, false)))); }).join('') || vazio('Nenhuma aula pela frente')}
    ${secao(`Aulas dadas <span class="contagem">${dadas.length}</span>`, tabela(['Quando', 'Tema', 'Presença', ['Materiais']], dadas.map(a => linha(a, true)), {vazioTxt: 'Nenhuma aula dada ainda.'}))}`;
  },
  provas: o => {
    const v = avsDa(o.id).slice().reverse(), al = alunosDa(o.id).length, pc = soma(v.filter(a => situacao(a) === 'correcao'), a => porCorrigir(a).length);
    return `<div class="linha-entre">${numeros([{valor: v.filter(a => situacao(a) === 'aberta').length, rotulo: 'Abertas'}, {valor: v.filter(a => situacao(a) === 'correcao').length, rotulo: 'Em correção'}, {valor: pc, rotulo: 'Respostas para corrigir', href: '#/correcao'}, {valor: nota10(mediaOferta(o.id)), rotulo: 'Média da turma'}])}${enPodeEditar(o) && papel() !== 'admin' ? btn('Criar prova ou lista', {href: '#/nova-prova', icone: 'mais'}) : ''}</div>
    ${tabela(['Prova ou lista', 'Tipo', 'Quando', 'Situação', ['Entregas']], v.map(a => { const n = Object.keys(S.respostas[a.id] || {}).length, s = situacao(a); return {ir: enDestinoAv(a), c: [esc(a.titulo || 'Sem título'), TIPO[a.tipo], s === 'aberta' ? `até ${quandoDT(a.fim).toLowerCase()}` : quandoDT(a.ini), `${seloSit(a)}${s === 'correcao' && porCorrigir(a).length ? ` <span class="menor texto-suave">${porCorrigir(a).length} para corrigir</span>` : ''}`, ['rascunho', 'agendada'].includes(s) ? '—' : `${n} de ${al}`]}; }), {vazioTxt: 'Nenhuma prova ou lista nesta disciplina ainda.'})}`;
  },
  alunos: o => {
    const al = alunosDa(o.id).map(p => ({p, f: frequencia(p.id, o.id), alerta: emAlerta(p.id, o.id)})).sort((a, b) => (b.alerta - a.alerta) || a.p.nome.localeCompare(b.p.nome));
    return `${numeros([{valor: al.length, rotulo: 'Alunos'}, {valor: `${freqOferta(o.id)}%`, rotulo: 'Frequência média'}, {valor: al.filter(x => x.alerta).length, rotulo: `Abaixo de ${FREQ_MIN()}%`}, {valor: nota10(mediaOferta(o.id)), rotulo: 'Média da turma'}])}
    <div class="filtros">${buscador('Buscar aluno')}</div>
    ${tabela(['Aluno', 'Frequência', ['Faltas'], ['Média'], 'Situação'], al.map(({p, f, alerta}) => ({ir: enLinkAluno(p.id), busca: p.nome, c: [enNome(p.id), barraFreq(f.pct), `${f.perdeu} de ${f.total}`, nota10(media(p.id, o.id)), `<span class="linha-p">${alerta ? selo(`Abaixo de ${FREQ_MIN()}%`, 'erro') : selo('Em dia', 'ok')}${p.sabatista ? selo('Sabatista') : ''}${p.especial ? selo('Condição especial', 'aviso') : ''}</span>`]})), {vazioTxt: o.encerrada ? 'A turma desta disciplina já foi encerrada.' : 'Nenhum aluno nesta trilha ainda.'})}${semResultado('Nenhum aluno com esse nome.')}`;
  },
  materiais: o => {
    const v = aulasDa(o.id).flatMap(a => a.materiais.map((m, i) => ({a, m, i}))).reverse();
    return `<div class="linha-entre"><p class="texto texto-suave">${plural(v.length, 'material', 'materiais')} nas aulas de ${esc(o.nome)}. Clique para abrir a aula.</p>${enPodeMaterial(o) ? btn('Adicionar material', {ac: 'en-material', dados: {of: o.id}, icone: 'mais'}) : ''}</div>
    <div class="filtros">${buscador('Buscar material')}</div>
    ${tabela(['Material', 'Tipo', 'Aula'], v.map(({a, m}) => ({ir: `#/aula/${a.id}`, busca: `${m.nome} ${a.tema}`, c: [esc(m.nome), enTipoMat[m.tipo] || esc(m.tipo), `${enQuandoAula(a)} · ${enTema(a)}`]})), {vazioTxt: 'Nenhum material ainda.'})}${semResultado('Nenhum material com esse nome.')}`;
  },
  plano: o => {
    const pode = enPodeEditar(o), as = aulasDa(o.id), rec = enRecesso();
    const linhas = Array.from({length: 36}, (_, i) => i + 1).map(s => {
      const seg = somaDias(INICIO_ANO, (s - 1) * 7), t = enPlanoTema(o, s), da = as.filter(a => (a.semana ?? semanaDe(a.data)) === s);
      return {id: `semana-${s}`, c: [`<strong class="numero">${s}</strong>${s === SEMANA_ATUAL ? ` ${selo('esta semana', 'destaque')}` : ''}`, `${dm(seg)} a ${dm(somaDias(seg, 4))}`,
        rec.has(s) ? '<span class="texto-suave">Recesso</span>' : pode ? `<input type="text" name="s${s}" value="${esc(t)}" aria-label="Tema da semana ${s}" placeholder="A definir" maxlength="120">` : t ? esc(t) : '<span class="texto-suave">A definir</span>',
        da.length ? da.map(a => link(`${SEM[diaDe(a.data)]} ${dm(a.data)}${a.cancelada ? ' (cancelada)' : a.tema ? '' : ' (sem tema)'}`, `#/aula/${a.id}`)).join(', ') : '<span class="texto-suave">—</span>']};
    });
    const semTema = as.filter(a => !a.tema && !a.cancelada && !aulaPassou(a)).length;
    return `<p class="texto texto-suave">O que cada uma das 36 semanas vai ver. ${pode ? 'Escreva o tema e salve. As aulas sem tema podem receber o tema do plano de uma vez.' : 'Só o professor da disciplina e a coordenação mudam o plano.'}</p>
    ${pode ? `<form data-envia="en-plano" data-of="${o.id}" class="pilha" novalidate>${tabela(['Semana', 'Dias', 'Tema planejado', 'Aulas'], linhas)}<div class="acoes"><button class="btn">Salvar o plano</button>${semTema ? btn(`Pôr o plano nas ${plural(semTema, 'aula', 'aulas')} sem tema`, {ac: 'en-plano-aplicar', dados: {of: o.id}}) : ''}</div></form>` : tabela(['Semana', 'Dias', 'Tema planejado', 'Aulas'], linhas)}`;
  },
};
tela(ENSINO, 'disciplina', 'Disciplina', ([id, aba = '']) => {
  const o = of(id); if (!o || o.geral || !podeVerOferta(id)) return semAcesso.html();
  const as = aulasDa(id), av = avsDa(id), chave = enAbas[aba] && aba !== 'mural' ? aba : '';
  const caminho = papel() === 'admin' ? [['#/trilha/' + o.trilha, S.trilhas[o.trilha].nome], [null, o.nome]] : [['#/inicio', 'Início'], [null, o.nome]];
  const equipe = `<span class="equipe-da-disciplina"><span>Professor: ${pessoa(o.prof)}</span><span aria-hidden="true">·</span><span>Monitor: ${o.monitor ? pessoa(o.monitor) : 'a definir'}</span><span aria-hidden="true">·</span><span>${enHorarios(o)}</span></span>`;
  return `${cab(esc(o.nome), {rotulo: esc(S.trilhas[o.trilha].nome) + (o.encerrada ? ' · encerrada' : ''), sub: equipe, caminho})}
  ${abas(`#/disciplina/${id}`, [['', 'Mural', enMural(id).length || ''], ['aulas', 'Aulas', enSemTema([o]).length || ''], ['provas', 'Provas e listas', av.filter(a => situacao(a) === 'correcao').length || ''], ['alunos', 'Alunos', alertas([o]).length || ''], ['materiais', 'Materiais'], ['plano', 'Plano de aulas']], chave)}
  <div class="pilha-g">${(enAbas[chave || 'mural'])(o, as)}</div>`;
});
ENVIA['en-recado'] = (d, f) => {
  if (!d.titulo?.trim() || !d.txt?.trim()) return avisar('Escreva o título e o recado.', {tom: 'erro'});
  const o = of(f.dataset.of), a = {id: novoId('a'), of: o.id, titulo: d.titulo.trim(), txt: d.txt.trim(), por: euId(), data: HOJE, hora: AGORA, fixado: !!d.fixado};
  S.avisos.unshift(a);
  alunosDa(o.id).forEach(p => notificar(p.id, `${o.nome}: recado novo`, a.titulo, `#/disciplina/${o.id}`, 'aluno'));
  registrar('Mural', `Publicou "${a.titulo}" no mural de ${ofNome(o.id)}`);
  refazer(); avisar('Publicado no mural. A turma recebeu um aviso.');
};
ACOES['en-fixar'] = d => { const a = S.avisos.find(x => x.id === d.id); if (!a) return; a.fixado = !a.fixado; refazer(); avisar(a.fixado ? 'Recado fixado no alto do mural.' : 'Recado desafixado.'); };
ACOES['en-editar-recado'] = async d => {
  const a = S.avisos.find(x => x.id === d.id); if (!a) return;
  const r = await janela({titulo: 'Editar recado', corpo: campo('Título', entrada('titulo', a.titulo, 'text', 'maxlength="200"')) + campo('Recado', area('txt', a.txt, 5)), valida: x => x.titulo.trim() && x.txt.trim() ? '' : 'Preencha o título e o recado.'});
  if (!r) return; a.titulo = r.titulo.trim(); a.txt = r.txt.trim(); refazer(); avisar('Recado atualizado.');
};
ACOES['en-apagar-recado'] = async d => {
  const i = S.avisos.findIndex(x => x.id === d.id), a = S.avisos[i]; if (!a) return;
  if (!await confirmar('Apagar este recado?', `"${esc(a.titulo)}" some do mural de todos os alunos.`, 'Apagar', {perigo: true})) return;
  S.avisos.splice(i, 1); registrar('Mural', `Apagou o recado "${a.titulo}"`); refazer();
  avisar('Recado apagado.', {desfazer: () => { S.avisos.splice(i, 0, a); refazer(); }});
};
ACOES['en-link-meet'] = async d => {
  const o = of(d.of);
  const r = await janela({titulo: `Link do Meet de ${esc(o.nome)}`, corpo: campo('Endereço da sala', entrada('link', o.link || '', 'url', 'placeholder="https://meet.google.com/abc-defg-hij"'), {ajuda: 'Vale para todas as aulas desta disciplina. Os alunos entram pelo botão "Entrar no Meet".'}), valida: x => /^https:\/\/\S+\.\S+/.test(x.link.trim()) ? '' : 'O endereço precisa começar com https://'});
  if (!r) return; o.link = r.link.trim(); registrar('Aulas', `Mudou o link do Meet de ${ofNome(o.id)}`); refazer(); avisar('Link salvo para todas as aulas.');
};
const enChoque = (trilha, data, ini, fim, menos) => Object.values(S.aulas).find(a => a.id !== menos && !a.cancelada && S.ofertas[a.of]?.trilha === trilha && a.data === data && a.ini < fim && a.fim > ini);
const enValidaHorario = (trilha, menos) => x => {
  if (!x.data || !x.ini || !x.fim) return 'Preencha o dia e os horários.';
  if (x.data < HOJE) return 'Escolha um dia a partir de hoje.';
  if (x.fim <= x.ini) return 'O fim precisa ser depois do início.';
  const c = enChoque(trilha, x.data, x.ini, x.fim, menos);
  return c ? `A turma já tem ${of(c.of).nome} neste dia, das ${hr(c.ini)} às ${hr(c.fim)}. Escolha outro horário.` : '';
};
const enCamposHorario = (data, ini, fim) => `<div class="campos campos-horario">${campo('Dia', entrada('data', data, 'date'))}${campo('Início', entrada('ini', ini, 'time'))}${campo('Fim', entrada('fim', fim, 'time'))}</div>`;
ACOES['en-aula-extra'] = async d => {
  const o = of(d.of);
  const r = await janela({titulo: `Aula extra de ${esc(o.nome)}`, ok: 'Criar aula', corpo: campo('Tema', entrada('tema', '', 'text', 'placeholder="Ex.: Revisão para o simulado"')) + enCamposHorario(somaDias(HOJE, 3), '18:00', '19:30'), valida: x => x.tema.trim() ? enValidaHorario(o.trilha)(x) : 'Escreva o tema da aula.'});
  if (!r) return;
  const id = `${o.id}-x${Date.now().toString(36)}`;
  S.aulas[id] = {id, of: o.id, semana: semanaDe(r.data), data: r.data, ini: r.ini, fim: r.fim, tema: r.tema.trim(), desc: '', cancelada: '', materiais: [], extra: true};
  alunosDa(o.id).forEach(p => notificar(p.id, `Aula extra de ${o.nome}`, `${quando(r.data, r.ini)}: ${r.tema.trim()}`, `#/aula/${id}`, 'aluno'));
  registrar('Aulas', `Criou uma aula extra de ${ofNome(o.id)} em ${dm(r.data)}`);
  refazer(); avisar('Aula extra criada. A turma foi avisada.', {link: `#/aula/${id}`});
};
ENVIA['en-plano'] = (d, f) => {
  const o = of(f.dataset.of), p = enE('enPlano', {})[o.id] = {};
  for (const [k, v] of Object.entries(d)) if (/^s\d+$/.test(k)) p[k.slice(1)] = String(v).trim();
  registrar('Aulas', `Salvou o plano de aulas de ${ofNome(o.id)}`); refazer(); avisar('Plano de aulas salvo.');
};
ACOES['en-plano-aplicar'] = async d => {
  const o = of(d.of), v = aulasDa(o.id).filter(a => !a.tema && !a.cancelada && !aulaPassou(a) && enPlanoTema(o, a.semana ?? semanaDe(a.data)));
  if (!v.length) return avisar('O plano ainda não tem tema para as semanas dessas aulas.', {tom: 'erro'});
  if (!await confirmar('Pôr o plano nas aulas sem tema?', `${plural(v.length, 'aula recebe', 'aulas recebem')} o tema planejado para a semana dela: ${v.map(a => `${dm(a.data)} (${esc(enPlanoTema(o, a.semana ?? semanaDe(a.data)))})`).join(', ')}. Dá para mudar cada uma depois.`, 'Pôr o tema')) return;
  v.forEach(a => { a.tema = enPlanoTema(o, a.semana ?? semanaDe(a.data)); });
  refazer(); avisar(`${plural(v.length, 'aula ganhou', 'aulas ganharam')} tema.`);
};

/* ---------- Página da aula (equipe) ---------- */
function enVideoHTML(a) {
  const v = a.materiais.filter(m => m.tipo === 'VÍDEO'), comId = v.find(m => enVideoId(m.url));
  if (comId) return `<div class="video-da-aula"><iframe src="https://www.youtube-nocookie.com/embed/${enVideoId(comId.url)}" title="${esc(comId.nome)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  if (v.length) return `<div class="video-da-aula"><div class="pilha centro" style="position:absolute;inset:0;display:grid;place-content:center;padding:var(--e-4)">${ico('video', 32)}<p class="texto"><strong>${esc(v[0].nome)}</strong></p><p class="menor texto-suave">No site, o vídeo do YouTube toca aqui, sem sair da página.</p></div></div>`;
  return '';
}
function enMateriaisHTML(a, pode) {
  if (!a.materiais.length) return `<p class="texto texto-suave">Nenhum material ainda.${pode ? ' Ponha o arquivo, o link ou o vídeo da aula.' : ''}</p>`;
  return `<div class="cartao"><ul class="lista-itens">${a.materiais.map((m, i) => `<li><div><strong>${esc(m.nome)}</strong><p class="menor texto-suave">${enTipoMat[m.tipo] || esc(m.tipo)}${m.url ? ` · ${esc(m.url)}` : m.arquivo ? ` · ${esc(m.arquivo)}` : ''}</p></div><div class="linha-p">${m.url ? `<a class="btn btn-secundario btn-pequeno" href="${esc(m.url)}" target="_blank" rel="noopener">Abrir</a>` : btn('Abrir', {ac: 'en-ver-material', dados: {id: a.id, i}, peq: true})}${pode ? btn('Remover', {ac: 'en-tirar-material', dados: {id: a.id, i}, peq: true, tipo: 'perigo'}) : ''}</div></li>`).join('')}</ul></div>`;
}
function enPresencaHTML(a) {
  if (a.cancelada) return '';
  const al = alunosDa(a.of), fora = al.filter(p => faltaDe(p.id, a.id)), resp = existeRota('#/justificativas');
  if (a.data > HOJE) return secao('Presença', `<p class="texto texto-suave">A chamada abre no dia da aula, ${quando(a.data).toLowerCase()}.</p>`);
  if (!enChamadaFeita(a)) return secao('Presença', aviso('atencao', `<strong>A chamada ainda não foi feita.</strong> Marque quem faltou durante ou logo depois da aula. Quem não for marcado conta como presente.<div class="acoes" style="margin-top:var(--e-3)">${btn('Fazer a chamada', {href: `#/chamada/${a.id}`, icone: 'presenca'})}</div>`));
  return secao(`Presença: ${al.length - fora.length} de ${al.length}`, fora.length ? tabela(['Faltou', 'Justificativa', ''], fora.map(p => { const f = faltaDe(p.id, a.id); return {ir: enLinkAluno(p.id), c: [enNome(p.id), enSeloJust(f), f.just?.status === 'analise' && resp ? btn('Responder', {ac: 'en-responder-just', dados: {id: f.id}, peq: true}) : '']}; })) : '<p class="texto">Todos participaram.</p>', {acao: link('Corrigir a chamada', `#/chamada/${a.id}`)});
}
tela(ENSINO, 'aula', 'Aula', ([id]) => {
  const a = S.aulas[id]; if (!a || !podeVerOferta(a.of)) return semAcesso.html();
  const o = of(a.of), passou = aulaPassou(a), pode = enPodeEditar(o), podeMat = enPodeMaterial(o), lista = aulasDa(a.of), i = lista.indexOf(a), ant = lista[i - 1], prox = lista[i + 1];
  const sub = (S.substituicoes || []).find(x => x.aula === id && x.status === 'aberta'), subOk = (S.substituicoes || []).find(x => x.aula === id && x.status === 'resolvida');
  const acoes = !pode || passou || a.cancelada ? '' : `${btn('Mudar dia ou horário', {ac: 'en-remarcar', dados: {id}})}${papel() === 'prof' && !sub ? btn('Pedir substituição', {ac: 'en-substituicao', dados: {id}, icone: 'troca'}) : ''}${btn('Cancelar aula', {ac: 'en-cancelar-aula', dados: {id}, tipo: 'perigo'})}`;
  const tema = pode ? `<form class="cartao pilha" data-envia="en-aula" data-id="${id}" novalidate><h2 class="subtitulo">Tema e observações</h2>${campo('Tema', entrada('tema', a.tema === 'Feriado' ? '' : a.tema, 'text', 'maxlength="160" placeholder="Ex.: Casa dos pombos"'), {ajuda: 'É o que os alunos veem na agenda.'})}${campo('Observações para a turma', area('desc', a.desc, 5, 'placeholder="O que vai ser visto, o que levar, o que ler antes"'))}<div class="acoes"><button class="btn">Salvar aula</button></div></form>`
    : `<section class="cartao pilha"><h2 class="subtitulo">Tema e observações</h2>${definicoes([['Tema', enTema(a)], ['Observações', a.desc ? esc(a.desc) : '']])}<p class="menor texto-suave">Quem muda o tema é quem dá a disciplina: ${esc(nomeDe(o.prof))}.</p></section>`;
  return `${cab(a.tema && !a.cancelada ? esc(a.tema) : a.cancelada ? 'Aula cancelada' : 'Aula sem tema', {rotulo: `${esc(o.nome)} · ${esc(S.trilhas[o.trilha].nome)}`, sub: `<span class="numero">${quando(a.data, a.ini)} às ${hr(a.fim)}</span>${a.extra ? ' · aula extra' : ''} · Professor: ${pessoa(o.prof)}${o.monitor ? ` · Monitor: ${pessoa(o.monitor)}` : ''}`, acoes, caminho: [['#/disciplina/' + o.id + '/aulas', `Aulas de ${o.nome}`], [null, dm(a.data)]]})}
  <div class="pilha-g">
  ${a.cancelada ? aviso('erro', `<strong>Aula cancelada.</strong> ${esc(a.cancelada)}${!passou && pode ? ` ${btn('Reativar a aula', {ac: 'en-reativar', dados: {id}, peq: true})}` : ''}`) : !a.tema ? aviso('atencao', `<strong>Falta o tema.</strong> Os alunos veem "Tema a definir" até ${pode ? 'você preencher' : 'o professor preencher'}.`) : ''}
  ${sub ? aviso('atencao', `<strong>Substituição pedida em ${dm(sub.em)}.</strong> Motivo: ${esc(sub.motivo)}. A coordenação ainda não escolheu quem dá a aula.${sub.pedidoPor === euId() ? ` ${btn('Desistir do pedido', {ac: 'en-desistir-sub', dados: {id: sub.id}, peq: true})}` : ''}`) : subOk ? aviso('ok', `Esta aula foi dada por <strong>${esc(nomeDe(subOk.quem))}</strong>, no lugar de ${esc(nomeDe(subOk.pedidoPor))}.`) : ''}
  ${a.data === HOJE && !a.cancelada && !passou ? enDestaqueAula(a) : ''}
  <div class="aula-colunas">${tema}
    <div class="pilha-g">
      <section class="pilha"><h2 class="subtitulo">Sala da aula</h2>${o.link ? `<div class="linha">${enBotaoMeet(o.link)}<span class="menor texto-suave">${esc(o.link)}</span></div>` : `<p class="texto texto-suave">A disciplina ainda não tem link do Meet.${pode ? ` ${link('Pôr o link', `#/disciplina/${o.id}/aulas`)}` : ''}</p>`}</section>
      ${enVideoHTML(a) ? `<section class="pilha"><h2 class="subtitulo">Vídeo da aula</h2>${enVideoHTML(a)}</section>` : ''}
      <section class="pilha"><div class="linha-entre"><h2 class="subtitulo">Materiais <span class="contagem">${a.materiais.length}</span></h2>${podeMat && !a.cancelada ? btn('Adicionar material', {ac: 'en-material', dados: {id}, icone: 'mais'}) : ''}</div>${enMateriaisHTML(a, podeMat)}</section>
    </div>
  </div>
  ${enPresencaHTML(a)}
  <nav class="linha-entre" aria-label="Outras aulas">${ant ? link(`‹ Aula anterior (${dm(ant.data)})`, `#/aula/${ant.id}`) : '<span></span>'}${prox ? link(`Próxima aula (${dm(prox.data)}) ›`, `#/aula/${prox.id}`) : ''}</nav>
  </div>`;
});
ENVIA['en-aula'] = (d, f) => {
  if (!d.tema?.trim()) return avisar('Escreva o tema da aula.', {tom: 'erro'});
  const a = S.aulas[f.dataset.id]; a.tema = d.tema.trim(); a.desc = (d.desc || '').trim();
  registrar('Aulas', `Salvou o tema da aula de ${dm(a.data)} de ${ofNome(a.of)}`);
  refazer(); avisar('Aula salva. Os alunos já veem o tema.');
};
ACOES['en-material'] = async d => {
  const a0 = d.id ? S.aulas[d.id] : null, o = of(a0 ? a0.of : d.of), padrao = a0 || proximaAula(o.id) || aulasDa(o.id).filter(x => !x.cancelada).pop();
  const opAulas = aulasDa(o.id).filter(x => !x.cancelada).map(x => [x.id, `${enQuandoAula(x)} · ${x.tema || 'sem tema'}`]);
  const corpo = `${a0 ? '' : campo('Aula', escolha('aula', opAulas, padrao?.id))}
    <fieldset class="campo" style="border:0;padding:0;margin:0"><legend class="rotulo">Tipo</legend><div class="linha">${[['PDF', 'Arquivo'], ['LINK', 'Link'], ['VÍDEO', 'Vídeo do YouTube']].map(([v, t], i) => `<label class="opcao-linha"><input type="radio" name="tipo" value="${v}" ${i ? '' : 'checked'}> <span>${t}</span></label>`).join('')}</div></fieldset>
    ${campo('Nome que o aluno vê', entrada('nome', '', 'text', 'maxlength="120" placeholder="Ex.: Lista de exercícios da aula"'))}
    <div data-so="PDF">${campo('Arquivo', arquivo('arq', 'Escolher arquivo', '.pdf,.jpg,.jpeg,.png,.docx,.pptx'), {ajuda: 'PDF, imagem, Word ou PowerPoint, até 20 MB.'})}</div>
    <div data-so="LINK VÍDEO" hidden>${campo('Endereço', entrada('url', '', 'url', 'placeholder="https://"'), {ajuda: 'Para vídeo, cole o link do YouTube: ele aparece tocando na página da aula.'})}</div>`;
  const r = await janela({titulo: 'Adicionar material', ok: 'Adicionar', corpo,
    aoAbrir: f => { const muda = () => { const t = f.elements.tipo.value; $$('[data-so]', f).forEach(x => { x.hidden = !x.dataset.so.split(' ').includes(t); }); }; $$('input[name=tipo]', f).forEach(x => x.addEventListener('change', muda)); muda(); },
    valida: x => !x.nome?.trim() ? 'Dê um nome ao material.' : x.tipo === 'PDF' ? (x.arq ? '' : 'Escolha o arquivo.') : !/^https?:\/\/\S+\.\S+/.test(x.url?.trim() || '') ? 'Cole um endereço que comece com https://' : x.tipo === 'VÍDEO' && !enVideoId(x.url) ? 'Esse endereço não é de um vídeo do YouTube. Use o tipo Link.' : ''});
  if (!r) return;
  const a = a0 || S.aulas[r.aula];
  a.materiais.push({tipo: r.tipo, nome: r.nome.trim(), ...(r.tipo === 'PDF' ? {arquivo: r.arq} : {url: r.url.trim()})});
  if (a.data >= HOJE || a0) alunosDa(a.of).forEach(p => notificar(p.id, `Material novo em ${of(a.of).nome}`, `${r.nome.trim()} · aula de ${dm(a.data)}`, `#/aula/${a.id}`, 'aluno'));
  registrar('Aulas', `Pôs o material "${r.nome.trim()}" na aula de ${dm(a.data)} de ${ofNome(a.of)}`);
  refazer(); avisar('Material adicionado. A turma foi avisada.', a0 ? {} : {link: `#/aula/${a.id}`});
};
ACOES['en-ver-material'] = d => { const m = S.aulas[d.id]?.materiais[+d.i]; if (!m) return; janela({titulo: esc(m.nome), ok: 'Fechar', cancelar: '', corpo: `<p>${enTipoMat[m.tipo] || esc(m.tipo)}${m.arquivo ? `: ${esc(m.arquivo)}` : ''}.</p><p class="menor texto-suave">No site, o arquivo abre numa aba nova. Aqui é só uma demonstração, então não há arquivo de verdade.</p>`}); };
ACOES['en-tirar-material'] = async d => {
  const v = S.aulas[d.id].materiais, i = +d.i, m = v[i]; if (!m) return;
  if (!await confirmar('Remover o material?', `Os alunos deixam de ver "${esc(m.nome)}".`, 'Remover', {perigo: true})) return;
  v.splice(i, 1); refazer(); avisar('Material removido.', {desfazer: () => { v.splice(i, 0, m); refazer(); }});
};
ACOES['en-remarcar'] = async d => {
  const a = S.aulas[d.id], o = of(a.of);
  const r = await janela({titulo: 'Mudar dia ou horário', ok: 'Remarcar', corpo: `<p>Hoje ela está marcada para ${quando(a.data, a.ini).toLowerCase()}.</p>${enCamposHorario(a.data, a.ini, a.fim)}`, valida: enValidaHorario(o.trilha, a.id)});
  if (!r) return;
  Object.assign(a, {data: r.data, ini: r.ini, fim: r.fim});
  alunosDa(a.of).forEach(p => notificar(p.id, `Aula de ${o.nome} remarcada`, `Agora é ${quando(r.data, r.ini).toLowerCase()}`, `#/aula/${a.id}`, 'aluno'));
  registrar('Aulas', `Remarcou a aula de ${ofNome(o.id)} para ${dm(r.data)}`); refazer(); avisar('Aula remarcada. A turma foi avisada.');
};
ACOES['en-cancelar-aula'] = async d => {
  const a = S.aulas[d.id], o = of(a.of), n = alunosDa(a.of).length;
  const r = await janela({titulo: 'Cancelar esta aula?', ok: 'Cancelar a aula', cancelar: 'Manter a aula', perigoBotao: true, corpo: `<p>${esc(o.nome)}, ${quando(a.data, a.ini).toLowerCase()}. ${plural(n, 'aluno recebe', 'alunos recebem')} o aviso, e a aula não conta na frequência.</p>${campo('Motivo', area('motivo', '', 3), {ajuda: 'Aparece para os alunos. Se for remarcar, diga quando.'})}`, valida: x => x.motivo.trim() ? '' : 'Escreva o motivo do cancelamento.'});
  if (!r) return;
  a.cancelada = r.motivo.trim();
  [...alunosDa(a.of).map(p => [p.id, 'aluno']), ...(o.monitor && o.monitor !== euId() ? [[o.monitor, 'monitor']] : [])].forEach(([p, pap]) => notificar(p, `Aula de ${o.nome} cancelada`, `${quando(a.data, a.ini)}: ${a.cancelada}`, `#/aula/${a.id}`, pap));
  registrar('Aulas', `Cancelou a aula de ${dm(a.data)} de ${ofNome(o.id)}: ${a.cancelada}`); refazer(); avisar('Aula cancelada. A turma foi avisada.');
};
ACOES['en-reativar'] = async d => {
  if (!await confirmar('Reativar a aula?', 'Ela volta para a agenda dos alunos no mesmo dia e horário, e a turma recebe um aviso.', 'Reativar')) return;
  const a = S.aulas[d.id], o = of(a.of); a.cancelada = '';
  alunosDa(a.of).forEach(p => notificar(p.id, `Aula de ${o.nome} confirmada`, `${quando(a.data, a.ini)}: a aula vai acontecer.`, `#/aula/${a.id}`, 'aluno'));
  refazer(); avisar('Aula reativada. A turma foi avisada.');
};
ACOES['en-substituicao'] = async d => {
  const a = S.aulas[d.id], o = of(a.of), coord = S.trilhas[o.trilha].coord;
  const r = await janela({titulo: 'Pedir substituição', ok: 'Pedir', corpo: `<p>${esc(o.nome)}, ${quando(a.data, a.ini).toLowerCase()} às ${hr(a.fim)}. A coordenação${coord ? ` (${esc(nomeDe(coord))})` : ''} escolhe quem dá a aula e avisa você. Até lá, a aula continua no seu nome.</p>${campo('Motivo', area('motivo', '', 3), {ajuda: 'Só a coordenação vê.'})}${campo('Sugestão de quem pode dar a aula (opcional)', escolha('sugestao', [['', 'Sem sugestão'], ...Object.values(S.pessoas).filter(p => p.papeis.includes('prof') && p.id !== euId()).map(p => [p.id, p.nome])], ''))}`, valida: x => x.motivo.trim() ? '' : 'Escreva o motivo.'});
  if (!r) return;
  enE('substituicoes', []).unshift({id: novoId('s'), aula: a.id, trilha: o.trilha, pedidoPor: euId(), motivo: r.motivo.trim(), sugestao: r.sugestao || null, status: 'aberta', em: HOJE, quem: null});
  if (coord) notificar(coord, 'Pedido de substituição', `${eu().nome} · ${o.nome}, ${quando(a.data, a.ini).toLowerCase()}`, '#/substituicoes', 'coord');
  registrar('Aulas', `Pediu substituição para a aula de ${dm(a.data)} de ${ofNome(o.id)}`);
  refazer(); avisar('Pedido enviado. A coordenação avisa você quando escolher quem dá a aula.');
};
ACOES['en-desistir-sub'] = async d => {
  const i = (S.substituicoes || []).findIndex(x => x.id === d.id); if (i < 0) return;
  if (!await confirmar('Desistir do pedido?', 'Você mesmo dá a aula, e a coordenação recebe o aviso.', 'Desistir do pedido')) return;
  const s = S.substituicoes.splice(i, 1)[0], coord = S.trilhas[s.trilha]?.coord;
  if (coord) notificar(coord, 'Pedido de substituição retirado', `${eu().nome} vai dar a aula de ${dm(S.aulas[s.aula].data)}`, '#/substituicoes', 'coord');
  refazer(); avisar('Pedido retirado.');
};

/* ---------- Chamada ---------- */
tela(ENSINO, 'chamada', 'Chamada', ([id]) => {
  const a = S.aulas[id]; if (!a || !podeVerOferta(a.of)) return semAcesso.html();
  const o = of(a.of), al = alunosDa(a.of), feita = enChamadaFeita(a);
  const c = cab(`Chamada de ${esc(o.nome)}`, {rotulo: esc(S.trilhas[o.trilha].nome), sub: `${quando(a.data, a.ini)} às ${hr(a.fim)} · ${a.tema ? esc(a.tema) : 'sem tema'}`, caminho: [['#/disciplina/' + o.id + '/aulas', `Aulas de ${o.nome}`], ['#/aula/' + id, dm(a.data)], [null, 'Chamada']]});
  if (a.cancelada) return `${c}${aviso('erro', `<strong>Esta aula foi cancelada.</strong> ${esc(a.cancelada)} Aula cancelada não tem chamada e não conta na frequência.`)}<p class="texto">${link('Voltar para a aula', `#/aula/${id}`)}</p>`;
  if (!enChamadaAberta(a)) return `${c}${vazio('A chamada ainda não abriu', `Ela abre no dia da aula, ${quando(a.data).toLowerCase()}. Até lá, dá para pôr o tema e os materiais.`, btn('Voltar para a aula', {href: `#/aula/${id}`}))}`;
  if (o.encerrada) return `${c}${aviso('', 'Esta disciplina já foi encerrada. A chamada não muda mais.')}`;
  const linhas = al.map(p => { const f = faltaDe(p.id, a.id); return {c: [enNome(p.id), `<div class="linha" role="radiogroup" aria-label="Presença de ${esc(p.nome)}"><label class="opcao-linha"><input type="radio" name="p-${p.id}" value="sim" ${f ? '' : 'checked'}> <span>Presente</span></label><label class="opcao-linha"><input type="radio" name="p-${p.id}" value="nao" ${f ? 'checked' : ''}> <span>Faltou</span></label></div>`, f?.just ? enSeloJust(f) : '<span class="texto-suave">—</span>'], busca: p.nome}; });
  return `${c}<form class="pilha-g" data-envia="en-chamada" data-id="${id}" novalidate>
    ${feita ? aviso('ok', `A chamada já foi feita. ${plural(al.filter(p => faltaDe(p.id, a.id)).length, 'falta marcada', 'faltas marcadas')}. Mude o que estiver errado e salve de novo.`) : aviso('', 'Todos começam como presentes. Marque só quem faltou. O aluno que faltar recebe um aviso para justificar, se quiser.')}
    <div class="linha-entre"><div class="filtros">${buscador('Buscar aluno')}</div>${btn('Marcar todos como presentes', {ac: 'en-todos-presentes'})}</div>
    ${tabela(['Aluno', 'Presença', 'Justificativa'], linhas, {vazioTxt: 'Nenhum aluno nesta turma.'})}${semResultado('Nenhum aluno com esse nome.')}
    <div class="acoes"><button class="btn">Salvar a chamada</button>${btn('Cancelar', {href: `#/aula/${id}`})}</div></form>`;
});
ACOES['en-todos-presentes'] = (d, b) => { $$('input[type=radio][value=sim]', b.closest('form')).forEach(x => { x.checked = true; }); avisar('Todos marcados como presentes. Falta salvar.'); };
ENVIA['en-chamada'] = (d, f) => {
  const a = S.aulas[f.dataset.id], o = of(a.of); let novas = 0, tiradas = 0;
  for (const p of alunosDa(a.of)) {
    const v = d['p-' + p.id], fl = faltaDe(p.id, a.id);
    if (v === 'nao' && !fl) { S.faltas.push({id: `f-${p.id}-${a.id}`, aluno: p.id, aula: a.id, just: null}); notificar(p.id, `Você faltou à aula de ${o.nome}`, `${quando(a.data, a.ini)}. Quer justificar?`, '#/faltas', 'aluno'); novas++; }
    if (v === 'sim' && fl) { S.faltas.splice(S.faltas.indexOf(fl), 1); tiradas++; }
  }
  enE('enChamadas', {})[a.id] = {por: euId(), em: HOJE, hora: AGORA};
  registrar('Frequência', `Fez a chamada da aula de ${dm(a.data)} de ${ofNome(o.id)} (${plural(alunosDa(a.of).filter(p => faltaDe(p.id, a.id)).length, 'falta', 'faltas')})`);
  salvar(); ir(`#/aula/${a.id}`);
  avisar(`Chamada salva.${novas ? ` ${plural(novas, 'falta nova', 'faltas novas')}: o aluno recebeu o aviso.` : ''}${tiradas ? ` ${plural(tiradas, 'falta tirada', 'faltas tiradas')}.` : ''}`);
};

/* ---------- Agenda ---------- */
tela(ENSINO, 'agenda', 'Agenda', ([modo = 'semana', n = '0']) => {
  const os = enOfertas(), k = parseInt(n, 10) || 0, mes = modo === 'mes';
  const titulo = papel() === 'coord' ? 'Agenda da trilha' : papel() === 'admin' ? 'Agenda' : 'Agenda de aulas';
  let corpo, periodo;
  if (mes) { const b = new Date(+HOJE.slice(0, 4), +HOJE.slice(5, 7) - 1 + k, 1), ini = isoDe(b); periodo = `${MESES[b.getMonth()][0].toUpperCase()}${MESES[b.getMonth()].slice(1)} de ${b.getFullYear()}`; corpo = enMesHTML(os, ini); }
  else { const seg = somaDias(segundaDa(HOJE), k * 7); periodo = `Semana ${semanaDe(seg)} · ${dm(seg)} a ${dm(somaDias(seg, 4))}`; corpo = enSemanaHTML(os, seg); }
  const base = `#/agenda/${mes ? 'mes' : 'semana'}`;
  const semT = enSemTema(os, 14).length;
  return `${cab(titulo, {sub: `Clique numa aula para abrir.${ehEnsino() ? ' Os plantões também aparecem aqui.' : ''}`})}
  <div class="pilha-g">
    <div class="linha-entre">${abas('#/agenda', [['', 'Semana'], ['mes', 'Mês']], mes ? 'mes' : '')}${enSeletorTrilha()}</div>
    ${semT ? aviso('atencao', `${plural(semT, 'aula', 'aulas')} das próximas duas semanas ${semT === 1 ? 'está' : 'estão'} sem tema. Elas aparecem com o selo "Sem tema".`) : ''}
    <div class="linha-entre"><h2 class="subtitulo">${periodo}${k === 0 ? ` <span class="contagem">${mes ? 'este mês' : 'esta semana'}</span>` : ''}</h2><div class="acoes">${btn(mes ? 'Mês anterior' : 'Semana anterior', {href: `${base}/${k - 1}`, icone: 'volta'})}${k ? btn('Hoje', {href: `${base}/0`}) : ''}${btn(mes ? 'Próximo mês' : 'Próxima semana', {href: `${base}/${k + 1}`})}</div></div>
    ${os.length ? corpo : vazio('Nenhuma disciplina para mostrar', papel() === 'admin' ? 'Escolha outra trilha no filtro.' : 'Quando você tiver disciplina, as aulas aparecem aqui.')}
  </div>`;
});

/* ---------- Frequência ---------- */
function enLinhasFreq(os) {
  return os.flatMap(o => alunosDa(o.id).map(p => ({aluno: p.id, of: o.id, ...frequencia(p.id, o.id), alerta: emAlerta(p.id, o.id)})))
    .sort((a, b) => (b.alerta - a.alerta) || a.pct - b.pct || nomeDe(a.aluno).localeCompare(nomeDe(b.aluno)));
}
tela('prof coord admin', 'frequencia', 'Frequência', ([aba = '', ofId = '']) => {
  const todas = enOfertas(), os = todas.filter(o => !ofId || o.id === ofId), v = enLinhasFreq(os), nAl = unico(v.filter(x => x.alerta).map(x => x.aluno)).length, porDisc = aba === 'disciplinas';
  const js = justsPendentes(todas).length, varias = enVariasTrilhas(todas);
  const nomeOf = o => `${o.nome}${varias ? ` · ${S.trilhas[o.trilha].nome}` : ''}`;
  const filtro = `<div class="filtros-linha campos-linha">${porDisc ? '' : buscador('Buscar aluno')}${porDisc ? '' : `<div class="campo"><label for="en-freq-of">Disciplina</label><select id="en-freq-of" data-muda="en-freq-of">${opcoes([['', 'Todas'], ...todas.map(o => [o.id, nomeOf(o)])], ofId)}</select></div>`}${enSeletorTrilha()}</div>`;
  const corpo = porDisc
    ? `<div class="grade">${todas.map(o => { const al = alertas([o]).length; return cartaoLink({ir: `#/frequencia/alunos/${o.id}`, titulo: esc(nomeOf(o)), cor: corDe(o.id), txt: `${plural(alunosDa(o.id).length, 'aluno', 'alunos')} · ${plural(aulasDa(o.id).filter(a => aulaPassou(a) && !a.cancelada).length, 'aula dada', 'aulas dadas')}`, corpo: `${barraFreq(freqOferta(o.id), {rotulo: 'Frequência média'})}<div class="linha-p">${al ? selo(`${al} abaixo de ${FREQ_MIN()}%`, 'erro') : selo('Ninguém abaixo do mínimo', 'ok')}</div><p class="menor">${link('Abrir a disciplina', `#/disciplina/${o.id}/alunos`)}</p>`}); }).join('') || vazio('Nenhuma disciplina')}</div>`
    : `${tabela(['Aluno', 'Disciplina', 'Frequência', ['Faltas'], 'Situação'], v.map(x => { const p = S.pessoas[x.aluno]; return {ir: enLinkAluno(x.aluno), busca: `${p.nome} ${of(x.of).nome}`, c: [enNome(x.aluno), esc(nomeOf(of(x.of))), barraFreq(x.pct), `${x.perdeu} de ${x.total}${x.abonadas ? ` <span class="menor texto-suave">(${x.abonadas} abonada${x.abonadas > 1 ? 's' : ''})</span>` : ''}`, x.alerta ? selo(`Abaixo de ${FREQ_MIN()}%`, 'erro') : x.total < 3 ? selo('Poucas aulas ainda') : selo('Em dia', 'ok')]}; }), {vazioTxt: 'Nenhum aluno nestas disciplinas.'})}${semResultado('Nenhum aluno com esse nome.')}`;
  return `${cab('Frequência', {sub: `Abaixo de ${FREQ_MIN()}% de presença, com pelo menos 3 aulas dadas, o aluno fica em alerta. Falta com justificativa aceita não conta.`, acoes: btn('Baixar planilha', {ac: 'en-csv-freq', dados: {of: ofId}, icone: 'download'})})}
  <div class="pilha-g">
    ${numeros([{valor: unico(v.map(x => x.aluno)).length, rotulo: 'Alunos'}, {valor: nAl, rotulo: `Abaixo de ${FREQ_MIN()}%`, href: '#/frequencia'}, {valor: `${v.length ? Math.round(soma(v, x => x.pct) / v.length) : 100}%`, rotulo: 'Frequência média'}, {valor: js, rotulo: 'Justificativas esperando', href: '#/justificativas'}])}
    ${abas('#/frequencia', [['', 'Por aluno', nAl || ''], ['disciplinas', 'Por disciplina', todas.length]], porDisc ? 'disciplinas' : '')}
    ${filtro}${corpo}
  </div>`;
});
MUDA['en-freq-of'] = v => ir(v ? `#/frequencia/alunos/${v}` : '#/frequencia');
ACOES['en-csv-freq'] = d => {
  const v = enLinhasFreq(enOfertas().filter(o => !d.of || o.id === d.of));
  const linhas = [['Aluno', 'Trilha', 'Disciplina', 'Frequência (%)', 'Faltas', 'Abonadas', 'Aulas'], ...v.map(x => [nomeDe(x.aluno), S.trilhas[of(x.of).trilha].nome, of(x.of).nome, x.pct, x.perdeu, x.abonadas, x.total])];
  const t = '\ufeff' + linhas.map(l => l.map(c => { const s = String(c ?? ''); return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; }).join(';')).join('\r\n');
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], {type: 'text/csv;charset=utf-8'})); a.download = 'frequencia.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    avisar('Planilha frequencia.csv baixada.');
  } catch (e) { console.error('Não deu para gerar a planilha de frequência:', e); avisar('Não deu para baixar a planilha neste navegador.', {tom: 'erro'}); }
};

/* ---------- Justificativas ---------- */
function enCardJust(f) {
  const a = S.aulas[f.aula], o = of(a.of), j = f.just, fr = frequencia(f.aluno, o.id);
  return `<article class="cartao cartao-cor ${corDe(o.id)} card-justificativa" data-busca="${esc(`${nomeDe(f.aluno)} ${o.nome}`)}">
    <div class="card-justificativa-pedido pilha"><div>${pessoa(f.aluno, {foto: true})}</div>
      <p class="menor texto-suave">${esc(o.nome)} · ${esc(S.trilhas[o.trilha].nome)} · aula de ${quando(a.data, a.ini).toLowerCase()} · ${link(a.tema ? esc(a.tema) : 'Abrir a aula', `#/aula/${a.id}`)}</p>
      <p class="texto"><strong>${esc(j.tipo)}:</strong> ${esc(j.motivo)}</p>
      <div>${j.anexo ? btn(`Ver o comprovante: ${esc(j.anexo)}`, {ac: 'en-comprovante', dados: {id: f.id}, peq: true, icone: 'clipe'}) : '<span class="menor texto-suave">Sem comprovante</span>'}</div></div>
    <div class="card-justificativa-resposta pilha">${j.status === 'analise'
      ? `<p class="menor texto-suave">Pedido ${quando(j.em).toLowerCase()}</p><p class="menor">Frequência em ${esc(o.nome)}: <strong>${fr.pct}%</strong>. Se aceitar: <strong>${enFreqSeAceitar(f)}%</strong>.</p><div class="acoes">${btn('Responder', {ac: 'en-responder-just', dados: {id: f.id}})}</div>`
      : `<div>${enSeloJust(f)}</div><p class="menor texto-suave">${esc(nomeDe(j.respPor))}, ${dm(j.respEm)}</p>${j.resp ? `<p class="menor">"${esc(j.resp)}"</p>` : ''}<div>${btn('Mudar a resposta', {ac: 'en-responder-just', dados: {id: f.id}, peq: true})}</div>`}</div></article>`;
}
tela('prof coord admin', 'justificativas', 'Justificativas', ([aba = '']) => {
  const ids = enOfertas().map(o => o.id), todas = S.faltas.filter(f => f.just && ids.includes(S.aulas[f.aula]?.of));
  const g = {'': todas.filter(f => f.just.status === 'analise').sort((a, b) => a.just.em.localeCompare(b.just.em)), aceitas: todas.filter(f => f.just.status === 'aceita'), recusadas: todas.filter(f => f.just.status === 'recusada')};
  g.aceitas.sort((a, b) => b.just.respEm.localeCompare(a.just.respEm)); g.recusadas.sort((a, b) => b.just.respEm.localeCompare(a.just.respEm));
  const k = g[aba] ? aba : '', v = g[k];
  const vz = k === '' ? aviso('ok', '<strong>Nenhuma justificativa esperando.</strong> Quando um aluno mandar uma, ela aparece aqui e no sininho.') : vazio(k === 'aceitas' ? 'Nenhuma justificativa aceita' : 'Nenhuma justificativa recusada');
  return `${cab('Justificativas de falta', {sub: 'Aceitar tira a falta da conta da frequência na hora. O aluno recebe a resposta no sininho.'})}
  <div class="pilha-g">${abas('#/justificativas', [['', 'Em análise', g[''].length], ['aceitas', 'Aceitas', g.aceitas.length], ['recusadas', 'Recusadas', g.recusadas.length]], k)}
  <div class="filtros-linha campos-linha">${v.length > 3 ? buscador('Buscar aluno ou disciplina') : ''}${enSeletorTrilha()}</div>
  <div class="pilha">${v.map(enCardJust).join('') || vz}</div>${semResultado('Nenhuma justificativa com esse nome.')}</div>`;
});
ACOES['en-comprovante'] = d => { const f = S.faltas.find(x => x.id === d.id); if (!f?.just) return; janela({titulo: 'Comprovante', ok: 'Fechar', cancelar: '', corpo: `<p><strong>${esc(f.just.anexo)}</strong>, enviado por ${esc(nomeDe(f.aluno))} ${quando(f.just.em).toLowerCase()}.</p><div class="cartao vazio centro"><p class="menor texto-suave">No site, o comprovante abre aqui, sem baixar. Esta demonstração não tem arquivos de verdade.</p></div>`}); };
ACOES['en-responder-just'] = async d => {
  const f = S.faltas.find(x => x.id === d.id); if (!f?.just) return;
  const j = f.just, a = S.aulas[f.aula], o = of(a.of), antes = {...j}, fr = frequencia(f.aluno, o.id).pct, depois = j.status === 'aceita' ? fr : enFreqSeAceitar(f);
  const r = await janela({titulo: `Justificativa de ${esc(primeiroNome(f.aluno))}`, ok: 'Enviar resposta', corpo: `<p>${esc(nomeDe(f.aluno))} · ${esc(o.nome)}, aula de ${quando(a.data, a.ini).toLowerCase()}</p><p><strong>${esc(j.tipo)}:</strong> ${esc(j.motivo)}</p><p class="menor texto-suave">${j.anexo ? `Comprovante: ${esc(j.anexo)}.` : 'Sem comprovante.'}</p>
    <fieldset class="lista-marcar" style="border:0;padding:0;margin:0"><legend class="rotulo">Sua resposta</legend><label class="opcao-linha"><input type="radio" name="v" value="aceita" ${j.status !== 'recusada' ? 'checked' : ''}> <span>Aceitar: a falta sai da conta (frequência vai a ${depois}%)</span></label><label class="opcao-linha"><input type="radio" name="v" value="recusada" ${j.status === 'recusada' ? 'checked' : ''}> <span>Não aceitar: a falta continua contando</span></label></fieldset>
    ${campo('Recado para o aluno', area('resp', j.status === 'analise' ? '' : j.resp || '', 3), {ajuda: 'Opcional ao aceitar. Obrigatório ao não aceitar: explique o porquê.'})}`,
    valida: x => x.v === 'recusada' && !x.resp.trim() ? 'Explique para o aluno por que a justificativa não foi aceita.' : ''});
  if (!r) return;
  Object.assign(j, {status: r.v, respPor: euId(), respEm: HOJE, resp: r.resp.trim()});
  notificar(f.aluno, r.v === 'aceita' ? 'Justificativa aceita' : 'Justificativa não aceita', `${o.nome}, aula de ${dm(a.data)}`, '#/faltas', 'aluno');
  registrar('Frequência', `${r.v === 'aceita' ? 'Aceitou' : 'Recusou'} a justificativa de ${nomeDe(f.aluno)} (${ofNome(o.id)}, ${dm(a.data)})`);
  refazer();
  avisar(r.v === 'aceita' ? `Aceita. A frequência de ${primeiroNome(f.aluno)} em ${o.nome} foi a ${frequencia(f.aluno, o.id).pct}%. O aluno foi avisado.` : 'Respondida. O aluno foi avisado.', {desfazer: () => { Object.assign(j, antes); refazer(); }});
};

/* ---------- Dúvidas dos alunos ---------- */
const enSeloDuvida = d => d.status === 'aberta' ? selo('Sem resposta', 'atencao') : d.status === 'respondida' ? selo('Respondida', 'ok') : selo('Resolvida');
tela('prof monitor', 'duvidas', 'Dúvidas dos alunos', ([aba = '']) => {
  const ids = minhasOfertasIds(), v = (S.duvidas || []).filter(d => ids.includes(d.of)).sort((a, b) => (b.em + b.hora).localeCompare(a.em + a.hora));
  const g = {'': enDuvidasAbertas(ids), respondidas: v.filter(d => d.status === 'respondida'), resolvidas: v.filter(d => d.status === 'resolvida')}, k = g[aba] ? aba : '';
  const item = d => ({titulo: esc(d.titulo), txt: `${esc(nomeDe(d.aluno))} · ${esc(of(d.of).nome)} · ${quando(d.em, d.hora).toLowerCase()}${d.respostas.length ? ` · ${plural(d.respostas.length, 'resposta', 'respostas')}` : ''}${d.recado ? ' · virou recado' : ''}`, ir: `#/duvida/${d.id}`, lado: enSeloDuvida(d), busca: `${d.titulo} ${nomeDe(d.aluno)} ${of(d.of).nome}`});
  return `${cab('Dúvidas dos alunos', {sub: 'As sem resposta vêm primeiro, da mais antiga para a mais nova. O aluno recebe a resposta no sininho.'})}
  <div class="pilha-g">${abas('#/duvidas', [['', 'Sem resposta', g[''].length], ['respondidas', 'Respondidas', g.respondidas.length], ['resolvidas', 'Resolvidas', g.resolvidas.length]], k)}
  ${g[k].length > 4 ? `<div class="filtros">${buscador('Buscar dúvida ou aluno')}</div>` : ''}
  ${g[k].length ? `<div class="cartao">${listaItens(g[k].map(item))}</div>${semResultado()}` : k === '' ? aviso('ok', '<strong>Nenhuma dúvida esperando.</strong> Quando um aluno perguntar, a dúvida aparece aqui e no sininho.') : vazio(k === 'respondidas' ? 'Nenhuma dúvida respondida esperando o aluno' : 'Nenhuma dúvida resolvida ainda')}</div>`;
});
tela('prof monitor', 'duvida', 'Dúvida', ([id]) => {
  const d = (S.duvidas || []).find(x => x.id === id); if (!d || !minhasOfertasIds().includes(d.of)) return semAcesso.html();
  const o = of(d.of), av = d.av && aval(d.av), q = d.q && S.questoes[d.q], au = d.aula && S.aulas[d.aula], n = av ? av.itens.findIndex(i => i.q === d.q) + 1 : 0;
  const fala = (txt, por, em, hora) => `<div class="fala${por === euId() ? ' minha' : ''}"><p class="texto">${esc(txt)}</p><p class="menor texto-suave">${esc(nomeDe(por))}${S.pessoas[por]?.papeis.includes('aluno') && por === d.aluno ? '' : por === o.prof ? ' (professor)' : por === o.monitor ? ' (monitor)' : ''} · ${quando(em, hora).toLowerCase()}</p></div>`;
  const contexto = q ? `<section class="cartao pilha"><p class="rotulo">Sobre a questão ${n || ''} de ${esc(av.titulo)}</p><p class="texto">${esc(q.txt)}</p><details><summary class="link">Ver a resolução esperada</summary><p class="texto" style="margin-top:var(--e-2)">${esc(q.exp)}</p></details>${link('Abrir a prova', enDestinoAv(av))}</section>` : au ? `<section class="cartao pilha"><p class="rotulo">Sobre a aula</p><p class="texto">${link(`${enQuandoAula(au)} · ${au.tema ? esc(au.tema) : 'sem tema'}`, `#/aula/${au.id}`)}</p></section>` : '';
  return `${cab(esc(d.titulo), {rotulo: `${esc(o.nome)} · ${esc(S.trilhas[o.trilha].nome)}`, sub: `${pessoa(d.aluno)} perguntou ${quando(d.em, d.hora).toLowerCase()} · ${enSeloDuvida(d)}`, caminho: [['#/duvidas', 'Dúvidas dos alunos'], [null, primeiroNome(d.aluno)]]})}
  <div class="lado"><div class="pilha-g">
    <div class="conversa">${fala(d.txt, d.aluno, d.em, d.hora)}${d.respostas.map(r => fala(r.txt, r.por, r.em, r.hora)).join('')}</div>
    ${d.recado ? aviso('ok', `Esta dúvida virou recado no ${link('mural da disciplina', `#/disciplina/${o.id}`)}.`) : ''}
    <form class="cartao pilha" data-envia="en-responder-duvida" data-id="${d.id}" novalidate>${campo(d.respostas.length ? 'Escrever de novo' : 'Sua resposta', area('txt', '', 5, 'placeholder="Explique o caminho, não só o resultado."'), {ajuda: `${esc(primeiroNome(d.aluno))} recebe a resposta no sininho.`})}<div class="acoes"><button class="btn">Responder</button></div></form>
  </div>
  <aside class="pilha">${contexto}
    <section class="cartao pilha"><h2 class="titulo-3">O que fazer com a dúvida</h2>
      ${d.status !== 'resolvida' ? btn('Marcar como resolvida', {ac: 'en-resolver-duvida', dados: {id: d.id}, icone: 'ok', largo: true}) : btn('Abrir de novo', {ac: 'en-reabrir-duvida', dados: {id: d.id}, largo: true})}
      ${!d.recado ? btn('Virar recado no mural', {ac: 'en-duvida-recado', dados: {id: d.id}, icone: 'recado', largo: true}) : ''}
      <p class="menor texto-suave">Use o recado quando a dúvida for da turma toda. O nome do aluno não aparece.</p>
      ${link(`Ver o desempenho de ${esc(primeiroNome(d.aluno))}`, `#/aluno/${d.aluno}`)}</section>
  </aside></div>`;
});
ENVIA['en-responder-duvida'] = (dd, f) => {
  const d = S.duvidas.find(x => x.id === f.dataset.id); if (!d) return;
  if (!dd.txt?.trim()) return avisar('Escreva a resposta antes de enviar.', {tom: 'erro'});
  d.respostas.push({por: euId(), em: HOJE, hora: AGORA, txt: dd.txt.trim()});
  Object.assign(d, {status: 'respondida', lidaAluno: false});
  notificar(d.aluno, 'Sua dúvida foi respondida', `${eu().nome}: "${d.titulo}"`, `#/duvida/${d.id}`, 'aluno');
  registrar('Dúvidas', `Respondeu a dúvida de ${nomeDe(d.aluno)} em ${ofNome(d.of)}`);
  refazer(); avisar(`Resposta enviada. ${primeiroNome(d.aluno)} foi avisado.`);
};
ACOES['en-resolver-duvida'] = d => { const x = S.duvidas.find(y => y.id === d.id); if (!x) return; const antes = x.status; x.status = 'resolvida'; refazer(); avisar('Dúvida marcada como resolvida.', {desfazer: () => { x.status = antes; refazer(); }}); };
ACOES['en-reabrir-duvida'] = d => { const x = S.duvidas.find(y => y.id === d.id); if (!x) return; x.status = x.respostas.length ? 'respondida' : 'aberta'; refazer(); avisar('Dúvida aberta de novo.'); };
ACOES['en-duvida-recado'] = async d => {
  const x = S.duvidas.find(y => y.id === d.id); if (!x) return;
  const o = of(x.of), ult = x.respostas[x.respostas.length - 1];
  const r = await janela({titulo: 'Virar recado no mural', ok: 'Publicar no mural', largo: true, corpo: `<p class="menor texto-suave">Toda a turma de ${esc(o.nome)} vê o recado e recebe um aviso. O nome de quem perguntou não aparece.</p>${campo('Título', entrada('titulo', `Dúvida comum: ${x.titulo}`, 'text', 'maxlength="200"'))}${campo('Recado', area('txt', `Pergunta: ${x.txt}${ult ? `\n\nResposta: ${ult.txt}` : '\n\nResposta: '}`, 7))}${marcar('fixado', 'Fixar no alto do mural')}`, valida: v => v.titulo.trim() && v.txt.trim() ? '' : 'Preencha o título e o recado.'});
  if (!r) return;
  const a = {id: novoId('a'), of: o.id, titulo: r.titulo.trim(), txt: r.txt.trim(), por: euId(), data: HOJE, hora: AGORA, fixado: !!r.fixado, deDuvida: x.id};
  S.avisos.unshift(a); x.recado = a.id;
  alunosDa(o.id).forEach(p => notificar(p.id, `${o.nome}: recado novo`, a.titulo, `#/disciplina/${o.id}`, 'aluno'));
  notificar(x.aluno, 'Sua dúvida virou recado no mural', `Ela ajudou a turma toda: "${x.titulo}"`, `#/disciplina/${o.id}`, 'aluno');
  registrar('Mural', `Transformou uma dúvida em recado no mural de ${ofNome(o.id)}`);
  refazer(); avisar('Publicado no mural. A turma recebeu um aviso.', {link: `#/disciplina/${o.id}`});
};

/* ---------- Plantões de dúvidas ---------- */
const enPlantoes = () => (S.plantoes || []).filter(p => minhasOfertasIds().includes(p.of));
tela('prof monitor', 'plantoes', 'Plantões', ([aba = '']) => {
  const v = enPlantoes(), fut = v.filter(p => p.data >= HOJE).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini)), pas = v.filter(p => p.data < HOJE).sort((a, b) => (b.data + b.ini).localeCompare(a.data + a.ini)), k = aba === 'dados' ? 'dados' : '';
  const linha = p => ({ir: `#/plantao/${p.id}`, c: [quando(p.data, p.ini), esc(of(p.of).nome), esc(p.tema), esc(nomeDe(p.por)), k ? (p.presentes ? `${p.presentes.length} de ${p.inscritos.length}` : selo('Falta marcar', 'atencao')) : String(p.inscritos.length)]});
  return `${cab('Plantões de dúvidas', {sub: 'Encontros pelo Meet fora do horário da aula. Os alunos se inscrevem e recebem o lembrete.', acoes: btn('Criar plantão', {ac: 'en-novo-plantao', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha-g">${abas('#/plantoes', [['', 'Próximos', fut.length], ['dados', 'Já dados', pas.length]], k)}
  ${tabela(['Quando', 'Disciplina', 'Tema', 'Quem dá', [k ? 'Presença' : 'Inscritos']], (k ? pas : fut).map(linha), {vazioTxt: k ? 'Nenhum plantão dado ainda.' : 'Nenhum plantão marcado. Crie um antes de uma prova: é quando a turma mais precisa.'})}</div>`;
});
tela('prof monitor', 'plantao', 'Plantão', ([id]) => {
  const p = (S.plantoes || []).find(x => x.id === id); if (!p || !minhasOfertasIds().includes(p.of)) return semAcesso.html();
  const o = of(p.of), aberta = p.data <= HOJE, meu = p.por === euId() || o.prof === euId();
  const lista = p.inscritos.length ? (aberta && meu
    ? `<form class="pilha" data-envia="en-presenca-plantao" data-id="${p.id}"><div class="cartao lista-marcar">${p.inscritos.map(a => marcar(`a-${a}`, esc(nomeDe(a)), (p.presentes || []).includes(a))).join('')}</div><div class="acoes"><button class="btn">Salvar presença</button></div></form>`
    : `<div class="cartao"><ul class="lista-itens">${p.inscritos.map(a => `<li><div>${pessoa(a, {foto: true})}</div>${p.presentes ? ((p.presentes.includes(a)) ? selo('Foi', 'ok') : selo('Não foi')) : ''}</li>`).join('')}</ul></div>`)
    : vazio('Ninguém se inscreveu ainda', 'Os alunos de ' + esc(o.nome) + ' veem o plantão na agenda e recebem um aviso.');
  return `${cab(`Plantão de ${esc(o.nome)}`, {rotulo: esc(S.trilhas[o.trilha].nome), sub: `${quando(p.data, p.ini)} às ${hr(p.fim)} · ${esc(p.tema)}`, caminho: [['#/plantoes', 'Plantões'], [null, dm(p.data)]], acoes: meu && p.data >= HOJE ? btn('Cancelar plantão', {ac: 'en-cancelar-plantao', dados: {id}, tipo: 'perigo'}) : ''})}
  <div class="lado"><div class="pilha-g">${secao(`Inscritos <span class="contagem">${p.inscritos.length}</span>`, `${aberta && meu && !p.presentes ? aviso('atencao', 'Marque quem participou. A presença do plantão conta nas horas de monitoria, mas não na frequência da disciplina.') : ''}${lista}`)}</div>
  <aside class="cartao pilha">${definicoes([['Quando', `${quando(p.data, p.ini)} às ${hr(p.fim)}`], ['Duração', enHorasTxt(enHoras(p.ini, p.fim))], ['Quem dá', pessoa(p.por)], ['Tema', esc(p.tema)], ['Sala', esc(p.link)]])}${p.data >= HOJE ? enBotaoMeet(p.link) : ''}</aside></div>`;
});
ACOES['en-novo-plantao'] = async () => {
  const os = minhasOfertas(); if (!os.length) return avisar('Você precisa de uma disciplina para criar um plantão.', {tom: 'erro'});
  const r = await janela({titulo: 'Criar plantão', ok: 'Criar plantão', corpo: `${campo('Disciplina', escolha('of', os.map(o => [o.id, `${o.nome} · ${S.trilhas[o.trilha].nome}`]), os[0].id))}${campo('Tema', entrada('tema', '', 'text', 'maxlength="120" placeholder="Ex.: Dúvidas da Lista 3"'))}${enCamposHorario(somaDias(HOJE, 2), '18:00', '19:00')}${campo('Link da sala', entrada('link', os[0].link || '', 'url', 'placeholder="https://meet.google.com/..."'), {ajuda: 'Pode ser o mesmo link das aulas.'})}`,
    valida: x => !x.tema.trim() ? 'Escreva o tema do plantão.' : !x.data || !x.ini || !x.fim ? 'Preencha o dia e os horários.' : x.data < HOJE ? 'Escolha um dia a partir de hoje.' : x.fim <= x.ini ? 'O fim precisa ser depois do início.' : !/^https:\/\/\S+\.\S+/.test(x.link.trim()) ? 'O link precisa começar com https://' : ''});
  if (!r) return;
  const p = {id: novoId('pl'), of: r.of, por: euId(), data: r.data, ini: r.ini, fim: r.fim, link: r.link.trim(), tema: r.tema.trim(), inscritos: []};
  enE('plantoes', []).push(p);
  alunosDa(p.of).forEach(a => notificar(a.id, `Plantão de ${of(p.of).nome}`, `${quando(p.data, p.ini)}: ${p.tema}. Inscreva-se para receber o lembrete.`, '#/agenda', 'aluno'));
  registrar('Plantões', `Criou um plantão de ${ofNome(p.of)} para ${dm(p.data)}`);
  salvar(); ir(`#/plantao/${p.id}`); avisar('Plantão criado. A turma foi avisada.');
};
ENVIA['en-presenca-plantao'] = (d, f) => {
  const p = S.plantoes.find(x => x.id === f.dataset.id); if (!p) return;
  p.presentes = p.inscritos.filter(a => d[`a-${a}`]);
  registrar('Plantões', `Marcou a presença do plantão de ${dm(p.data)} (${p.presentes.length} de ${p.inscritos.length})`);
  refazer(); avisar(`Presença salva: ${p.presentes.length} de ${p.inscritos.length}.`);
};
ACOES['en-cancelar-plantao'] = async d => {
  const i = S.plantoes.findIndex(x => x.id === d.id), p = S.plantoes[i]; if (!p) return;
  if (!await confirmar('Cancelar o plantão?', `${plural(p.inscritos.length, 'inscrito recebe', 'inscritos recebem')} o aviso de que o plantão de ${quando(p.data, p.ini).toLowerCase()} não vai acontecer.`, 'Cancelar plantão', {perigo: true, cancelar: 'Manter'})) return;
  S.plantoes.splice(i, 1);
  p.inscritos.forEach(a => notificar(a, `Plantão de ${of(p.of).nome} cancelado`, `${quando(p.data, p.ini)}: ${p.tema}`, '#/agenda', 'aluno'));
  registrar('Plantões', `Cancelou o plantão de ${dm(p.data)} de ${ofNome(p.of)}`);
  salvar(); ir('#/plantoes'); avisar('Plantão cancelado. Os inscritos foram avisados.');
};

/* ---------- Minhas atividades (monitor) ---------- */
function enAtividadesDe(p, ini, fim) {
  const dentro = d => d >= ini && d <= fim, v = [];
  for (const o of Object.values(S.ofertas).filter(o => o.monitor === p)) for (const a of aulasDa(o.id)) if (dentro(a.data) && aulaPassou(a) && !a.cancelada) v.push({em: a.data, hora: a.ini, horas: enHoras(a.ini, a.fim), tipo: 'Aula', txt: `${o.nome} (${S.trilhas[o.trilha].nome})${a.tema ? `: ${a.tema}` : ''}`, ir: `#/aula/${a.id}`});
  for (const x of (S.plantoes || []).filter(x => x.por === p && dentro(x.data) && x.data <= HOJE)) v.push({em: x.data, hora: x.ini, horas: enHoras(x.ini, x.fim), tipo: 'Plantão', txt: `${of(x.of).nome}: ${x.tema}${x.presentes ? ` (${x.presentes.length} de ${x.inscritos.length} foram)` : ''}`, ir: `#/plantao/${x.id}`});
  for (const d of S.duvidas || []) for (const r of d.respostas) if (r.por === p && dentro(r.em)) v.push({em: r.em, hora: r.hora, horas: 0, tipo: 'Dúvida', txt: `Respondeu ${nomeDe(d.aluno)}: ${d.titulo}`, ir: `#/duvida/${d.id}`});
  for (const x of (S.enAtividades || []).filter(x => x.por === p && dentro(x.em))) v.push({em: x.em, hora: '', horas: x.horas, tipo: 'Outra', txt: x.txt});
  return v.sort((a, b) => (b.em + b.hora).localeCompare(a.em + a.hora));
}
const enCorrecoesDe = p => soma(Object.values(S.respostas), r => Object.values(r).filter(x => x.corrPor === p).length);
tela('monitor', 'atividades', 'Minhas atividades', () => {
  const p = euId(), seg = segundaDa(HOJE), sem = enAtividadesDe(p, seg, HOJE), horas = soma(sem, x => x.horas);
  const meses = []; for (let m = 2; m <= +HOJE.slice(5, 7); m++) { const ini = `2027-${String(m).padStart(2, '0')}-01`, fim = m === +HOJE.slice(5, 7) ? HOJE : isoDe(new Date(2027, m, 0)); const v = enAtividadesDe(p, ini, fim); meses.push({m, aulas: v.filter(x => x.tipo === 'Aula').length, pl: v.filter(x => x.tipo === 'Plantão').length, du: v.filter(x => x.tipo === 'Dúvida').length, h: soma(v, x => x.horas)}); }
  const tom = {Aula: '', Plantão: 'tempo-ok', Dúvida: 'tempo-atencao', Outra: ''};
  return `${cab('Minhas atividades', {sub: 'O que você fez como monitor. As horas contam no seu certificado de monitoria.', acoes: btn('Registrar outra atividade', {ac: 'en-nova-atividade', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha-g">
    ${numeros([{valor: enHorasTxt(horas), rotulo: 'Horas nesta semana'}, {valor: sem.filter(x => x.tipo === 'Plantão').length, rotulo: 'Plantões na semana', href: '#/plantoes/dados'}, {valor: sem.filter(x => x.tipo === 'Dúvida').length, rotulo: 'Dúvidas respondidas', href: '#/duvidas/respondidas'}, {valor: enCorrecoesDe(p), rotulo: 'Respostas corrigidas no ano', href: '#/correcao'}])}
    ${secao(`Esta semana <span class="menor texto-suave">${dm(seg)} a ${dm(HOJE)}</span>`, sem.length ? `<ul class="tempo">${sem.map(x => `<li class="${tom[x.tipo]}"><p class="texto"><strong>${x.tipo}</strong> · ${x.ir ? link(esc(x.txt), x.ir) : esc(x.txt)}</p><p class="menor texto-suave">${quando(x.em, x.hora)}${x.horas ? ` · ${enHorasTxt(x.horas)}` : ''}</p></li>`).join('')}</ul>` : vazio('Nada nesta semana ainda', 'As aulas que você acompanha, os plantões e as dúvidas respondidas aparecem aqui sozinhos.'), {acao: link('Ver os plantões', '#/plantoes')})}
    ${secao('Horas por mês', tabela(['Mês', ['Aulas'], ['Plantões'], ['Dúvidas'], ['Horas']], meses.reverse().map(x => ({c: [`${MESES[x.m - 1][0].toUpperCase()}${MESES[x.m - 1].slice(1)}`, String(x.aulas), String(x.pl), String(x.du), enHorasTxt(x.h)]}))) + '<p class="menor texto-suave">Aulas contam pelo horário da aula. Correções e respostas de dúvida não somam horas aqui: registre como "outra atividade" se passar muito tempo.</p>')}
  </div>`;
});
ACOES['en-nova-atividade'] = async () => {
  const r = await janela({titulo: 'Registrar outra atividade', ok: 'Registrar', corpo: `${campo('O que você fez', area('txt', '', 3, 'placeholder="Ex.: Preparei o resumo da aula para quem faltou"'))}<div class="campos">${campo('Dia', entrada('em', HOJE, 'date', `max="${HOJE}"`))}${campo('Horas', entrada('horas', '1', 'number', 'min="0.5" max="12" step="0.5" inputmode="decimal"'))}</div>`, valida: x => !x.txt.trim() ? 'Escreva o que você fez.' : !x.em || x.em > HOJE ? 'Escolha um dia até hoje.' : !(+x.horas > 0 && +x.horas <= 12) ? 'As horas vão de 0,5 a 12.' : ''});
  if (!r) return;
  enE('enAtividades', []).push({id: novoId('at'), por: euId(), em: r.em, horas: +r.horas, txt: r.txt.trim()});
  refazer(); avisar('Atividade registrada.');
};

/* ---------- Desempenho do aluno (prof e monitor: só nas disciplinas da pessoa) ---------- */
tela('prof monitor', 'aluno', 'Desempenho do aluno', ([id]) => {
  const p = S.pessoas[id]; if (!p || !p.papeis.includes('aluno') || !meusAlunos().some(a => a.id === id)) return semAcesso.html();
  const os = minhasOfertas({todas: true}).filter(o => o.trilha === p.trilha), ids = os.map(o => o.id);
  const fs = os.map(o => frequencia(id, o.id)), tot = soma(fs, f => f.total), pct = tot ? Math.round((tot - soma(fs, f => f.perdeu)) / tot * 100) : 100;
  const anot = (S.anotacoes || []).filter(x => x.aluno === id && ids.includes(x.of)).sort((a, b) => b.em.localeCompare(a.em));
  const duv = (S.duvidas || []).filter(d => d.aluno === id && ids.includes(d.of));
  const especiais = [p.sabatista ? aviso('atencao', '<strong>Sabatista.</strong> Guarda o sábado, do pôr do sol de sexta ao de sábado. Prova nesse horário precisa de outro horário.') : '', p.especial ? aviso('atencao', `<strong>Condição especial.</strong> ${esc(p.especial)}`) : ''].join('');
  const blocoDisc = o => {
    const f = frequencia(id, o.id), faltas = aulasDa(o.id).map(a => faltaDe(id, a.id)).filter(Boolean), avs = avsDa(o.id).filter(a => !['rascunho', 'agendada'].includes(situacao(a))).reverse();
    return `<section class="cartao cartao-cor ${corDe(o.id)} pilha"><div class="linha-entre"><h3 class="titulo-3">${link(esc(o.nome), `#/disciplina/${o.id}/alunos`)}</h3>${emAlerta(id, o.id) ? selo(`Abaixo de ${FREQ_MIN()}%`, 'erro') : ''}</div>
      ${barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`})}<p class="menor texto-suave">${plural(f.perdeu, 'falta', 'faltas')} em ${plural(f.total, 'aula', 'aulas')}${f.abonadas ? ` · ${plural(f.abonadas, 'abonada', 'abonadas')}` : ''} · média ${nota10(media(id, o.id))}</p>
      ${faltas.length ? `<details><summary class="link">Ver as faltas (${faltas.length})</summary>${tabela(['Aula', 'Justificativa'], faltas.map(fl => { const a = S.aulas[fl.aula]; return {ir: `#/aula/${a.id}`, c: [`${enQuandoAula(a)} · ${enTema(a)}`, enSeloJust(fl)]}; }), {cartao: false})}</details>` : ''}
      ${tabela(['Prova ou lista', 'Entrega', ['Nota']], avs.map(a => { const r = resp(a, id), n = notaAv(a, id); return {ir: enDestinoAv(a), c: [esc(a.titulo), r ? quando(r.em, r.hora) : selo(situacao(a) === 'aberta' ? 'Ainda não entregou' : 'Não entregou', situacao(a) === 'aberta' ? '' : 'erro'), n != null ? nota10(n) : r && situacao(a) === 'correcao' ? 'em correção' : '—']}; }), {vazioTxt: 'Nenhuma prova ou lista aberta ainda.', cartao: false})}</section>`;
  };
  const coord = S.trilhas[p.trilha]?.coord;
  return `${cab(`${retrato(id, true)}<span>${esc(p.nome)}</span>`, {rotulo: 'Desempenho do aluno', sub: `${esc(trilhaNome(p.trilha))} · ${idade(p.nasc)} anos · ${esc(p.serie)}. Você vê só as suas disciplinas. Contato, documentos e saúde ficam com a coordenação.`, caminho: [[papel() === 'prof' ? '#/frequencia' : `#/disciplina/${os[0]?.id}/alunos`, papel() === 'prof' ? 'Frequência' : 'Alunos'], [null, p.nome]], acoes: coord ? btn('Avisar a coordenação', {ac: 'en-avisar-coord', dados: {id}, icone: 'sino'}) : ''}).replace('<h1 class="titulo" tabindex="-1">', '<h1 class="titulo linha" tabindex="-1">')}
  <div class="pilha-g">
    ${especiais}
    ${numeros([{valor: `${pct}%`, rotulo: 'Frequência nas suas disciplinas'}, {valor: soma(fs, f => f.perdeu), rotulo: 'Faltas'}, {valor: nota10((v => v.length ? soma(v, x => x) / v.length : null)(os.map(o => media(id, o.id)).filter(x => x != null))), rotulo: 'Média'}, {valor: duv.length, rotulo: 'Dúvidas enviadas'}])}
    <div class="lado"><div class="pilha-g">${os.map(blocoDisc).join('')}
      ${duv.length ? secao('Dúvidas', `<div class="cartao">${listaItens(duv.map(d => ({titulo: esc(d.titulo), txt: `${esc(of(d.of).nome)} · ${quando(d.em, d.hora).toLowerCase()}`, ir: `#/duvida/${d.id}`, lado: enSeloDuvida(d)})))}</div>`) : ''}</div>
    <aside class="pilha">${secao('Anotações da equipe', `<form class="pilha" data-envia="en-anotacao" data-id="${id}" novalidate>${os.length > 1 ? campo('Disciplina', escolha('of', os.map(o => [o.id, o.nome]), os[0].id)) : `<input type="hidden" name="of" value="${os[0]?.id || ''}">`}${campo('Nova anotação', area('txt', '', 3, 'placeholder="Ex.: Participa muito, mas pula etapas."'), {ajuda: 'Só a equipe da disciplina e a coordenação veem. O aluno não vê.'})}<div class="acoes"><button class="btn">Salvar anotação</button></div></form>
      ${anot.length ? `<ul class="tempo">${anot.map(a => `<li><p class="texto">${esc(a.txt)}</p><p class="menor texto-suave">${esc(nomeDe(a.por))} · ${esc(of(a.of).nome)} · ${dm(a.em)}${a.por === euId() ? ` · <button type="button" class="link-perigo" data-ac="en-apagar-anotacao" data-id="${a.id}">Apagar</button>` : ''}</p></li>`).join('')}</ul>` : '<p class="menor texto-suave">Nenhuma anotação ainda.</p>'}`)}</aside></div>
  </div>`;
});
ENVIA['en-anotacao'] = (d, f) => {
  if (!d.txt?.trim()) return avisar('Escreva a anotação.', {tom: 'erro'});
  enE('anotacoes', []).unshift({id: novoId('an'), of: d.of, aluno: f.dataset.id, por: euId(), em: HOJE, txt: d.txt.trim()});
  refazer(); avisar('Anotação salva. Só a equipe vê.');
};
ACOES['en-apagar-anotacao'] = async d => {
  const i = (S.anotacoes || []).findIndex(x => x.id === d.id), a = S.anotacoes[i]; if (!a) return;
  if (!await confirmar('Apagar a anotação?', `"${esc(a.txt)}"`, 'Apagar', {perigo: true})) return;
  S.anotacoes.splice(i, 1); refazer(); avisar('Anotação apagada.', {desfazer: () => { S.anotacoes.splice(i, 0, a); refazer(); }});
};
ACOES['en-avisar-coord'] = async d => {
  const p = S.pessoas[d.id], coord = S.trilhas[p.trilha]?.coord; if (!coord) return;
  const r = await janela({titulo: `Avisar a coordenação sobre ${esc(primeiroNome(d.id))}`, ok: 'Mandar aviso', corpo: `<p class="menor texto-suave">${esc(nomeDe(coord))} recebe o aviso e pode abrir um acompanhamento, falar com a família ou encaminhar ao apoio.</p>${campo('O que você notou', area('txt', '', 4, 'placeholder="Ex.: Faltou às duas últimas aulas e parou de entregar as listas."'))}`, valida: x => x.txt.trim() ? '' : 'Conte o que você notou.'});
  if (!r) return;
  notificar(coord, `Atenção com ${p.nome}`, `${eu().nome}: ${r.txt.trim()}`, `#/pessoa/${p.id}`, 'coord');
  registrar('Acompanhamento', `Avisou a coordenação sobre ${p.nome}`);
  salvar(); avisar(`Aviso mandado para ${nomeDe(coord)}.`);
};

/* ---------- Menu e busca ---------- */
Object.assign(PAI, {plantoes: 'atividades', plantao: 'atividades'});
BUSCA_FONTES.push(() => {
  if (!['prof', 'monitor', 'coord', 'admin'].includes(papel())) return [];
  const v = [];
  for (const o of minhasOfertas({todas: true})) {
    for (const a of aulasDa(o.id).filter(a => !a.tema && !a.cancelada)) v.push({t: `Aula sem tema · ${o.nome}`, sub: quando(a.data, a.ini), ir: `#/aula/${a.id}`, tipo: 'Aula'});
    v.push({t: `Plano de aulas · ${o.nome}`, sub: S.trilhas[o.trilha].nome, ir: `#/disciplina/${o.id}/plano`, tipo: 'Página'});
  }
  if (ehEnsino()) {
    const ids = minhasOfertasIds();
    for (const d of (S.duvidas || []).filter(d => ids.includes(d.of))) v.push({t: d.titulo, sub: `${nomeDe(d.aluno)} · ${of(d.of).nome}`, ir: `#/duvida/${d.id}`, tipo: 'Dúvida'});
    for (const p of enPlantoes()) v.push({t: `Plantão: ${p.tema}`, sub: `${of(p.of).nome} · ${quando(p.data, p.ini)}`, ir: `#/plantao/${p.id}`, tipo: 'Plantão'});
  }
  return v;
});

/* ---------- Mapa de telas ---------- */
MAPA.push({grupo: 'Ensino: professora (Helena)', quem: ['helena', 'prof'], telas: [
  ['inicio', 'Início da professora'],
  ['disciplina/alg', 'Disciplina: Mural'], ['disciplina/alg/aulas', 'Disciplina: Aulas (a de hoje em destaque)'], ['disciplina/com/aulas', 'Disciplina: Aulas com uma sem tema'],
  ['disciplina/alg/provas', 'Disciplina: Provas e listas'], ['disciplina/alg/alunos', 'Disciplina: Alunos'], ['disciplina/alg/materiais', 'Disciplina: Materiais'], ['disciplina/alg/plano', 'Disciplina: Plano de aulas'],
  ['aula/alg-13-1', 'Aula de hoje'], ['aula/com-13-1', 'Aula sem tema'], ['aula/alg-12-1', 'Aula passada com presença'], ['aula/com-10-1', 'Aula cancelada (feriado)'], ['aula/alg-14-1', 'Aula futura sem tema'],
  ['chamada/alg-13-1', 'Chamada da aula de hoje'], ['chamada/alg-12-2', 'Chamada já feita'], ['chamada/alg-15-1', 'Chamada que ainda não abriu'], ['chamada/com-10-1', 'Chamada de aula cancelada'],
  ['agenda', 'Agenda da semana'], ['agenda/semana/1', 'Agenda: próxima semana'], ['agenda/mes', 'Agenda do mês'],
  ['frequencia', 'Frequência por aluno'], ['frequencia/disciplinas', 'Frequência por disciplina'], ['frequencia/alunos/com', 'Frequência de uma disciplina'],
  ['justificativas', 'Justificativas em análise'], ['justificativas/aceitas', 'Justificativas aceitas'], ['justificativas/recusadas', 'Justificativas recusadas'],
  ['duvidas', 'Dúvidas sem resposta'], ['duvidas/respondidas', 'Dúvidas respondidas'], ['duvida/d2', 'Dúvida sobre uma questão'], ['duvida/d1', 'Dúvida já respondida'],
  ['aluno/bruna', 'Aluna abaixo de 75%'], ['aluno/ana', 'Aluna sabatista'], ['aluno/joao', 'Aluno com condição especial'], ['aluno/mateus', 'Aluno com anotação'],
  ['plantoes', 'Plantões'], ['plantao/pl2', 'Plantão de Combinatória'],
]});
MAPA.push({grupo: 'Ensino: monitora (Júlia)', quem: ['julia', 'monitor'], telas: [
  ['inicio', 'Início da monitora'], ['disciplina/alg', 'Disciplina (monitora)'], ['disciplina/alg/alunos', 'Alunos (monitora)'], ['disciplina/alg/plano', 'Plano de aulas (só ler)'],
  ['aula/alg-13-1', 'Aula de hoje (monitora)'], ['chamada/alg-13-1', 'Chamada (monitora)'], ['duvidas', 'Dúvidas (monitora)'], ['duvida/d2', 'Responder dúvida'],
  ['atividades', 'Minhas atividades'], ['plantoes', 'Plantões (monitora)'], ['plantao/pl1', 'Plantão com inscritos'], ['aluno/mateus', 'Desempenho do aluno (monitora)'], ['agenda', 'Agenda (monitora)'],
]});
MAPA.push({grupo: 'Ensino: monitor (Caio)', quem: ['caio', 'monitor'], telas: [
  ['inicio', 'Início do monitor de várias trilhas'], ['atividades', 'Atividades de quem deu plantão'], ['plantao/pl3', 'Plantão já dado, com presença'], ['plantoes/dados', 'Plantões já dados'],
  ['duvidas', 'Dúvidas de várias disciplinas'], ['agenda/mes', 'Agenda do mês (várias trilhas)'], ['disciplina/tn/aulas', 'Disciplina sem link do Meet'],
]});
MAPA.push({grupo: 'Ensino: outros professores', quem: ['paulo', 'prof'], telas: [
  ['inicio', 'Início do Paulo como professor'], ['disciplina/geo', 'Geometria (Paulo)'], ['aula/geo-14-1', 'Aula com substituição pedida'], ['aula/alg-11-1', 'Aula fora das disciplinas dele'], ['justificativas', 'Justificativa de Geometria'], ['frequencia', 'Frequência de Geometria'],
]});
MAPA.push({grupo: 'Ensino: Renato, sem link do Meet', quem: ['renato', 'prof'], telas: [['inicio', 'Início com pendência do Meet'], ['disciplina/tn/aulas', 'Aulas sem link (pode pôr)'], ['justificativas', 'Justificativas de duas trilhas']]});
MAPA.push({grupo: 'Ensino: Dalva, nada pendente', quem: ['dalva', 'prof'], telas: [['inicio', 'Início sem pendência de frequência'], ['justificativas', 'Justificativas vazias'], ['duvidas', 'Dúvidas vazias'], ['justificativas/recusadas', 'Nenhuma recusada']]});
MAPA.push({grupo: 'Ensino visto pela coordenação (Paulo)', quem: ['paulo', 'coord'], telas: [['agenda', 'Agenda da trilha'], ['frequencia', 'Frequência da trilha'], ['justificativas', 'Justificativas da trilha'], ['disciplina/alg/alunos', 'Alunos de uma disciplina'], ['aula/com-13-1', 'Aula sem tema (coordenação)']]});
MAPA.push({grupo: 'Ensino visto pela coordenação (Marta, duas trilhas)', quem: ['marta', 'coord'], telas: [['agenda', 'Agenda com filtro de trilha'], ['frequencia/disciplinas', 'Frequência por disciplina']]});
MAPA.push({grupo: 'Ensino visto pela administração (Sônia)', quem: ['sonia', 'admin'], telas: [['agenda/mes', 'Agenda do mês, todas as trilhas'], ['frequencia', 'Frequência de todas as trilhas'], ['justificativas', 'Justificativas de todas as trilhas'], ['disciplina/alg2/aulas', 'Aulas de outra trilha']]});
