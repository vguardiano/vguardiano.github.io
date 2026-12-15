/* Olimpo · modelo 6 · núcleo: estado, contas, peças de tela, pop-ups e navegação. */

/* ---------- Atalhos ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const soma = (v, f) => v.reduce((s, x) => s + f(x), 0);

/* ---------- Estado: fica salvo só neste navegador ---------- */
const CHAVE = 'olimpo-modelo-6';
const VERSAO = 1;
let S;
function carregar() {
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (t && t.versao === VERSAO) { S = t; return; }
  } catch (e) { console.warn('Não deu para ler a demonstração salva; começando do zero.', e); }
  S = {...criarEstado(), versao: VERSAO};
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
  catch (e) { console.warn('Este navegador não deixou salvar a demonstração.', e); }
}

/* ---------- Datas por extenso ---------- */
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEMANA_LONGA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dm = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const dma = iso => iso ? `${dm(iso)}/${iso.slice(0, 4)}` : '';
const hr = h => h.endsWith(':00') ? `${+h.slice(0, 2)}h` : `${+h.slice(0, 2)}h${h.slice(3)}`;
const diaDe = iso => dataDe(iso).getDay();
function quando(iso, hora) {
  const d = difDias(HOJE, iso), h = hora ? `, ${hr(hora)}` : '';
  if (d === 0) return 'Hoje' + h;
  if (d === 1) return 'Amanhã' + h;
  if (d === -1) return 'Ontem' + h;
  return `${SEMANA_LONGA[diaDe(iso)]}, ${dm(iso)}${h}`;
}
const quandoDT = dt => quando(dt.slice(0, 10), dt.slice(11, 16));
function faltaTxt(dt) {
  const d = difDias(HOJE, dt.slice(0, 10));
  return d < 0 ? 'prazo encerrado' : d === 0 ? 'termina hoje' : d === 1 ? 'termina amanhã' : `faltam ${d} dias`;
}
const idade = nasc => { let a = +HOJE.slice(0, 4) - +nasc.slice(0, 4); if (HOJE.slice(5) < nasc.slice(5)) a--; return a; };
const nota10 = v => v == null ? '—' : v.toFixed(1).replace('.', ',');
const agoraDT = () => `${HOJE}T${AGORA}`;
const iniciais = nome => { const p = nome.split(' '); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };

/* ---------- Quem está usando o site ---------- */
const eu = () => S.pessoas[S.sessao.pessoa];
const papel = () => S.sessao.papel;
const ehGestao = () => ['coord', 'admin'].includes(papel());
const trilhaNome = id => `${S.trilhas[id].nome} ${S.trilhas[id].ano}`;
const of = id => id === 'ger' ? GERAL : S.ofertas[id];
const aval = id => S.avaliacoes.find(a => a.id === id);
const nomeDe = id => S.pessoas[id]?.nome || 'Sem responsável';
const primeiroNome = id => nomeDe(id).split(' ')[0];
const trilhasDeQuemCoordena = p => Object.values(S.trilhas).filter(t => t.coord === p && t.ativa).map(t => t.id);

function minhasOfertas({todas = false} = {}) {
  const p = S.sessao.pessoa, v = Object.values(S.ofertas).filter(o => !o.encerrada);
  switch (papel()) {
    case 'aluno': return v.filter(o => o.trilha === eu().trilha);
    case 'prof': return v.filter(o => o.prof === p);
    case 'monitor': return v.filter(o => o.monitor === p);
    case 'coord': return v.filter(o => trilhasDeQuemCoordena(p).includes(o.trilha));
    default: return !todas && S.ui.trilha ? v.filter(o => o.trilha === S.ui.trilha) : v;
  }
}
function minhasOfertasIds(op) {
  const ids = minhasOfertas(op).map(o => o.id);
  const veGeral = papel() === 'aluno' ? eu().trilha === 'p3r' : papel() === 'admin' ? !S.ui.trilha || S.ui.trilha === 'p3r' : papel() === 'coord' && ids.includes('alg');
  return veGeral ? [...ids, 'ger'] : ids;
}
const podeVerOferta = id => id === 'ger' || (papel() === 'aluno' ? ofertasAnteriores().concat(minhasOfertas()).some(o => o.id === id) : ehGestao() && S.ofertas[id]?.encerrada ? true : minhasOfertas({todas: true}).some(o => o.id === id));
const ofertasAnteriores = (p = S.sessao.pessoa) => Object.values(S.ofertas).filter(o => o.encerrada && S.avaliacoes.some(a => a.of === o.id && S.respostas[a.id]?.[p]));
const alunosDa = of_ => { const o = of(of_); return Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('aluno') && p.trilha === o.trilha).sort((a, b) => a.nome.localeCompare(b.nome)); };

/* ---------- Aulas e frequência ---------- */
const aulasDa = id => Object.values(S.aulas).filter(a => a.of === id).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
const proximaAula = id => aulasDa(id).find(a => !a.cancelada && !aulaPassou(a));
const faltaDe = (aluno, aula) => S.faltas.find(f => f.aluno === aluno && f.aula === aula);
/* Mesma regra do site: aula cancelada não conta e falta com justificativa aceita sai da conta. */
function frequencia(aluno, ofId) {
  const aulas = aulasDa(ofId).filter(a => !a.cancelada && aulaPassou(a));
  const faltas = aulas.map(a => faltaDe(aluno, a.id)).filter(Boolean);
  const abonadas = faltas.filter(f => f.just?.status === 'aceita').length;
  const total = aulas.length - abonadas, perdeu = faltas.length - abonadas;
  return {total, perdeu, abonadas, pct: total ? Math.round((total - perdeu) / total * 100) : 100, exata: total ? (total - perdeu) / total : 1};
}
const emAlerta = (aluno, ofId) => { const f = frequencia(aluno, ofId); return f.total >= 3 && f.exata < .75; };
function alertas(ofertas) {
  const v = [];
  for (const o of ofertas) for (const a of alunosDa(o.id)) if (emAlerta(a.id, o.id)) v.push({aluno: a.id, of: o.id, ...frequencia(a.id, o.id)});
  return v.sort((a, b) => a.pct - b.pct);
}
function freqGeral(aluno) {
  const os = Object.values(S.ofertas).filter(o => !o.encerrada && o.trilha === S.pessoas[aluno].trilha).map(o => frequencia(aluno, o.id));
  const t = soma(os, f => f.total);
  return t ? Math.round((t - soma(os, f => f.perdeu)) / t * 100) : 100;
}
const justsPendentes = ofertas => S.faltas.filter(f => f.just?.status === 'analise' && ofertas.some(o => o.id === S.aulas[f.aula].of)).sort((a, b) => a.just.em.localeCompare(b.just.em));

/* ---------- Avaliações e notas ---------- */
const TIPO = {lista: 'Lista', simulado: 'Simulado'};
const MODO = {questao: 'Questão por questão', pagina: 'Página inteira', pdf: 'Prova em PDF'};
const PESO = {lista: 1, simulado: 2};
function situacao(av) {
  if (av.rascunho) return 'rascunho';
  const n = agoraDT();
  return av.ini > n ? 'agendada' : av.fim >= n ? 'aberta' : av.gabarito ? 'liberada' : 'correcao';
}
const SIT = {rascunho: ['Rascunho', ''], agendada: ['Agendada', 'cor'], aberta: ['Aberta', 'ok'], correcao: ['Em correção', 'atencao'], liberada: ['Notas liberadas', 'ok']};
const avsDa = ofId => S.avaliacoes.filter(a => a.of === ofId).sort((a, b) => a.ini.localeCompare(b.ini));
const resp = (av, aluno) => S.respostas[av.id]?.[aluno];
const pontosMax = av => av.modo === 'pdf' ? 100 : soma(av.itens.filter(i => !i.anulada), i => +i.valor || 0);
const corrigida = (av, r) => av.modo === 'pdf' ? r.nota != null : Object.values(r.itens).every(i => i.nota != null);
const pontos = (av, r) => av.modo === 'pdf' ? r.nota : soma(av.itens.filter(i => !i.anulada), i => r.itens[i.q]?.nota || 0);
function notaAv(av, aluno) {            // nota de 0 a 10, só depois de liberada
  if (!av.gabarito) return null;
  const r = resp(av, aluno);
  return r && pontosMax(av) ? pontos(av, r) / pontosMax(av) * 10 : 0;
}
function media(aluno, ofId) {
  const v = avsDa(ofId).filter(a => a.gabarito);
  return v.length ? soma(v, a => notaAv(a, aluno) * PESO[a.tipo]) / soma(v, a => PESO[a.tipo]) : null;
}
function mediaTurma(av) {
  const v = Object.keys(S.respostas[av.id] || {}).map(a => notaAv(av, a)).filter(n => n != null);
  return v.length ? soma(v, x => x) / v.length : null;
}
function mediaOferta(ofId) {
  const v = alunosDa(ofId).map(a => media(a.id, ofId)).filter(x => x != null);
  return v.length ? soma(v, x => x) / v.length : null;
}
const freqOferta = ofId => { const v = alunosDa(ofId); return v.length ? Math.round(soma(v, a => frequencia(a.id, ofId).pct) / v.length) : 100; };
const porCorrigir = av => Object.entries(S.respostas[av.id] || {}).filter(([, r]) => !corrigida(av, r)).map(([a]) => a);
/* Só entra na fila a avaliação que já fechou: antes disso ainda chega resposta nova. */
const filaCorrecao = ids => S.avaliacoes.filter(a => ids.includes(a.of) && situacao(a) === 'correcao').map(av => ({av, faltam: porCorrigir(av), total: Object.keys(S.respostas[av.id]).length})).sort((a, b) => a.av.fim.localeCompare(b.av.fim));

/* ---------- O que cada papel precisa resolver ----------
   Cada pendência vai só para quem pode resolver. É isto que separa a coordenação da administração. */
function pendencias() {
  const p = papel(), os = minhasOfertas({todas: true}), v = [];
  const add = (nivel, titulo, txt, link, acao) => v.push({nivel, titulo, txt, link, acao});
  const semTema = os.flatMap(o => aulasDa(o.id)).filter(a => !a.tema && !a.cancelada && !aulaPassou(a) && difDias(HOJE, a.data) <= 7);
  const fila = filaCorrecao(os.map(o => o.id)), faltam = fila.filter(f => f.faltam.length), prontas = fila.filter(f => !f.faltam.length);
  const al = alertas(os), justs = justsPendentes(os);
  if (p === 'prof') {
    semTema.forEach(a => add(difDias(HOJE, a.data) <= 1 ? 'alerta' : 'atencao', `A aula de ${quando(a.data).toLowerCase()} está sem tema`, `${of(a.of).nome} · ${hr(a.ini)}`, `#/aula/${a.id}`, 'Definir tema'));
    if (al.length) add('alerta', `${plural(new Set(al.map(x => x.aluno)).size, 'aluno', 'alunos')} com frequência abaixo de 75%`, al.filter((x, i) => al.findIndex(y => y.aluno === x.aluno) === i).slice(0, 3).map(x => `${primeiroNome(x.aluno)} (${x.pct}% em ${of(x.of).nome})`).join(', '), '#/frequencia/alerta', 'Ver quem são');
    if (justs.length) add('atencao', `${plural(justs.length, 'justificativa de falta esperando', 'justificativas de falta esperando')} a sua resposta`, justs.map(f => primeiroNome(f.aluno)).join(', '), '#/justificativas', 'Responder');
    S.avaliacoes.filter(a => os.some(o => o.id === a.of) && ['rascunho', 'agendada'].includes(situacao(a))).forEach(a => { const f = faltaNaProva(a); if (f.length) add('atencao', `${a.titulo} ainda não está pronto`, `Marcado para ${quandoDT(a.ini).toLowerCase()}. ${f[0]}.`, `#/montar/${a.id}`, 'Terminar'); });
    faltam.forEach(f => add('info', `${plural(f.faltam.length, 'resposta', 'respostas')} para corrigir`, `${f.av.titulo}. Encerrou ${quandoDT(f.av.fim).toLowerCase()}.`, `#/corrigir/${f.av.id}/${f.faltam[0]}`, 'Corrigir'));
    prontas.forEach(f => add('info', `${f.av.titulo}: tudo corrigido`, 'Falta só liberar as notas para a turma.', `#/respostas/${f.av.id}`, 'Liberar notas'));
  }
  if (p === 'monitor') {
    faltam.forEach(f => add('atencao', `${plural(f.faltam.length, 'resposta', 'respostas')} para corrigir`, `${f.av.titulo} · ${of(f.av.of).nome}. Encerrou ${quandoDT(f.av.fim).toLowerCase()}.`, `#/corrigir/${f.av.id}/${f.faltam[0]}`, 'Corrigir'));
    prontas.forEach(f => add('info', `${f.av.titulo}: tudo corrigido`, 'Falta só liberar as notas para a turma.', `#/respostas/${f.av.id}`, 'Liberar notas'));
  }
  if (p === 'coord') {
    const risco = new Set(al.map(x => x.aluno));
    if (risco.size) add('alerta', `${plural(risco.size, 'aluno precisa', 'alunos precisam')} de acompanhamento`, 'Frequência abaixo de 75%: ' + [...risco].slice(0, 4).map(primeiroNome).join(', ') + '.', '#/frequencia/alerta', 'Ver e contatar');
    if (justs.length) add('atencao', plural(justs.length, 'justificativa esperando resposta', 'justificativas esperando resposta'), `A mais antiga é de ${dm(justs[0].just.em)}, de ${nomeDe(justs[0].aluno)}.`, '#/justificativas', 'Responder');
    const porProf = {}; semTema.forEach(a => (porProf[of(a.of).prof] ||= []).push(a));
    for (const [pr, as] of Object.entries(porProf)) add('atencao', `${nomeDe(pr)}: ${plural(as.length, 'aula sem tema', 'aulas sem tema')} nos próximos 7 dias`, as.map(a => `${of(a.of).nome} (${dm(a.data)})`).join(', '), `#/disciplina/${as[0].of}/aulas`, 'Ver aulas');
    const velhas = faltam.filter(f => difDias(f.av.fim.slice(0, 10), HOJE) >= 7);
    velhas.forEach(f => add('atencao', `${f.av.titulo}: correção atrasada`, `${plural(f.faltam.length, 'resposta espera', 'respostas esperam')} há ${difDias(f.av.fim.slice(0, 10), HOJE)} dias. Monitor: ${nomeDe(of(f.av.of).monitor)}.`, `#/respostas/${f.av.id}`, 'Acompanhar'));
    os.filter(o => SEM_LINK.has(o.id) && !o.link).forEach(o => add('info', `${o.nome} está sem link da sala`, `A próxima aula é ${quando(proximaAula(o.id).data, proximaAula(o.id).ini).toLowerCase()}.`, `#/disciplina/${o.id}/aulas`, 'Cadastrar link'));
  }
  if (p === 'admin') {
    Object.values(S.trilhas).filter(t => t.ativa && !t.coord).forEach(t => add('alerta', `${t.nome} está sem coordenação`, 'Enquanto isso, ninguém recebe as pendências desta trilha.', `#/trilha/${t.id}`, 'Escolher'));
    const inc = fichasIncompletas();
    if (inc.length) add('atencao', `${plural(inc.length, 'ficha incompleta', 'fichas incompletas')}`, 'Falta CPF, escola, telefone do responsável ou termo: ' + inc.map(x => x.nome.split(' ')[0]).join(', ') + '.', '#/pessoas/incompletas', 'Completar');
    const pd = S.pedidos.filter(x => x.status === 'pendente');
    if (pd.length) add('atencao', plural(pd.length, 'pedido para mudar questão', 'pedidos para mudar questões'), 'A questão só muda se você aceitar.', '#/pedidos', 'Decidir');
    const sm = os.filter(o => !o.monitor);
    if (sm.length) add('info', plural(sm.length, 'disciplina sem monitor', 'disciplinas sem monitor'), sm.map(o => `${o.nome} (${S.trilhas[o.trilha].nome})`).join(', '), `#/trilha/${sm[0].trilha}`, 'Escolher');
  }
  return v.sort((a, b) => ['alerta', 'atencao', 'info'].indexOf(a.nivel) - ['alerta', 'atencao', 'info'].indexOf(b.nivel));
}
const camposFaltando = p => [['cpf', 'CPF'], ['escola', 'escola'], ['respTel', 'telefone do responsável'], ['termo', 'termo assinado']].filter(([c]) => !p[c]).map(([, n]) => n);
const fichasIncompletas = () => Object.values(S.pessoas).filter(p => p.trilha && camposFaltando(p).length);
function faltaNaProva(av) {
  const f = [];
  if (!av.titulo.trim()) f.push('Falta o título');
  if (!av.ini || !av.fim) f.push('Faltam as datas'); else if (av.fim <= av.ini) f.push('O fim precisa ser depois do início');
  if (av.modo === 'pdf') { if (!av.pdf) f.push('Falta enviar o PDF da prova'); }
  else if (!av.itens.length) f.push('Nenhuma questão na prova');
  else if (pontosMax(av) !== 100) f.push(`As questões somam ${String(pontosMax(av)).replace('.', ',')} pontos, e não 100`);
  return f;
}

/* ---------- Notificações ---------- */
const minhasNotifs = () => S.notifs.filter(n => n.para === S.sessao.pessoa && (!n.papel || n.papel === papel())).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
const naoLidas = () => minhasNotifs().filter(n => !n.lida).length;
function notificar(para, titulo, txt, link, papelAlvo = null) {
  S.notifs.unshift({id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), para, titulo, txt, link, data: HOJE, hora: AGORA, lida: false, papel: papelAlvo});
}
const registrar = (cat, txt) => S.log.unshift({em: HOJE, hora: AGORA, por: S.sessao.pessoa, cat, txt});
const mensagensDoAluno = () => S.avisos.filter(a => a.trilha && a.trilha === eu().trilha).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));

/* ---------- Peças de tela ---------- */
const ICO = {
  sino: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/>',
  troca: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cima: '<path d="M12 19V5M6 11l6-6 6 6"/>', baixo: '<path d="M12 5v14M6 13l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', seta: '<path d="M9 6l6 6-6 6"/>', volta: '<path d="M15 6l-6 6 6 6"/>',
  tema: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', clipe: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>',
  atencao: '<path d="M12 8v5M12 16.5v.5M12 3l10 18H2z"/>',
};
const ico = (n, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;
const selo = (t, c = '') => `<span class="selo ${c}">${t}</span>`;
const seloSit = av => selo(...SIT[situacao(av)]);
const cab = (titulo, sub = '', acoes = '', volta = null) => `<header class="cabeca">${volta ? `<a class="volta" href="${volta[0]}">${ico('volta', 16)}${esc(volta[1])}</a>` : ''}<div class="flex flex-wrap items-end justify-between gap-4"><div><h1 tabindex="-1">${titulo}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${acoes ? `<div class="acoes">${acoes}</div>` : ''}</div></header>`;
const vazio = (t, txt = '') => `<div class="vazio"><strong>${t}</strong>${txt ? `<p>${txt}</p>` : ''}</div>`;
const caixa = (tom, txt) => `<div class="aviso-caixa ${tom}">${txt}</div>`;
const bolinha = (id, t = '') => `<span class="retrato ${t}" aria-hidden="true">${iniciais(nomeDe(id))}</span>`;
/* Nome clicável: coordenação e administração abrem a ficha de qualquer pessoa; professor e monitor, só o desempenho do aluno. */
function pessoa(id, {foto = false} = {}) {
  const p = S.pessoas[id]; if (!p) return '<span class="fraco">sem responsável</span>';
  const abre = papel() !== 'aluno' && p.id !== S.sessao.pessoa && podeAbrirFicha(p);
  const n = `${foto ? bolinha(id) : ''}<span>${esc(p.nome)}</span>`;
  return abre ? `<a class="nome" href="#/pessoa/${id}" title="Abrir a ficha">${n}</a>` : `<span class="nome-fixo">${n}</span>`;
}
const barra = (pct, ruim) => `<div class="barra ${ruim ? 'ruim' : ''}" role="img" aria-label="${pct}%"><div style="width:${pct}%"></div></div>`;
const abas = (base, lista, ativa) => `<nav class="abas" aria-label="Seções">${lista.map(([id, t, n]) => `<a href="${base}/${id}" ${id === ativa ? 'aria-current="page"' : ''}>${t}${n ? `<i>${n}</i>` : ''}</a>`).join('')}</nav>`;
const tabela = (cols, linhas, {vazioTxt = 'Nada por aqui.'} = {}) => linhas.length ? `<div class="rolar"><table><thead><tr>${cols.map(c => `<th${Array.isArray(c) ? ' class="num"' : ''}>${Array.isArray(c) ? c[0] : c}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr ${l.ir ? `data-ir="${l.ir}"` : ''} class="${l.classe || ''}" ${l.busca ? `data-busca="${esc(l.busca.toLowerCase())}"` : ''}>${l.c.map((x, i) => `<td${Array.isArray(cols[i]) ? ' class="num"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : vazio(vazioTxt);
const listaPend = v => v.length ? `<ul class="pendencias">${v.map(p => `<li><a href="${p.link}" class="${p.nivel}"><span class="q"><strong>${esc(p.titulo)}</strong><span>${esc(p.txt)}</span></span><span class="faz">${p.acao}${ico('seta', 16)}</span></a></li>`).join('')}</ul>` : `<div class="tudo-certo">${ico('ok', 22)}<div><strong>Tudo em dia</strong><span>Nada espera por você agora.</span></div></div>`;
const contador = dt => `<b class="conta" data-conta="${dt}">…</b>`;
const buscador = (rot, alvo = '') => `<label class="busca"><span class="oculto">${rot}</span><input type="search" data-filtra="${alvo}" placeholder="${rot}" autocomplete="off"></label>`;
const seletorTrilha = () => papel() !== 'admin' ? '' : `<label class="campo-linha">Trilha <select data-muda="trilha"><option value="">Todas</option>${Object.values(S.trilhas).filter(t => t.ativa).map(t => `<option value="${t.id}" ${S.ui.trilha === t.id ? 'selected' : ''}>${t.nome}</option>`).join('')}</select></label>`;
const opcoes = (lista, atual) => lista.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('');
const campo = (rot, html, ajuda = '') => `<div class="campo"><label>${rot}${html}</label>${ajuda ? `<p class="ajuda">${ajuda}</p>` : ''}</div>`;
const entrada = (nome, valor = '', tipo = 'text', extra = '') => `<input type="${tipo}" name="${nome}" value="${esc(valor)}" ${extra}>`;
const arquivoBotao = (nome, txt = 'Escolher arquivo', aceita = '.pdf,.jpg,.jpeg,.png') => `<span class="arquivo-campo"><input type="file" name="${nome}" accept="${aceita}"><span class="btn sec peq">${ico('clipe', 16)}${txt}</span><span class="nome-arquivo">Nenhum arquivo escolhido</span></span>`;

/* ---------- Pop-up no meio da tela ----------
   Um só componente para confirmar e para formulários curtos. O fundo escurece, Esc e clique fora cancelam.
   Devolve os dados do formulário, ou null se a pessoa desistiu. */
let fecharJanela = null;
function janela({titulo, corpo = '', ok = 'Salvar', cancelar = 'Cancelar', tom = '', largo = false, valida, aoAbrir}) {
  if (fecharJanela) fecharJanela(null);
  const d = $('#dlg');
  d.className = `${tom} ${largo ? 'largo' : ''}`;
  d.innerHTML = `<form class="dlg" novalidate><h2 id="dlg-t">${titulo}</h2><div class="dlg-corpo">${corpo}</div><p class="erro" role="alert" hidden></p><div class="acoes">${cancelar ? `<button type="button" class="btn sec" data-cancela>${cancelar}</button>` : ''}<button type="submit" class="btn ${tom === 'perigo' ? 'perigo cheio' : ''}">${ok}</button></div></form>`;
  const f = $('form', d), antes = document.activeElement;
  return new Promise(fim => {
    fecharJanela = v => {
      fecharJanela = null;
      d.classList.add('saindo');
      setTimeout(() => { d.close(); d.classList.remove('saindo'); if (antes?.isConnected) antes.focus(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 140);
      fim(v);
    };
    f.onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(f), dados = {};
      for (const k of new Set(fd.keys())) { const v = fd.getAll(k).map(x => x instanceof File ? x.name : x); dados[k] = v.length > 1 ? v : v[0]; }
      const erro = valida?.(dados, f);
      if (erro) { const p = $('.erro', f); p.textContent = erro; p.hidden = false; d.classList.remove('treme'); void d.offsetWidth; d.classList.add('treme'); return; }
      fecharJanela?.(dados);
    };
    d.oncancel = e => { e.preventDefault(); fecharJanela?.(null); };
    d.onmousedown = e => { if (e.target === d) fecharJanela?.(null); };
    const c = $('[data-cancela]', d); if (c) c.onclick = () => fecharJanela?.(null);
    if (!d.open) d.showModal();
    (tom === 'perigo' ? c : $('input:not([type=hidden]):not([type=file]),select,textarea', f) || $('[type=submit]', f))?.focus();
    aoAbrir?.(f);
  });
}
const confirmar = async (titulo, texto, ok, {perigo = false, cancelar = 'Cancelar'} = {}) => !!(await janela({titulo, corpo: `<p>${texto}</p>`, ok, cancelar, tom: perigo ? 'perigo' : 'confirma'}));

/* ---------- Aviso que aparece e some sozinho ---------- */
function avisar(txt, {tom = 'ok', desfazer = null, link = null, tempo = 5000} = {}) {
  const cx = $('#avisos'), el = document.createElement('div');
  el.className = `torrada ${tom}`;
  el.style.setProperty('--tempo', tempo + 'ms');
  el.innerHTML = `<span class="ic">${ico(tom === 'ok' ? 'ok' : tom === 'novo' ? 'sino' : 'atencao', 18)}</span><span class="t">${esc(txt)}</span>${desfazer ? '<button type="button" class="desfaz">Desfazer</button>' : ''}${link ? `<a href="${link}">Ver</a>` : ''}<button type="button" class="fecha" aria-label="Fechar aviso">${ico('x', 16)}</button>`;
  const sai = () => { if (!el.isConnected || el.classList.contains('sai')) return; el.classList.add('sai'); setTimeout(() => el.remove(), 260); };
  let falta = tempo, ini = Date.now(), t = setTimeout(sai, tempo);
  el.onmouseenter = () => { clearTimeout(t); falta -= Date.now() - ini; el.classList.add('parado'); };
  el.onmouseleave = () => { ini = Date.now(); t = setTimeout(sai, Math.max(falta, 1200)); el.classList.remove('parado'); };
  $('.fecha', el).onclick = sai;
  if (desfazer) $('.desfaz', el).onclick = () => { desfazer(); sai(); };
  if (link) $('a', el).onclick = sai;
  while (cx.children.length >= 3) cx.firstChild.remove();
  cx.append(el);
}

/* ---------- Telas, ações e navegação ---------- */
const TELAS = {};      // 'papel/tela' -> {titulo, html(params)}
const tela = (papeis, nome, titulo, html, op = {}) => papeis.split(' ').forEach(p => { TELAS[`${p}/${nome}`] = {titulo, html, ...op}; });
const ACOES = {};      // data-ac="nome"
const MUDA = {};       // data-muda="nome" (change)
const ENVIA = {};      // data-envia="nome" (submit)
const ENSINO = 'prof monitor coord admin', TODOS = 'aluno prof monitor coord admin';

function rotaAtual() {
  const partes = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
  return {nome: partes[0] || (S.sessao ? 'inicio' : 'entrar'), params: partes.slice(1)};
}
const ir = h => { if (location.hash === h) desenhar(); else location.hash = h; };
function acharTela(nome) { return TELAS['livre/' + nome] || (S.sessao && TELAS[`${papel()}/${nome}`]); }

const MENU = {
  aluno: () => [['inicio', 'Início'], ['disciplinas', 'Disciplinas'], ['agenda', 'Agenda'], ['avaliacoes', 'Avaliações', S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && situacao(a) === 'aberta' && !resp(a, S.sessao.pessoa)).length], ['boletim', 'Boletim'], ['faltas', 'Faltas', S.faltas.filter(f => f.aluno === S.sessao.pessoa && !f.just && !f.dispensa).length], ['mensagens', 'Mensagens', mensagensDoAluno().filter(m => !m.lidos.includes(S.sessao.pessoa)).length]],
  prof: () => [['inicio', 'Início'], ...menuOfertas(), ['=', 'Trabalho'], ['agenda', 'Agenda de aulas'], ['avaliacoes', 'Provas e listas'], ['correcao', 'Correção', soma(filaCorrecao(minhasOfertasIds()), f => f.faltam.length)], ['banco', 'Banco de questões'], ['=', 'Turma'], ['frequencia', 'Frequência'], ['justificativas', 'Justificativas', justsPendentes(minhasOfertas()).length]],
  monitor: () => [['inicio', 'Início'], ...menuOfertas(), ['=', 'Trabalho'], ['correcao', 'Correção', soma(filaCorrecao(minhasOfertasIds()), f => f.faltam.length)], ['avaliacoes', 'Provas e listas'], ['agenda', 'Agenda de aulas'], ['banco', 'Banco de questões']],
  coord: () => [['inicio', 'Início'], ['=', 'Pessoas'], ['alunos', 'Alunos'], ['equipe', 'Professores e monitores'], ['frequencia', 'Frequência'], ['justificativas', 'Justificativas', justsPendentes(minhasOfertas()).length], ['=', 'Curso'], ['agenda', 'Agenda da trilha'], ['avaliacoes', 'Provas e listas'], ['correcao', 'Correção'], ['notas', 'Notas'], ['banco', 'Banco de questões'], ['=', 'Comunicação'], ['mensagens', 'Mensagens aos alunos']],
  admin: () => [['inicio', 'Início'], ['trilhas', 'Trilhas'], ['pessoas', 'Pessoas'], ['catalogo', 'Disciplinas'], ['pedidos', 'Pedidos de questão', S.pedidos.filter(p => p.status === 'pendente').length], ['=', 'Matrículas'], ['importar', 'Importar alunos'], ['migrar', 'Mudar de trilha'], ['=', 'Acompanhar'], ['avaliacoes', 'Provas e listas'], ['notas', 'Notas'], ['frequencia', 'Frequência'], ['justificativas', 'Justificativas'], ['agenda', 'Agenda'], ['banco', 'Banco de questões'], ['mensagens', 'Mensagens aos alunos'], ['=', 'Controle'], ['ver-como', 'Visualizar como'], ['log', 'Registro de ações']],
};
const menuOfertas = () => [['=', 'Disciplinas'], ...minhasOfertas().map(o => [`disciplina/${o.id}`, o.nome, 0, o.cor])];
/* Telas que não têm item próprio acendem o item "pai" no menu. */
const PAI = {disciplina: 'disciplinas', aula: 'agenda', prova: 'avaliacoes', resultado: 'boletim', montar: 'avaliacoes', previa: 'avaliacoes', respostas: 'avaliacoes', corrigir: 'correcao', trilha: 'trilhas', 'nova-trilha': 'trilhas', 'nova-pessoa': 'pessoas'};

function menuHTML(rota) {
  const inteiro = [rota.nome, ...rota.params].join('/');
  const pai = rota.nome === 'pessoa' ? (papel() === 'admin' ? 'pessoas' : papel() === 'coord' ? (S.pessoas[rota.params[0]]?.trilha ? 'alunos' : 'equipe') : '') : PAI[rota.nome];
  return MENU[papel()]().map(([id, rot, n, cor]) => id === '=' ? `<div class="grupo">${rot}</div>` : `<a href="#/${id}" ${id === rota.nome || inteiro === id || inteiro.startsWith(id + '/') || id === pai ? 'class="ativo" aria-current="page"' : ''}><span>${cor ? `<i class="ponto" style="background:var(--d-${cor})"></i>` : ''}${rot}</span>${n ? `<b>${n}</b>` : ''}</a>`).join('');
}
const escopoTxt = (p, pap) => pap === 'aluno' ? trilhaNome(S.pessoas[p].trilha)
  : pap === 'admin' ? 'Todas as trilhas' : pap === 'coord' ? trilhasDeQuemCoordena(p).map(t => S.trilhas[t].nome).join(', ') || 'Sem trilha'
  : Object.values(S.ofertas).filter(o => !o.encerrada && o[pap === 'prof' ? 'prof' : 'monitor'] === p).map(o => `${o.nome} (${S.trilhas[o.trilha].nome})`).join(', ') || 'Nenhuma disciplina ainda';
const PAPEL_CURTO = {aluno: 'Aluno', monitor: 'Monitor', prof: 'Professor', coord: 'Coordenação', admin: 'Administração'};

function topoHTML() {
  const n = naoLidas();
  return `<header class="topo"><button type="button" class="ic-btn so-celular" data-ac="menu" aria-label="Abrir o menu">${ico('menu')}</button>
  <a class="marca" href="#/inicio">Olimpo<span>.</span></a><div class="contexto">${esc(papel() === 'admin' ? 'Administração' : papel() === 'coord' ? escopoTxt(S.sessao.pessoa, 'coord') : papel() === 'aluno' ? trilhaNome(eu().trilha) : 'PETI 2027')} · semana ${SEMANA_ATUAL} de 36</div><div class="flex-1"></div>
  <button type="button" class="ic-btn" data-ac="tema" aria-label="Trocar entre tema claro e escuro" title="Tema claro ou escuro">${ico('tema')}</button>
  <div class="relative"><button type="button" class="ic-btn sino ${n ? 'tem' : ''}" data-ac="sino" aria-expanded="false" aria-label="Notificações: ${plural(n, 'nova', 'novas')}">${ico('sino', 22)}${n ? `<b>${n}</b>` : ''}</button><div class="flutua" id="p-sino" hidden></div></div>
  <div class="relative"><button type="button" class="perfil-btn" data-ac="perfil" aria-expanded="false" aria-label="Trocar perfil. Agora: ${esc(eu().nome)}, ${PAPEL_CURTO[papel()]}" title="Trocar perfil">${bolinha(S.sessao.pessoa)}<span class="txt"><strong>${esc(eu().nome)}</strong><small>${PAPEL_CURTO[papel()]}</small></span><span class="trocar">${ico('troca', 18)}<span>Trocar perfil</span></span></button><div class="flutua" id="p-perfil" hidden></div></div></header>`;
}
const BARRA_ALUNO = ['inicio', 'disciplinas', 'avaliacoes', 'boletim', 'faltas'];
function cascaHTML(rota, t) {
  const vc = S.sessao.verComo ? `<div class="ver-como"><span>Você está vendo o site como <strong>${esc(eu().nome)}</strong> (${PAPEL_CURTO[papel()]}).</span><button type="button" class="btn peq" data-ac="sair-ver-como">Voltar para a administração</button></div>` : '';
  const baixo = papel() === 'aluno' ? `<nav class="barra-baixo" aria-label="Atalhos">${MENU.aluno().filter(m => BARRA_ALUNO.includes(m[0])).map(([id, rot, n]) => `<a href="#/${id}" ${id === rota.nome || PAI[rota.nome] === id ? 'aria-current="page"' : ''}>${rot}${n ? `<b>${n}</b>` : ''}</a>`).join('')}</nav>` : '';
  return `${topoHTML()}${vc}<div class="casca"><aside class="menu" id="menu"><nav aria-label="Menu">${menuHTML(rota)}</nav></aside><main class="conteudo" id="conteudo">${t.html(rota.params)}</main></div>${baixo}`;
}
const semAcesso = {titulo: 'Página indisponível', html: () => `${cab('Esta página não faz parte deste perfil')}${vazio('Você não encontra esta página aqui', 'Talvez ela exista em outro perfil seu. Use "Trocar perfil", no alto da tela, ou volte ao início.')}<p class="mt-4"><a class="btn" href="#/inicio">Ir para o início</a></p>`};

let ultimaRota = '';
function desenhar() {
  const rota = rotaAtual(), chave = location.hash;
  if (!S.sessao && !TELAS['livre/' + rota.nome]) { location.replace('#/entrar'); return; }
  const t = acharTela(rota.nome) || semAcesso, mudou = chave !== ultimaRota, y = scrollY;
  let html;
  try { html = t.cheia ? t.html(rota.params) : cascaHTML(rota, t); }
  catch (e) { console.error('Erro ao desenhar a tela', chave, e); html = cascaHTML(rota, semAcesso); }
  $('#app').innerHTML = html;
  $('#demo').innerHTML = demoHTML();
  document.body.dataset.papel = S.sessao?.papel || '';
  document.title = `${t.titulo} · Olimpo`;
  ultimaRota = chave;
  if (mudou) { fecharJanela?.(null); $('#conteudo')?.classList.add('entra'); scrollTo(0, 0); $('#app h1')?.focus({preventScroll: true}); } else scrollTo(0, y);
  t.depois?.(rota.params);
  tique();
}
const refazer = () => { salvar(); desenhar(); };

/* Mostra uma tela com outra pessoa "logada", sem trocar a sessão de verdade. Usado no mapa de telas. */
function comSessao(sessao, fn) { const a = S.sessao; S.sessao = sessao; try { return fn(); } finally { S.sessao = a; } }

function entrarComo(p, pap, destino = '#/inicio') {
  S.sessao = {pessoa: p, papel: pap || S.pessoas[p].papeis[0]}; S.ui = {trilha: ''};
  salvar(); ultimaRota = ''; ir(destino);
}

/* ---------- Relógio da demonstração: começa em terça, 11/05/2027, às 13h52, e anda de verdade ---------- */
const PARTIU = Date.now();
const relogio = () => new Date(`${HOJE}T${AGORA}:00`).getTime() + Date.now() - PARTIU;
function tique() {
  for (const el of $$('[data-conta]')) {
    const s = Math.floor((new Date(el.dataset.conta + ':00').getTime() - relogio()) / 1000);
    if (s <= 0) { el.textContent = 'agora'; continue; }
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), seg = String(s % 60).padStart(2, '0');
    el.textContent = h > 47 ? `${Math.floor(h / 24)} dias` : h ? `${h} h ${m} min` : `${m} min ${seg} s`;
  }
}
setInterval(tique, 1000);

/* ---------- Um ouvinte só para a página toda ---------- */
function fecharFlutuantes(menos) { for (const f of $$('.flutua')) if (f !== menos && !f.hidden) { f.hidden = true; f.previousElementSibling?.setAttribute('aria-expanded', 'false'); } }
function alternarFlutuante(id, html) {
  const f = $(id), abre = f.hidden; fecharFlutuantes();
  if (abre) { f.innerHTML = html; f.hidden = false; f.previousElementSibling.setAttribute('aria-expanded', 'true'); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ac]');
  if (b) { e.preventDefault(); const f = ACOES[b.dataset.ac]; if (f) f(b.dataset, b); else console.error('Ação sem código:', b.dataset.ac); if (!b.closest('.flutua') && !['sino', 'perfil'].includes(b.dataset.ac)) fecharFlutuantes(); return; }
  if (!e.target.closest('.flutua') || e.target.closest('.flutua a')) fecharFlutuantes();
  if (e.target.closest('#menu a')) $('#menu')?.classList.remove('aberto');
  if (e.target.closest('a,button,input,select,textarea,label')) return;
  const l = e.target.closest('[data-ir]'); if (l && !getSelection().toString()) ir(l.dataset.ir);
});
document.addEventListener('change', e => {
  if (e.target.type === 'file') { const n = e.target.closest('.arquivo-campo')?.querySelector('.nome-arquivo'); if (n) n.textContent = [...e.target.files].map(f => f.name).join(', ') || 'Nenhum arquivo escolhido'; }
  const m = e.target.dataset?.muda; if (m) MUDA[m](e.target.value, e.target.dataset, e.target);
});
document.addEventListener('submit', e => { const n = e.target.dataset?.envia; if (n) { e.preventDefault(); ENVIA[n](Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v instanceof File ? v.name : v])), e.target); } });
const semAcento = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
document.addEventListener('input', e => {
  if (!('filtra' in (e.target.dataset || {}))) return;
  const q = semAcento(e.target.value.trim()), raiz = e.target.closest('dialog') || $('#app'); let n = 0;
  for (const l of $$('[data-busca]', raiz)) { const v = semAcento(l.dataset.busca).includes(q); l.hidden = !v; n += v; }
  const s = $('.sem-resultado', raiz); if (s) s.hidden = n > 0;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { fecharFlutuantes(); $('#menu')?.classList.remove('aberto'); } });
addEventListener('hashchange', desenhar);
