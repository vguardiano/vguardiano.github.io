/* Olimpo · modelo 7 · núcleo: estado, contas, peças de tela (com as classes do site), pop-ups,
   busca rápida e navegação. As telas ficam em js/telas-*.js e usam só o que está aqui.
   Guia para quem escreve tela: CONVENCOES.md. */

/* ---------- Atalhos ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const soma = (v, f) => v.reduce((s, x) => s + f(x), 0);
const semAcento = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const unico = v => [...new Set(v)];

/* ---------- Estado: fica salvo só neste navegador ----------
   EXTRAS: cada arquivo de telas pode acrescentar dados ao estado inicial (EXTRAS.push(s => {...})). */
const CHAVE = 'olimpo-modelo-7';
const VERSAO = 1;
const EXTRAS = [];
let S;
function estadoNovo() {
  const s = {...criarEstado(), versao: VERSAO};
  for (const f of EXTRAS) {
    try { f(s); } catch (e) { console.error('Não deu para montar parte dos dados de exemplo:', e); }
  }
  return s;
}
function carregar() {
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (t && t.versao === VERSAO) { S = t; return; }
  } catch (e) { console.warn('Não deu para ler a demonstração salva; começando do zero.', e); }
  S = estadoNovo();
}
/* Endereço de atalho para conferir telas: index.html?s=lucas.aluno&tema=escuro#/boletim */
function atalhoDoEndereco() {
  const q = new URLSearchParams(location.search), s = q.get('s'), t = q.get('tema');
  if (t) { document.documentElement.dataset.tema = t; }
  if (s && S) { const [p, pap] = s.split('.'); if (S.pessoas[p]) S.sessao = {pessoa: p, papel: pap || S.pessoas[p].papeis[0]}; }
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
  catch (e) { console.warn('Este navegador não deixou salvar a demonstração.', e); }
}
const novoId = pre => `${pre}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/* ---------- Datas por extenso ---------- */
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEMANA_LONGA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dm = iso => iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}` : '';
const dma = iso => iso ? `${dm(iso)}/${iso.slice(0, 4)}` : '';
const hr = h => !h ? '' : h.endsWith(':00') ? `${+h.slice(0, 2)}h` : `${+h.slice(0, 2)}h${h.slice(3)}`;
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
const num = (v, casas = 0) => v == null ? '—' : v.toFixed(casas).replace('.', ',');
const agoraDT = () => `${HOJE}T${AGORA}`;
const iniciais = nome => { const p = String(nome || '?').split(' '); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
const semanaDe = iso => Math.floor(difDias(INICIO_ANO, iso) / 7) + 1;
const segundaDa = iso => somaDias(iso, -((diaDe(iso) + 6) % 7));

/* ---------- Quem está usando o site ---------- */
const eu = () => S.pessoas[S.sessao.pessoa];
const euId = () => S.sessao?.pessoa;
const papel = () => S.sessao?.papel || '';
const ehGestao = () => ['coord', 'admin'].includes(papel());
const ehEnsino = () => ['prof', 'monitor'].includes(papel());
const trilhaNome = id => S.trilhas[id] ? `${S.trilhas[id].nome} ${S.trilhas[id].ano}` : '';
const of = id => id === 'ger' ? GERAL : S.ofertas[id];
const ofNome = id => { const o = of(id); return o ? `${o.nome} · ${S.trilhas[o.trilha]?.nome || ''}` : ''; };
const aval = id => S.avaliacoes.find(a => a.id === id);
const nomeDe = id => S.pessoas[id]?.nome || 'Sem responsável';
const primeiroNome = id => nomeDe(id).split(' ')[0];
const trilhasDeQuemCoordena = p => Object.values(S.trilhas).filter(t => t.coord === p && t.ativa).map(t => t.id);
const corDe = id => `cor-${of(id)?.cor || 'ger'}`;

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
const minhasTrilhas = () => papel() === 'admin' ? Object.values(S.trilhas).filter(t => t.ativa).map(t => t.id) : papel() === 'coord' ? trilhasDeQuemCoordena(euId()) : unico(minhasOfertas().map(o => o.trilha));
const ofertasAnteriores = (p = S.sessao.pessoa) => Object.values(S.ofertas).filter(o => o.encerrada && S.avaliacoes.some(a => a.of === o.id && S.respostas[a.id]?.[p]));
const podeVerOferta = id => id === 'ger' || (papel() === 'aluno' ? ofertasAnteriores().concat(minhasOfertas()).some(o => o.id === id) : ehGestao() && S.ofertas[id]?.encerrada ? true : minhasOfertas({todas: true}).some(o => o.id === id));
const alunosDa = of_ => { const o = of(of_); return Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('aluno') && p.trilha === o.trilha).sort((a, b) => a.nome.localeCompare(b.nome)); };
const alunosDaTrilha = t => Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('aluno') && p.trilha === t).sort((a, b) => a.nome.localeCompare(b.nome));
const meusAlunos = () => unico(minhasOfertas({todas: true}).flatMap(o => alunosDa(o.id).map(a => a.id))).map(id => S.pessoas[id]).sort((a, b) => a.nome.localeCompare(b.nome));
/* Quem pode abrir a ficha completa: coordenação (dos alunos das suas trilhas e da equipe) e administração. */
const podeAbrirFicha = p => papel() === 'admin' || (papel() === 'coord' && (!p.trilha || trilhasDeQuemCoordena(euId()).includes(p.trilha)));

/* ---------- Aulas e frequência ---------- */
const aulasDa = id => Object.values(S.aulas).filter(a => a.of === id).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
const proximaAula = id => aulasDa(id).find(a => !a.cancelada && !aulaPassou(a));
const aulaAgora = a => a.data === HOJE && a.ini <= AGORA && AGORA < a.fim;
const faltaDe = (aluno, aula) => S.faltas.find(f => f.aluno === aluno && f.aula === aula);
/* Mesma regra do site: aula cancelada não conta e falta com justificativa aceita sai da conta. */
function frequencia(aluno, ofId) {
  const aulas = aulasDa(ofId).filter(a => !a.cancelada && aulaPassou(a));
  const faltas = aulas.map(a => faltaDe(aluno, a.id)).filter(Boolean);
  const abonadas = faltas.filter(f => f.just?.status === 'aceita').length;
  const total = aulas.length - abonadas, perdeu = faltas.length - abonadas;
  return {total, perdeu, abonadas, pct: total ? Math.round((total - perdeu) / total * 100) : 100, exata: total ? (total - perdeu) / total : 1};
}
const FREQ_MIN = () => S.config?.freqMin ?? 75;
const emAlerta = (aluno, ofId) => { const f = frequencia(aluno, ofId); return f.total >= 3 && f.exata * 100 < FREQ_MIN(); };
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
const SIT = {rascunho: ['Em preparação', ''], agendada: ['Agendada', ''], aberta: ['Aberta', 'ok'], correcao: ['Em correção', 'atencao'], liberada: ['Notas liberadas', 'ok']};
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
const filaCorrecao = ids => S.avaliacoes.filter(a => ids.includes(a.of) && situacao(a) === 'correcao').map(av => ({av, faltam: porCorrigir(av), total: Object.keys(S.respostas[av.id] || {}).length})).sort((a, b) => a.av.fim.localeCompare(b.av.fim));
function faltaNaProva(av) {
  const f = [];
  if (!av.titulo.trim()) f.push('Falta o título');
  if (!av.ini || !av.fim) f.push('Faltam as datas'); else if (av.fim <= av.ini) f.push('O fim precisa ser depois do início');
  if (av.modo === 'pdf') { if (!av.pdf) f.push('Falta enviar o PDF da prova'); }
  else if (!av.itens.length) f.push('Nenhuma questão na prova');
  else if (pontosMax(av) !== 100) f.push(`As questões somam ${String(pontosMax(av)).replace('.', ',')} pontos, e não 100`);
  return f;
}
const camposFaltando = p => [['cpf', 'CPF'], ['escola', 'escola'], ['respTel', 'telefone do responsável']].filter(([c]) => !p[c]).map(([, n]) => n);
const fichasIncompletas = () => Object.values(S.pessoas).filter(p => p.trilha && p.ativo && camposFaltando(p).length);

/* ---------- O que cada papel precisa resolver ----------
   Cada pendência vai só para quem pode resolver. Item: {nivel: 'erro'|'atencao'|'neutro', titulo, txt,
   nomes: [[texto, link]], link, acao}. As telas de cada papel acrescentam as suas em PENDENCIAS[papel]. */
const PENDENCIAS = {aluno: [], monitor: [], prof: [], coord: [], admin: []};
function pendencias() {
  const v = [];
  for (const f of PENDENCIAS[papel()] || []) {
    try { v.push(...(f() || [])); } catch (e) { console.error('Erro ao montar uma pendência:', e); }
  }
  const ordem = ['erro', 'atencao', 'neutro'];
  return v.sort((a, b) => ordem.indexOf(a.nivel) - ordem.indexOf(b.nivel));
}

/* ---------- Notificações e registro ---------- */
const minhasNotifs = () => S.notifs.filter(n => n.para === S.sessao.pessoa && (!n.papel || n.papel === papel())).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
const naoLidas = () => minhasNotifs().filter(n => !n.lida).length;
function notificar(para, titulo, txt, link, papelAlvo = null) {
  S.notifs.unshift({id: novoId('n'), para, titulo, txt, link, data: HOJE, hora: AGORA, lida: false, papel: papelAlvo});
}
const registrar = (cat, txt) => S.log.unshift({em: HOJE, hora: AGORA, por: S.sessao.pessoa, cat, txt});
const mensagensDoAluno = () => S.avisos.filter(a => a.trilha && a.trilha === eu().trilha).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));

/* ---------- Ícones (traço simples, 24 × 24, no estilo do Lucide) ---------- */
const ICO = {
  inicio: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  livro: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6.5A2.5 2.5 0 0 0 4 20.5 2.5 2.5 0 0 0 6.5 23H20"/>',
  agenda: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
  prova: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  boletim: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  falta: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M3 10h18M10 14l4 4M14 14l-4 4"/>',
  recado: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  duvida: '<path d="M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.3A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.5"/>',
  medalha: '<circle cx="12" cy="15" r="6"/><path d="M8.5 10 5 3h5l2 4 2-4h5l-3.5 7M12 12.5v5"/>',
  revisar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  caneta: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  banco: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  presenca: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 12 2.5 2.5L16 9"/>',
  justificativa: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9.5 15l2 2 3.5-4"/>',
  pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  equipe: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  coracao: '<path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 1 1 7.5-6.6 5 5 0 1 1 7.5 6.6z"/>',
  troca: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  relatorio: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  certificado: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 12.5h6M14.5 17l1.5 4 1.5-1.5L19 21l1-4"/>',
  trilha: '<path d="M12 2 2 7l10 5 10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  catalogo: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  importar: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3"/>',
  mudar: '<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
  olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  historico: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  chave: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  calendario: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  fechar: '<path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/>',
  pedido: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  familia: '<circle cx="8" cy="6" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2.5 21v-2a5.5 5.5 0 0 1 11 0v2M14 21v-1.5a3.5 3.5 0 0 1 7 0V21"/>',
  sino: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cima: '<path d="M12 19V5M6 11l6-6 6 6"/>', baixo: '<path d="M12 5v14M6 13l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', seta: '<path d="M9 6l6 6-6 6"/>', volta: '<path d="M15 6l-6 6 6 6"/>',
  lua: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>', sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  arquivo: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  clipe: '<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>',
  atencao: '<path d="M12 8v5M12 16.5v.5M12 3l10 18H2z"/>',
  sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5v.5"/>',
  recolher: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M16 15l-3-3 3-3"/>',
  abrir: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M14 9l3 3-3 3"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  imprimir: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',
  telefone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  estrela: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  mapa: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3z"/><path d="M9 3v15M15 6v15"/>',
  paleta: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.6 5.6 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
};
const ico = (n, t = 20) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n] || ICO.seta}</svg>`;

/* ---------- Peças de tela: geram o HTML com as classes do site (sistema.css e gestao.css) ---------- */
/* Selo: o texto diz o estado; a cor só reforça. tom: '', 'ok', 'atencao', 'erro', 'destaque', 'aviso'. */
/* Selos (tags). Um só vocabulário: o MESMO texto tem SEMPRE o mesmo tom, em qualquer tela.
   Tons: ok (feito, positivo; fica quieto: ponto verde e texto, sem fundo) · info (esperando alguém analisar) · atencao (pede uma ação ou prazo perto)
         erro (atrasado, recusado, em risco) · novo (chegou agora) · aviso (importante da coordenação) · neutro (só classifica).
   Selo é para SITUAÇÃO. Para contagem, use o texto da linha; para categoria, use neutro. */
const SELO_FRASES = {
  ok: ['Certa', 'Aceita', 'Aceito', 'Aprovado', 'Presente', 'Presença registrada', 'Entregue', 'Corrigida', 'Recebida', 'Pronto', 'Inscrito', 'Em dia', 'Completa', 'Falta abonada', 'Notas liberadas', 'Aberta', 'Atendido', 'Respondida', 'Resolvida', 'Encerrado', 'Você participou', 'Você leu', 'Já vi', 'Você já viu este material', 'Foi', 'Todas', 'Sempre', 'Ninguém abaixo do mínimo', 'Acertou ao refazer', 'Entra', 'ok'],
  info: ['Em análise', 'Em correção', 'Agendada', 'Esperando', 'Esperando a coordenação', 'Aguardando resposta', 'Em acompanhamento', 'Autorização em conferência', 'Em parte'],
  atencao: ['Sem tema', 'Sem monitor', 'Sem link do Meet', 'Incompleta', 'Ficha incompleta', 'Para corrigir', 'Ainda não entregou', 'Não informado', 'Vence hoje', 'Falta marcar', 'Ainda não', 'Falta a autorização', 'Não enviado'],
  erro: ['Errada', 'Não entregou', 'Não entregue', 'Atrasada', 'Prazo vencido', 'Prazo encerrado', 'Você faltou', 'Anulada', 'Cancelada', 'Desativado', 'Em risco', 'Retorno vencido', 'Baixa', 'Com erro', 'Sem coordenação', 'Sem acompanhamento', 'Falta escolher', 'Recusada', 'Recusado', 'Termo recusado', 'Errada mais marcada', 'Remoção'],
  novo: ['Nova', 'Novo', 'Resposta nova', 'Hoje', 'Agora', 'Esta semana', 'Fixado', 'Último usado', 'Pode receber'],
  aviso: ['Importante', 'Importante: pede "Li e entendi"', 'Sigiloso', 'Prioridade'],
  neutro: ['Condição especial', 'Sabatista', 'Objetiva', 'Dissertativa', 'PDF'],
};
const SELO_TOM = (() => { const m = {}; for (const [tom, v] of Object.entries(SELO_FRASES)) for (const f of v) m[semAcento(f)] = tom; return m; })();
const SELO_PADRAO = [[/^(sem|falta(r)?) /, 'atencao'], [/^abaixo de /, 'atencao'], [/\b(sem tema|para corrigir|para fazer|a corrigir)$/, 'atencao'], [/^\d+ .*\b(prova|lista)s? aberta/, 'ok']];
function seloTom(t, tom) {
  const k = semAcento(String(t).replace(/<[^>]*>/g, '').trim());
  if (SELO_TOM[k]) return SELO_TOM[k];
  for (const [re, tt] of SELO_PADRAO) if (re.test(k)) return tt;
  return tom === 'destaque' ? 'neutro' : tom || 'neutro';
}
const selo = (t, tom = '') => { const tt = seloTom(t, tom); return `<span class="selo selo-${tt}">${t}</span>`; };
const seloSit = av => selo(...SIT[situacao(av)]);
/* Cabeçalho da tela: caminho (migalhas), título, texto de apoio e ações (no máximo um botão cheio). */
function cab(titulo, {sub = '', acoes = '', caminho = null, rotulo = ''} = {}) {
  const mig = caminho ? `<nav class="caminho" aria-label="Caminho">${caminho.map(([h, t]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join('')}</nav>` : '';
  return `<header class="cabeca">${mig}<div class="linha-entre"><div>${rotulo ? `<p class="rotulo">${rotulo}</p>` : ''}<h1 class="titulo" tabindex="-1">${titulo}</h1>${sub ? `<p class="texto texto-suave sub">${sub}</p>` : ''}</div>${acoes ? `<div class="acoes">${acoes}</div>` : ''}</div></header>`;
}
/* Botão: href (link) ou ac (ação em ACOES). tipo: 'principal' (cheio, um por tela), 'sec', 'perigo', 'destaque'. */
function btn(txt, {href = '', ac = '', dados = {}, tipo = 'sec', peq = false, icone = '', largo = false, desab = false, titulo = ''} = {}) {
  const cls = ['btn', tipo === 'sec' ? 'btn-secundario' : tipo === 'perigo' ? 'btn-perigo' : tipo === 'destaque' ? 'btn-destaque' : '', peq ? 'btn-pequeno' : '', largo ? 'btn-largo' : ''].filter(Boolean).join(' ');
  const attrs = Object.entries(dados).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('') + (titulo ? ` title="${esc(titulo)}"` : '');
  const corpo = `${icone ? ico(icone, 18) : ''}${txt}`;
  if (href && !desab) return `<a class="${cls}" href="${href}"${attrs}>${corpo}</a>`;
  return `<button type="button" class="${cls}"${ac ? ` data-ac="${ac}"` : ''}${attrs}${desab ? ' disabled' : ''}>${corpo}</button>`;
}
const link = (txt, href, extra = '') => `<a class="link" href="${href}"${extra}>${txt}</a>`;
const vazio = (t, txt = '', acao = '') => `<div class="cartao vazio centro pilha"><p class="texto"><strong>${t}</strong></p>${txt ? `<p class="menor texto-suave">${txt}</p>` : ''}${acao ? `<div>${acao}</div>` : ''}</div>`;
const aviso = (tom, html) => `<div class="aviso${tom ? ' aviso-' + tom : ''}" role="${tom === 'erro' ? 'alert' : 'status'}"><div>${html}</div></div>`;
const retrato = (id, g = false) => `<span class="retrato${g ? ' retrato-g' : ''}" aria-hidden="true">${iniciais(nomeDe(id))}</span>`;
/* Nome de pessoa: abre a ficha (coordenação e administração) ou o desempenho do aluno (professor e monitor). */
function pessoa(id, {foto = false} = {}) {
  const p = S.pessoas[id]; if (!p) return '<span class="texto-suave">sem responsável</span>';
  const n = `${foto ? retrato(id) : ''}<span>${esc(p.nome)}</span>`;
  if (papel() === 'aluno' || p.id === euId()) return `<span class="nome-pessoa">${n}</span>`;
  if (podeAbrirFicha(p)) return `<a class="nome-pessoa" href="#/pessoa/${id}" title="Abrir a ficha">${n}</a>`;
  if (ehEnsino() && p.papeis.includes('aluno') && meusAlunos().some(a => a.id === id)) return `<a class="nome-pessoa" href="#/aluno/${id}" title="Ver o desempenho">${n}</a>`;
  return `<span class="nome-pessoa">${n}</span>`;
}
const barraFreq = (pct, {rotulo = ''} = {}) => `<div class="barra-freq${pct < FREQ_MIN() ? ' barra-freq-alerta' : ''}"><div class="barra-freq-trilho" role="img" aria-label="${rotulo || 'Frequência'}: ${pct}%"><span style="width:${pct}%"></span></div><strong class="numero">${pct}%</strong></div>`;
const progresso = (feito, total, {tom = ''} = {}) => { const p = total ? Math.round(feito / total * 100) : 0; return `<div class="progresso${tom ? ' progresso-' + tom : ''}"><div class="progresso-trilho" role="img" aria-label="${feito} de ${total}"><span style="width:${p}%"></span></div><span class="numero">${feito}/${total}</span></div>`; };
/* Abas: base é o começo do endereço; lista [[id, texto, número?]]; o id '' é a aba de abertura. */
const abas = (base, lista, ativa) => `<nav class="abas" aria-label="Seções">${lista.map(([id, t, n]) => `<a href="${base}${id ? '/' + id : ''}" ${id === ativa ? 'aria-current="page"' : ''}>${t}${n != null && n !== '' ? ` <span class="contagem">${n}</span>` : ''}</a>`).join('')}</nav>`;
/* Números do alto da tela: [{valor, rotulo, href?}]. Com href, o número leva à lista filtrada. */
const numeros = v => `<dl class="numeros">${v.map(n => `<div class="${n.href ? 'clicavel' : ''}"><dt>${n.href ? `<a class="clicavel-alvo" href="${n.href}">${n.rotulo}</a>` : n.rotulo}</dt><dd class="numero">${n.valor ?? '—'}</dd></div>`).join('')}</dl>`;
/* Tabela: cols ['Nome', ['Nota'] (número, à direita)]; linhas [{c: [...], ir?: '#/...', alvo?: 0, busca?: 'texto'}].
   Com ir, a linha inteira é clicável: a célula `alvo` vira o link principal; outros links da linha ficam por cima. */
function tabela(cols, linhas, {vazioTxt = 'Nada por aqui.', cartao = true} = {}) {
  if (!linhas.length) return vazio(vazioTxt);
  const th = cols.map(c => `<th scope="col"${Array.isArray(c) ? ' class="a-direita"' : ''}>${Array.isArray(c) ? c[0] : c}</th>`).join('');
  const tr = linhas.map(l => {
    const alvo = l.alvo ?? 0;
    const tds = l.c.map((x, i) => {
      const rot = Array.isArray(cols[i]) ? cols[i][0] : cols[i];
      const conteudo = l.ir && i === alvo ? `<a class="clicavel-alvo link-discreto" href="${l.ir}">${x}</a>` : x;
      return `<td data-rotulo="${esc(String(rot).replace(/<[^>]+>/g, ''))}"${Array.isArray(cols[i]) ? ' class="a-direita numero"' : ''}>${conteudo}</td>`;
    }).join('');
    return `<tr class="${l.ir ? 'clicavel' : ''} ${l.classe || ''}"${l.busca ? ` data-busca="${esc(l.busca)}"` : ''}${l.id ? ` id="${l.id}"` : ''}>${tds}</tr>`;
  }).join('');
  const t = `<div class="rolagem-x"><table class="tabela tabela-pilha"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
  return cartao ? `<div class="cartao cartao-tabela">${t}</div>` : t;
}
/* Lista de itens clicáveis (a lista-itens do site): [{titulo, txt, ir, lado}] */
const listaItens = (v, {vazioTxt = 'Nada por aqui.'} = {}) => v.length ? `<ul class="lista-itens">${v.map(i => `<li class="${i.ir ? 'clicavel' : ''}"${i.busca ? ` data-busca="${esc(i.busca)}"` : ''}><div>${i.ir ? `<a class="clicavel-alvo link-discreto" href="${i.ir}"><strong>${i.titulo}</strong></a>` : `<strong>${i.titulo}</strong>`}${i.txt ? `<p class="menor texto-suave">${i.txt}</p>` : ''}</div>${i.lado ? `<div class="linha-p">${i.lado}</div>` : ''}</li>`).join('')}</ul>` : `<p class="menor texto-suave">${vazioTxt}</p>`;
/* Pendências com as bolinhas do site (partials/gestao/_pendencias.html): mostra 5 e guarda o resto. */
function listaPend(v, {vazioTxt = 'Nada esperando por você agora.'} = {}) {
  if (!v.length) return aviso('ok', `<strong>Tudo em dia.</strong> ${vazioTxt}`);
  const li = p => `<li class="pendencia-${p.nivel}${p.link ? ' clicavel' : ''}"><div class="pendencia-texto"><p class="texto"><strong>${esc(p.titulo)}</strong></p>${p.nomes?.length ? `<p class="menor texto-suave">${p.nomes.map(([t, h]) => h ? `<a class="link-discreto" href="${h}">${esc(t)}</a>` : esc(t)).join(', ')}</p>` : ''}${p.txt ? `<p class="menor texto-suave">${esc(p.txt)}</p>` : ''}</div>${p.link ? `<a class="link clicavel-alvo" href="${p.link}">${p.acao || 'Abrir'}<span class="so-leitor">: ${esc(p.titulo)}</span></a>` : ''}</li>`;
  return `<ul class="pendencias">${v.slice(0, 5).map(li).join('')}</ul>${v.length > 5 ? `<details class="mais-itens"><summary>Mostrar mais ${v.length - 5}</summary><ul class="pendencias">${v.slice(5).map(li).join('')}</ul></details>` : ''}`;
}
/* Cartão inteiro clicável (o card do site): título, texto e o que mais vier; o link principal é o título. */
const cartaoLink = ({ir, titulo, txt = '', corpo = '', topo = '', cor = '', classe = ''}) => `<article class="cartao clicavel pilha ${cor ? 'cartao-cor ' + cor : ''} ${classe}">${topo}<h3 class="titulo-3"><a class="clicavel-alvo link-discreto" href="${ir}">${titulo}</a></h3>${txt ? `<p class="menor texto-suave">${txt}</p>` : ''}${corpo}</article>`;
const definicoes = pares => `<dl class="definicoes">${pares.filter(Boolean).map(([t, d]) => `<div><dt>${t}</dt><dd>${d || '<span class="texto-suave">—</span>'}</dd></div>`).join('')}</dl>`;
const contador = dt => `<b class="conta" data-conta="${dt}">…</b>`;
const buscador = (rot, {nome = 'q'} = {}) => `<div class="campo filtro-busca"><label for="busca-${nome}">${rot}</label><input id="busca-${nome}" type="search" data-filtra autocomplete="off" placeholder="Digite para filtrar"></div>`;
const semResultado = (t = 'Nada encontrado com esse filtro.') => `<p class="menor texto-suave sem-resultado" hidden>${t}</p>`;
const seletorTrilha = () => papel() !== 'admin' ? '' : `<div class="campo"><label for="sel-trilha">Trilha</label><select id="sel-trilha" data-muda="trilha"><option value="">Todas as trilhas</option>${Object.values(S.trilhas).filter(t => t.ativa).map(t => `<option value="${t.id}" ${S.ui.trilha === t.id ? 'selected' : ''}>${t.nome}</option>`).join('')}</select></div>`;
const opcoes = (lista, atual) => lista.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('');
/* Campo de formulário: rótulo, controle e ajuda. O id liga o rótulo ao controle. */
let _campoN = 0;
function campo(rot, controle, {ajuda = '', erro = ''} = {}) {
  const etiqueta = controle.match(/<(input|select|textarea)\b[^>]*>/)?.[0];
  const id = etiqueta?.match(/\sid=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/)?.slice(1).find(Boolean) || `c${++_campoN}`;
  const descricoes = [ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean);
  const acessivel = controle.replace(/<(input|select|textarea)\b[^>]*>/, tag => {
    let attrs = /\sid=/.test(tag) ? '' : ` id="${id}"`;
    if (descricoes.length) {
      const existente = tag.match(/\saria-describedby="([^"]*)"/);
      if (existente) tag = tag.replace(existente[0], ` aria-describedby="${[existente[1], ...descricoes].join(' ')}"`);
      else attrs += ` aria-describedby="${descricoes.join(' ')}"`;
    }
    if (erro && !/\saria-invalid=/.test(tag)) attrs += ' aria-invalid="true"';
    return tag.replace(/\s*\/?>$/, `${attrs}>`);
  });
  return `<div class="campo"><label for="${id}">${rot}</label>${acessivel}${ajuda ? `<p id="${id}-ajuda" class="campo-ajuda">${ajuda}</p>` : ''}${erro ? `<p id="${id}-erro" class="campo-erro">${erro}</p>` : ''}</div>`;
}
const entrada = (nome, valor = '', tipo = 'text', extra = '') => `<input type="${tipo}" name="${nome}" value="${esc(valor)}" ${extra}>`;
const area = (nome, valor = '', linhas = 4, extra = '') => `<textarea name="${nome}" rows="${linhas}" ${extra}>${esc(valor)}</textarea>`;
const escolha = (nome, lista, atual, extra = '') => `<select name="${nome}" ${extra}>${opcoes(lista, atual)}</select>`;
const marcar = (nome, txt, ligado = false, extra = '') => `<label class="opcao-linha"><input type="checkbox" name="${nome}" ${ligado ? 'checked' : ''} ${extra}> <span>${txt}</span></label>`;


/* ---------- Calendário (o mesmo do site: dia, semana, mês e ano) ----------
   Recebe eventos no formato do site: {id, data, inicio, fim, disciplina, rotulo, cancelada, tema, cor, url}.
   O clique numa aula abre o endereço `url` (ver o ouvinte "aula-clicada" no fim do núcleo). */
const corVar = ofId => { const n = {alg: 1, geo: 2, com: 3, tn: 4, ger: 5, ari: 6}[of(ofId)?.cor] || 5; return `var(--disciplina-${n})`; };
const SEMANAS_CURSO = () => { const v = []; for (let d = INICIO_ANO; d <= (S.config?.anoFim || '2027-10-22'); d = somaDias(d, 7)) { const n = semanaDe(d); if (n >= 1 && n <= 36 && !(S.config?.recesso && d >= S.config.recesso[0] && d <= S.config.recesso[1])) v.push({numero: n, inicio: d, fim: somaDias(d, 6)}); } return v; };
const calendarioHTML = (eventos, {modo = 'semana', data = HOJE} = {}) => `<div class="calendario" id="calendario" data-data-inicial="${data}" data-hoje="${HOJE}" data-modo="${modo}">
  <div class="calendario-barra"><div class="calendario-navegacao"><button type="button" class="btn btn-secundario" id="cal-hoje">Hoje</button><button type="button" class="botao-icone" id="cal-anterior" aria-label="Período anterior">‹</button><button type="button" class="botao-icone" id="cal-proximo" aria-label="Próximo período">›</button><span class="calendario-titulo" id="cal-titulo"></span><span class="calendario-semana-atual" id="cal-semana-atual" hidden></span></div>
  <div class="calendario-modos" role="group" aria-label="Modo de visualização do calendário"><button type="button" class="cal-modo" data-modo="dia">Dia</button><button type="button" class="cal-modo" data-modo="semana">Semana</button><button type="button" class="cal-modo" data-modo="mes">Mês</button><button type="button" class="cal-modo" data-modo="ano">Ano</button></div></div>
  <div id="cal-corpo"></div></div>
<script type="application/json" id="dados-calendario">${JSON.stringify(eventos).replace(/</g, '\\u003c')}</script><script type="application/json" id="dados-semanas-trilha">${JSON.stringify(SEMANAS_CURSO())}</script>`;
document.addEventListener('aula-clicada', e => { if (e.detail?.url) ir(e.detail.url); });

/* ---------- Visor de PDF (peça nova) ----------
   Mostra um documento em folhas, como o visualizador de PDF do site. No protótipo as folhas são desenhadas:
   título, algumas linhas de texto e, se quiser, a assinatura. altura = altura da área de rolagem. */
const visorPdf = ({nome, titulo, paginas = 2, linhas = [], assinatura = '', altura = 360, marcas = []} = {}) => {
  const folha = i => `<div class="folha" role="img" aria-label="Página ${i + 1} de ${paginas} de ${esc(nome)}">
    <p class="folha-titulo">${esc(titulo || nome)}</p>
    ${(i === 0 ? linhas : []).map(l => `<p class="folha-texto">${esc(l)}</p>`).join('')}
    ${[...Array(i === 0 ? 5 : 9)].map((_, k) => `<span class="folha-linha" style="width:${96 - ((k * 17 + i * 11) % 38)}%"></span>`).join('')}
    ${i === paginas - 1 && assinatura ? `<p class="folha-assinatura">${esc(assinatura)}</p><p class="folha-legenda">Assinatura</p>` : ''}
    ${i === 0 ? marcas.map(m => `<span class="folha-marca folha-marca-${m.tom || 'ok'}" style="top:${m.y}%;left:${m.x}%">${esc(m.t)}</span>`).join('') : ''}
    <span class="folha-numero">${i + 1} / ${paginas}</span></div>`;
  return `<figure class="visor"><figcaption class="visor-barra"><span class="visor-nome">${ico('arquivo', 18)}<strong>${esc(nome)}</strong></span><span class="menor texto-suave">${paginas} ${paginas === 1 ? 'página' : 'páginas'}</span></figcaption><div class="visor-folhas" style="max-height:${altura}px" tabindex="0">${[...Array(paginas)].map((_, i) => folha(i)).join('')}</div></figure>`;
};

const arquivo = (nome, txt = 'Escolher arquivo', aceita = '.pdf,.jpg,.jpeg,.png') => `<span class="arquivo-campo"><input type="file" name="${nome}" accept="${aceita}" aria-label="${esc(txt)}"><span class="btn btn-secundario btn-pequeno">${ico('clipe', 16)}${txt}</span><span class="nome-arquivo">Nenhum arquivo escolhido</span></span>`;
const secao = (titulo, corpo, {acao = '', id = ''} = {}) => `<section class="secao"${id ? ` id="${id}"` : ''}><div class="secao-cabeca"><h2 class="subtitulo">${titulo}</h2>${acao}</div>${corpo}</section>`;

/* ---------- Pop-up no meio da tela ----------
   Um só componente para confirmar e para formulários curtos. O fundo escurece; Esc e clique fora cancelam.
   Devolve os dados do formulário, ou null se a pessoa desistiu. tom: '' | 'perigo' (2º pop-up, cores trocadas). */
let fecharJanela = null;
function janela({titulo, corpo = '', ok = 'Salvar', cancelar = 'Cancelar', tom = '', largo = false, maisLargo = false, valida, aoAbrir, perigoBotao = false}) {
  if (fecharJanela) fecharJanela(null);
  const d = $('#dlg');
  d.className = `janela${tom === 'perigo' ? ' janela-perigo' : ''}${largo ? ' larga' : ''}${maisLargo ? ' mais-larga' : ''}`;
  const bOk = tom === 'perigo' ? 'btn btn-segunda-continuar' : perigoBotao ? 'btn btn-perigo-cheio' : 'btn';
  const bCancela = tom === 'perigo' ? 'btn btn-segunda-cancelar' : 'btn btn-secundario';
  d.innerHTML = `<form class="janela-form" novalidate><h2 class="subtitulo" id="dlg-t">${titulo}</h2><div class="janela-corpo texto">${corpo}</div><p class="campo-erro" role="alert" hidden></p><div class="janela-acoes">${cancelar ? `<button type="button" class="${bCancela}" data-cancela>${cancelar}</button>` : ''}<button type="submit" class="${bOk}">${ok}</button></div></form>`;
  const f = $('form', d), antes = document.activeElement;
  return new Promise(fim => {
    fecharJanela = v => {
      fecharJanela = null;
      d.close();
      document.body.classList.remove('sem-rolagem');
      if (antes?.isConnected) antes.focus();
      fim(v);
    };
    f.onsubmit = e => {
      e.preventDefault();
      const fd = new FormData(f), dados = {};
      for (const k of new Set(fd.keys())) { const v = fd.getAll(k).map(x => x instanceof File ? x.name : x); dados[k] = v.length > 1 ? v : v[0]; }
      const erro = valida?.(dados, f);
      if (erro) { const p = $('.campo-erro[role=alert]', f); p.textContent = erro; p.hidden = false; d.classList.remove('treme'); void d.offsetWidth; d.classList.add('treme'); return; }
      fecharJanela?.(dados);
    };
    d.oncancel = e => { e.preventDefault(); fecharJanela?.(null); };
    d.onmousedown = e => { if (e.target === d) fecharJanela?.(null); };
    const c = $('[data-cancela]', d); if (c) c.onclick = () => fecharJanela?.(null);
    if (!d.open) d.showModal();
    document.body.classList.add('sem-rolagem');
    (tom === 'perigo' || perigoBotao ? c : $('input:not([type=hidden]):not([type=file]),select,textarea', f) || $('[type=submit]', f))?.focus();
    aoAbrir?.(f);
  });
}
const confirmar = async (titulo, texto, ok, {perigo = false, cancelar = 'Cancelar'} = {}) => !!(await janela({titulo, corpo: `<p>${texto}</p>`, ok, cancelar, perigoBotao: perigo}));
/* Excluir o que apaga dados: 1º pop-up normal, com o que se perde; 2º com as cores trocadas (preferência do usuário). */
async function confirmarExclusao(titulo, texto, {ok = 'Excluir'} = {}) {
  if (!await confirmar(titulo, `${texto} <strong>Não dá para desfazer.</strong>`, ok, {perigo: true})) return false;
  return !!(await janela({titulo: 'Tem certeza?', corpo: `<p>${texto} Depois de continuar, não há como recuperar.</p>`, ok: 'Continuar', cancelar: 'Cancelar ação', tom: 'perigo'}));
}

/* ---------- Aviso que aparece e some sozinho (o "salvo") ---------- */
function avisar(txt, {tom = 'ok', desfazer = null, link = null, tempo = 5000} = {}) {
  const cx = $('#avisos'), el = document.createElement('div');
  el.className = 'torrada';
  el.style.setProperty('--tempo', tempo + 'ms');
  el.innerHTML = `<span class="ic-${tom}">${ico(tom === 'ok' ? 'ok' : tom === 'novo' ? 'sino' : 'atencao', 18)}</span><span class="t">${esc(txt)}</span>${desfazer ? '<button type="button" class="desfaz">Desfazer</button>' : ''}${link ? `<a href="${link}">Ver</a>` : ''}<button type="button" class="fecha" aria-label="Fechar aviso">${ico('x', 16)}</button>`;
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

/* ---------- Telas, ações e navegação ----------
   tela('prof monitor', 'nome', 'Título', params => html, {depois, cheia}): registra a tela para cada papel.
   'livre' = sem login. O endereço é #/nome/param1/param2. */
const TELAS = {};
const tela = (papeis, nome, titulo, html, op = {}) => papeis.split(' ').forEach(p => { TELAS[`${p}/${nome}`] = {titulo, html, ...op}; });
const ACOES = {};      // data-ac="nome"         -> (dataset, elemento)
const MUDA = {};       // data-muda="nome"       -> (valor, dataset, elemento)   (change)
const ENVIA = {};      // data-envia="nome"      -> (dados, form)               (submit)
const ENSINO = 'prof monitor coord admin', TODOS = 'aluno prof monitor coord admin', GESTAO = 'coord admin';

function rotaAtual() {
  const partes = decodeURIComponent(location.hash.replace(/^#\/?/, '').split('?')[0]).split('/').filter(Boolean);
  return {nome: partes[0] || (S.sessao ? 'inicio' : 'entrar'), params: partes.slice(1)};
}
const ir = h => { if (location.hash === h) desenhar(); else location.hash = h; };
function acharTela(nome) { return TELAS['livre/' + nome] || (S.sessao && TELAS[`${papel()}/${nome}`]); }
const existeRota = (h, p = papel()) => { const n = h.replace(/^#\/?/, '').split(/[/?]/)[0]; return !!(TELAS['livre/' + n] || TELAS[`${p}/${n}`] || (!p && n === 'inicio')); };

/* O menu de cada papel: [rota, rótulo, ícone, número?, cor?]; ['=', 'Título do grupo'] abre um grupo.
   É o contrato das telas: cada rota daqui tem de existir para o papel. */
const contaFila = () => soma(filaCorrecao(minhasOfertasIds()), f => f.faltam.length);
const menuOfertas = () => [['=', 'Disciplinas'], ...minhasOfertas().map(o => [`disciplina/${o.id}`, papel() === 'admin' || papel() === 'coord' ? ofNome(o.id) : `${o.nome}${unico(minhasOfertas().map(x => x.trilha)).length > 1 ? ' · ' + S.trilhas[o.trilha].nome : ''}`, 'livro', 0, o.cor])];
const MENU = {
  aluno: () => [
    ['inicio', 'Início', 'inicio'],
    ['=', 'Estudos'], ['disciplinas', 'Disciplinas', 'livro'], ['agenda', 'Agenda', 'agenda'],
    ['avaliacoes', 'Provas e listas', 'prova', S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && situacao(a) === 'aberta' && !resp(a, euId())).length],
    ['revisar', 'Revisar meus erros', 'revisar'], ['duvidas', 'Minhas dúvidas', 'duvida', (S.duvidas || []).filter(d => d.aluno === euId() && d.status === 'respondida' && !d.lidaAluno).length],
    ['=', 'Vida escolar'], ['boletim', 'Boletim', 'boletim'], ['termos', 'Termos', 'arquivo', (typeof tePend === 'function' ? tePend(eu()) : 0)],
    ['faltas', 'Faltas', 'falta', S.faltas.filter(f => f.aluno === euId() && !f.just && !f.dispensa && S.aulas[f.aula] && !S.ofertas[S.aulas[f.aula].of]?.encerrada).length],
    ['mensagens', 'Mensagens', 'recado', mensagensDoAluno().filter(m => !m.lidos.includes(euId())).length],
    ['contato', 'Falar com a equipe', 'email'],
  ],
  prof: () => [
    ['inicio', 'Início', 'inicio'], ...menuOfertas(),
    ['=', 'Trabalho'], ['agenda', 'Agenda de aulas', 'agenda'], ['avaliacoes', 'Provas e listas', 'prova'], ['correcao', 'Correção', 'caneta', contaFila()],
    ['banco', 'Banco de questões', 'banco'], ['duvidas', 'Dúvidas dos alunos', 'duvida', duvidasAbertas().length],
    ['=', 'Turma'], ['frequencia', 'Frequência', 'presenca', justsPendentes(minhasOfertas()).length],
    ['contato', 'Solicitações dos alunos', 'email'],
  ],
  monitor: () => [
    ['inicio', 'Início', 'inicio'], ...menuOfertas(),
    ['=', 'Trabalho'], ['correcao', 'Correção', 'caneta', contaFila()], ['duvidas', 'Dúvidas dos alunos', 'duvida', duvidasAbertas().length],
    ['avaliacoes', 'Provas e listas', 'prova'], ['agenda', 'Agenda de aulas', 'agenda'], ['banco', 'Banco de questões', 'banco'],
    ['atividades', 'Minhas atividades', 'historico'],
    ['contato', 'Solicitações dos alunos', 'email'],
  ],
  coord: () => [
    ['inicio', 'Início', 'inicio'],
    ['=', 'Pessoas'], ['alunos', 'Alunos', 'pessoas'], ['acompanhamento', 'Acompanhamento', 'coracao', (S.casos || []).filter(c => c.status !== 'encerrado' && minhasTrilhas().includes(S.pessoas[c.aluno]?.trilha) && c.retorno <= HOJE).length],
    ['equipe', 'Professores e monitores', 'equipe'], ['substituicoes', 'Substituições', 'troca', (S.substituicoes || []).filter(x => x.status === 'aberta' && minhasTrilhas().includes(x.trilha)).length],
    ['=', 'Turma'], ['frequencia', 'Frequência', 'presenca', justsPendentes(minhasOfertas()).length],
    ['=', 'Curso'], ['agenda', 'Agenda da trilha', 'agenda'], ['avaliacoes', 'Provas e listas', 'prova'], ['correcao', 'Correção', 'caneta'], ['notas', 'Notas', 'boletim'],
    ['banco', 'Banco de questões', 'banco'], ['certificados', 'Certificados', 'certificado'],
    ['=', 'Comunicação'], ['mensagens', 'Mensagens', 'recado'],
    ['contato', 'Solicitações dos alunos', 'email'],
  ],
  admin: () => [
    ['inicio', 'Início', 'inicio'], ['trilhas', 'Trilhas', 'trilha'], ['pessoas', 'Pessoas', 'pessoas'], ['catalogo', 'Catálogo de disciplinas', 'catalogo'],
    ['pedidos', 'Pedidos de questão', 'pedido', S.pedidos.filter(p => p.status === 'pendente').length],
    ['=', 'Matrículas'], ['termos', 'Termos dos alunos', 'arquivo', (typeof teContar === 'function' ? teContar('analise') : 0)], ['importar', 'Importar alunos', 'importar'], ['migrar', 'Mudar de trilha', 'mudar'], ['encerrar-ano', 'Encerrar o ano', 'fechar'],
    ['=', 'Acompanhar'], ['avaliacoes', 'Provas e listas', 'prova'], ['notas', 'Notas', 'boletim'], ['frequencia', 'Frequência', 'presenca', justsPendentes(minhasOfertas()).length],
    ['agenda', 'Agenda', 'agenda'], ['banco', 'Banco de questões', 'banco'], ['mensagens', 'Mensagens', 'recado'],
    ['=', 'Controle'], ['ano-letivo', 'Ano letivo', 'calendario'], ['papeis', 'Papéis e permissões', 'chave'], ['privacidade', 'Privacidade e dados', 'escudo'],
    ['configuracoes', 'Configurações', 'config'], ['ver-como', 'Visualizar como', 'olho'], ['log', 'Registro de ações', 'historico'],
    ['contato', 'Solicitações dos alunos', 'email'],
  ],
};
const duvidasAbertas = () => (S.duvidas || []).filter(d => d.status === 'aberta' && minhasOfertasIds().includes(d.of));
/* Telas que não têm item próprio acendem o item "pai" no menu. As telas acrescentam aqui. */
const PAI = {
  disciplina: 'disciplinas', aula: 'agenda', chamada: 'agenda', prova: 'avaliacoes', enviada: 'avaliacoes', resultado: 'boletim', justificar: 'faltas', mensagem: 'mensagens',
  duvida: 'duvidas', montar: 'avaliacoes', 'nova-prova': 'avaliacoes', previa: 'avaliacoes', respostas: 'avaliacoes', estatisticas: 'avaliacoes', corrigir: 'correcao',
  questao: 'banco', 'nova-questao': 'banco', trilha: 'trilhas', 'nova-trilha': 'trilhas', 'nova-pessoa': 'pessoas', caso: 'acompanhamento', 'nova-mensagem': 'mensagens', aluno: 'frequencia',
};

function menuHTML(rota) {
  const inteiro = [rota.nome, ...rota.params].join('/');
  const pai = rota.nome === 'pessoa' ? (papel() === 'admin' ? 'pessoas' : papel() === 'coord' ? (S.pessoas[rota.params[0]]?.trilha ? 'alunos' : 'equipe') : '') : PAI[rota.nome];
  const ativo = id => false && id === inteiro || (id === rota.nome && !id.includes('/')) || inteiro.startsWith(id + '/') || (id === pai && !MENU[papel()]().some(([x]) => x === inteiro || inteiro.startsWith(x + '/') && x.includes('/')));
  const grupos = []; let g = {titulo: '', itens: []};
  for (const item of MENU[papel()]()) { if (item[0] === '=') { if (g.itens.length || g.titulo) grupos.push(g); g = {titulo: item[1], itens: []}; } else g.itens.push(item); }
  grupos.push(g);
  return `<nav class="menu-lateral" aria-label="Menu">${grupos.map(gr => `<div class="menu-grupo">${gr.titulo ? `<p class="barra-rotulo menu-grupo-titulo">${gr.titulo}</p>` : ''}<ul class="menu-itens" role="list">${gr.itens.map(([id, rot, icone, n, cor]) => { return `<li><a class="menu-link nav-item" href="#/${id}" data-nome="${esc(rot)}">${cor ? `<span class="menu-cor cor-${cor}" style="background:var(--cor)" aria-hidden="true"></span>` : ico(icone || 'seta', 18)}<span class="menu-texto" title="${esc(rot)}">${esc(rot)}</span>${n ? `<span class="menu-numero">${n}<span class="so-leitor"> pendentes</span></span>` : ''}</a></li>`; }).join('')}</ul></div>`).join('')}</nav>`;
}
const PAPEL_CURTO = {aluno: 'Aluno', monitor: 'Monitor', prof: 'Professor', coord: 'Coordenação', admin: 'Administração'};
const escopoTxt = (p, pap) => pap === 'aluno' ? trilhaNome(S.pessoas[p].trilha)
  : pap === 'admin' ? 'Todas as trilhas' : pap === 'coord' ? trilhasDeQuemCoordena(p).map(t => S.trilhas[t].nome).join(', ') || 'Sem trilha'
  : Object.values(S.ofertas).filter(o => !o.encerrada && o[pap === 'prof' ? 'prof' : 'monitor'] === p).map(o => `${o.nome} (${S.trilhas[o.trilha].nome})`).join(', ') || 'Nenhuma disciplina ainda';
const temaAtual = () => document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro';

function barraHTML(rota) {
  const n = naoLidas(), varios = eu().papeis.length > 1;
  const marca = `<a class="barra-marca" href="#/inicio"><img src="tema/logo-nes.svg" alt="" width="36" height="36"><span>NES${papel() === 'admin' ? ' Admin' : ''}<small>Olimpo · Semana ${SEMANA_ATUAL} de 36</small></span></a>`;
  const ferr = `<ul class="menu-itens menu-ferramentas" role="list">
      <li><button type="button" class="menu-link nav-item" data-ac="busca" data-nome="Buscar" aria-label="Buscar (Ctrl+K)">${ico('busca', 18)}<span class="menu-texto">Buscar</span><kbd class="menu-kbd">Ctrl K</kbd></button></li>
      <li><a class="menu-link nav-item" href="#/notificacoes" data-nome="Notificações">${ico('sino', 18)}<span class="menu-texto">Notificações</span>${n ? `<span class="menu-numero">${n}<span class="so-leitor"> novas</span></span>` : ''}</a></li></ul>`;
  return `<aside id="sidebar">
    <div><div class="barra-topo barra-fio">${marca}<button type="button" class="barra-botao" data-ac="recolher" aria-label="Recolher ou abrir o menu" title="Recolher o menu">${ico('recolher')}</button></div>${ferr}${menuHTML(rota)}</div>
    <div class="menu-pe barra-conta">
      <div class="relativo menu-conta-caixa"><button type="button" class="menu-link menu-conta" data-ac="perfil" data-nome="${esc(eu().nome)}" aria-expanded="false" aria-label="${varios ? 'Conta e troca de perfil. ' : 'Minha conta. '}Agora: ${esc(eu().nome)}, ${PAPEL_CURTO[papel()]}">${retrato(euId())}<span class="menu-texto menu-conta-txt"><strong>${esc(eu().nome.split(' ')[0])}</strong><small>${PAPEL_CURTO[papel()]}</small></span>${varios ? ico('troca', 16) : ico('seta', 16)}</button><div class="flutua flutua-lateral" id="p-perfil" hidden></div></div>
      <button type="button" class="menu-link nav-item menu-tema" data-ac="tema" data-nome="${temaAtual() === 'escuro' ? 'Tema claro' : 'Tema escuro'}" aria-label="${temaAtual() === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}">${ico(temaAtual() === 'escuro' ? 'sol' : 'lua', 18)}</button>
    </div></aside>`;
}
const BARRA_ALUNO = [['inicio', 'Início', 'inicio'], ['disciplinas', 'Disciplinas', 'livro'], ['avaliacoes', 'Provas', 'prova'], ['boletim', 'Boletim', 'boletim'], ['faltas', 'Faltas', 'falta']];
function cascaHTML(rota, t) {
  const vc = S.sessao.verComo ? `<div class="faixa-visualizar" role="status"><span>Você está vendo o site como <strong>${esc(eu().nome)}</strong> (${PAPEL_CURTO[papel()]}). Nada do que você fizer aqui fica no nome dele.</span><button type="button" class="faixa-visualizar-botao" data-ac="sair-ver-como">Voltar ao admin</button></div>` : '';
  const menuAluno = papel() === 'aluno' ? MENU.aluno() : [];
  const baixo = papel() === 'aluno' ? `<nav class="barra-baixo" aria-label="Atalhos">${BARRA_ALUNO.map(([id, rot, ic]) => { const n = menuAluno.find(m => m[0] === id)?.[3]; return `<a href="#/${id}" ${id === rota.nome || PAI[rota.nome] === id ? 'aria-current="page"' : ''}>${ico(ic, 22)}${rot}${n ? `<span class="menu-numero">${n}</span>` : ''}</a>`; }).join('')}</nav>` : '';
  const celular = `<div class="cabecalho-celular"><a class="barra-marca" href="#/inicio"><img src="tema/logo-nes.svg" alt="" width="32" height="32"><span>NES</span></a><button type="button" class="barra-botao" data-ac="menu" aria-label="Abrir o menu" aria-expanded="false" aria-controls="sidebar">${ico('menu', 22)}</button></div>`;
  return `${celular}<div class="moldura">${barraHTML(rota)}<div class="area">${vc}<main class="conteudo" id="conteudo">${t.html(rota.params)}</main></div></div>${baixo}`;
}
const semAcesso = {titulo: 'Página indisponível', html: () => `<div class="estreita pilha-g">${cab('Esta página não faz parte deste perfil', {sub: 'Talvez ela exista em outro perfil seu. Use o botão do seu nome, no alto da tela, para trocar de perfil.'})}<div class="acoes">${btn('Ir para o início', {href: '#/inicio', tipo: 'principal'})}${btn('Ver todas as telas', {href: '#/mapa'})}</div></div>`};

/* Faixa da demonstração: quem está usando, o mapa, o guia e o recomeço. Não faz parte do site. */
const PERSONAS = [
  ['lucas', 'aluno', 'Lucas Andrade · aluno (PETI 3 Regular)'], ['julia', 'aluno', 'Júlia Prado · aluna (PETI 3 Avançado)'], ['ravi', 'aluno', 'Ravi Correia · aluno (Pré-PETI)'],
  ['julia', 'monitor', 'Júlia Prado · monitora'], ['caio', 'monitor', 'Caio Meireles · monitor'],
  ['helena', 'prof', 'Helena Duarte · professora'], ['renato', 'prof', 'Renato Lemos · professor'], ['paulo', 'prof', 'Paulo Viana · professor'],
  ['paulo', 'coord', 'Paulo Viana · coordenação (PETI 3 Regular)'], ['marta', 'coord', 'Marta Siqueira · coordenação'],
  ['sonia', 'admin', 'Sônia Ribeiro · administração'],
];
function demoHTML() {
  const atual = S.sessao ? `${S.sessao.pessoa}.${S.sessao.papel}` : '';
  return `<div class="faixa-demo" role="region" aria-label="Demonstração"><strong>Protótipo 7</strong><label>Entrar como <select data-muda="persona"><option value="">Escolha uma pessoa</option>${PERSONAS.map(([p, pap, t]) => `<option value="${p}.${pap}" ${atual === `${p}.${pap}` ? 'selected' : ''}>${t}</option>`).join('')}</select></label><span class="fim"><a href="#/mapa">Ver todas as telas</a><a href="#/guia">Guia visual</a><button type="button" data-ac="recomecar">Recomeçar</button></span></div>`;
}

let ultimaRota = '';
function desenhar() {
  const rota = rotaAtual(), chave = location.hash;
  if (!S.sessao && !TELAS['livre/' + rota.nome]) { location.replace('#/entrar'); return; }
  const t = acharTela(rota.nome) || semAcesso, mudou = chave !== ultimaRota, y = scrollY;
  let html;
  _campoN = 0;
  try { html = t.cheia || !S.sessao ? t.html(rota.params) : cascaHTML(rota, t); }
  catch (e) { console.error('Erro ao desenhar a tela', chave, e); html = S.sessao ? cascaHTML(rota, semAcesso) : semAcesso.html(); }
  $('#app').innerHTML = html;
  $('#demo').innerHTML = demoHTML();
  document.body.dataset.papel = S.sessao?.papel || '';
  document.title = `${t.titulo} · Olimpo`;
  ultimaRota = chave;
  if (mudou) { fecharJanela?.(null); $('#conteudo')?.classList.add('entra'); scrollTo(0, 0); $('#app h1')?.focus({preventScroll: true}); } else scrollTo(0, y);
  if ($('#calendario') && typeof iniciarCalendario === 'function') iniciarCalendario($('#app'));
  try { t.depois?.(rota.params); } catch (e) { console.error('Erro depois de desenhar', chave, e); }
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

/* ---------- Ações da moldura ---------- */
function fecharFlutuantes(menos) { for (const f of $$('.flutua')) if (f !== menos && !f.hidden) { f.hidden = true; f.previousElementSibling?.setAttribute('aria-expanded', 'false'); } }
function alternarFlutuante(id, html) {
  const f = $(id), abre = f.hidden; fecharFlutuantes();
  if (abre) { f.innerHTML = html; f.hidden = false; f.previousElementSibling.setAttribute('aria-expanded', 'true'); }
}
function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem('tema', t); } catch (e) { console.warn('Não deu para guardar o tema.', e); }
}
ACOES.tema = () => { aplicarTema(temaAtual() === 'escuro' ? 'claro' : 'escuro'); desenhar(); };
/* Menu recolhido: ao passar o mouse (ou focar) num ícone, uma caixa à direita diz o que ele é. */
(() => {
  let dica = null;
  const esconder = () => { if (dica) dica.hidden = true; };
  const mostrar = alvo => {
    if (!document.documentElement.classList.contains('menu-recolhido')) return esconder();
    const el = alvo.closest('#sidebar [data-nome], #sidebar .barra-botao');
    if (!el) return esconder();
    const nome = el.dataset.nome || 'Abrir o menu';
    if (!dica) { dica = document.createElement('div'); dica.className = 'menu-dica'; dica.setAttribute('role', 'presentation'); document.body.appendChild(dica); }
    dica.textContent = nome; dica.hidden = false;
    const r = el.getBoundingClientRect();
    dica.style.left = `${r.right + 10}px`; dica.style.top = `${r.top + r.height / 2}px`;
  };
  document.addEventListener('mouseover', e => mostrar(e.target));
  document.addEventListener('focusin', e => mostrar(e.target));
  document.addEventListener('mouseout', e => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('#sidebar')) esconder(); });
  document.addEventListener('focusout', esconder);
  document.addEventListener('click', esconder);
})();
ACOES.recolher = () => { document.documentElement.classList.toggle('menu-recolhido'); try { localStorage.setItem('menuRecolhido', document.documentElement.classList.contains('menu-recolhido') ? '1' : '0'); } catch (e) { console.warn(e); } };
ACOES.menu = (d, b) => { const m = $('#sidebar'); m.classList.toggle('aberto'); b.setAttribute('aria-expanded', m.classList.contains('aberto')); };
ACOES.sair = async () => { if (await confirmar('Sair do Olimpo?', 'Você volta para a tela de entrada.', 'Sair')) { S.sessao = null; salvar(); ir('#/entrar'); } };
ACOES.recomecar = async () => { if (await confirmar('Recomeçar a demonstração?', 'Tudo o que você fez neste navegador some, e o curso volta ao dia 11/05/2027, às 13h52.', 'Recomeçar', {perigo: true})) { localStorage.removeItem(CHAVE); S = estadoNovo(); salvar(); ultimaRota = ''; ir('#/entrar'); avisar('A demonstração voltou ao começo.'); } };
ACOES['sair-ver-como'] = () => { registrar('Visualizar como', `Saiu da visualização como ${eu().nome}`); const v = S.sessao.verComo; S.sessao = {pessoa: v.pessoa, papel: v.papel}; salvar(); ultimaRota = ''; ir(v.volta || '#/ver-como'); };
MUDA.persona = v => { if (!v) return; const [p, pap] = v.split('.'); entrarComo(p, pap); avisar(`Agora você é ${S.pessoas[p].nome} (${PAPEL_CURTO[pap]}).`); };
MUDA.trilha = v => { S.ui.trilha = v; refazer(); };
ACOES.sino = () => {
  const v = minhasNotifs().slice(0, 6);
  alternarFlutuante('#p-sino', `<div class="flutua-titulo"><strong>Notificações</strong>${naoLidas() ? '<button type="button" class="link menor" data-ac="ler-todas">Marcar todas como lidas</button>' : ''}</div>${v.length ? `<ul class="lista-itens">${v.map(n => `<li class="clicavel"><div><a class="clicavel-alvo link-discreto" href="${n.link}" data-ac="abrir-notif" data-id="${n.id}"><strong>${n.lida ? '' : '<span class="so-leitor">Nova: </span>'}${esc(n.titulo)}</strong></a><p class="menor texto-suave">${esc(n.txt)} · ${quando(n.data, n.hora).toLowerCase()}</p></div>${n.lida ? '' : selo('nova', 'destaque')}</li>`).join('')}</ul>` : '<p class="menor texto-suave">Nenhuma notificação.</p>'}<p class="menor" style="padding:12px 8px 4px">${link('Ver todas as notificações', '#/notificacoes')}</p>`);
};
ACOES['abrir-notif'] = d => { const n = S.notifs.find(x => x.id === d.id); if (n) { n.lida = true; salvar(); ir(n.link); } };
ACOES['ler-todas'] = () => { minhasNotifs().forEach(n => { n.lida = true; }); refazer(); avisar('Todas as notificações foram marcadas como lidas.'); };
ACOES.perfil = () => {
  const p = eu(), outros = p.papeis.filter(x => x !== papel());
  alternarFlutuante('#p-perfil', `<div class="flutua-titulo"><div class="linha">${retrato(euId())}<div><strong>${esc(p.nome)}</strong><p class="menor texto-suave">${PAPEL_CURTO[papel()]} · ${esc(escopoTxt(euId(), papel()))}</p></div></div></div>${outros.length ? `<p class="rotulo" style="padding:4px 8px">Trocar de perfil</p><ul class="lista-itens">${outros.map(x => `<li class="clicavel"><div><a class="clicavel-alvo link-discreto" href="#/inicio" data-ac="trocar-papel" data-papel="${x}"><strong>${PAPEL_CURTO[x]}</strong></a><p class="menor texto-suave">${esc(escopoTxt(euId(), x))}</p></div>${ico('seta', 16)}</li>`).join('')}</ul>` : ''}<ul class="lista-itens"><li class="clicavel"><div><a class="clicavel-alvo link-discreto" href="#/conta"><strong>Minha conta</strong></a><p class="menor texto-suave">Dados, senha e avisos</p></div></li><li class="clicavel"><div><a class="clicavel-alvo link-discreto" href="#/ajuda"><strong>Ajuda</strong></a></div></li><li class="clicavel"><div><button type="button" class="clicavel-alvo link-discreto botao-linha" data-ac="sair"><strong>Sair</strong></button></div></li></ul>`);
};
ACOES['trocar-papel'] = d => { S.sessao.papel = d.papel; S.ui = {trilha: ''}; salvar(); ultimaRota = ''; ir('#/inicio'); avisar(`Agora você está como ${PAPEL_CURTO[d.papel]}.`); };

/* ---------- Busca rápida (Ctrl+K): acha e leva direto, só ao que o papel pode abrir ---------- */
const BUSCA_FONTES = [];   // as telas acrescentam fontes: () => [{t, sub, ir, tipo}]
function indiceBusca() {
  const v = [];
  for (const [id, rot, , , ] of MENU[papel()]()) if (id !== '=') v.push({t: rot, sub: 'Página', ir: `#/${id}`, tipo: 'Página'});
  for (const o of minhasOfertas({todas: true})) v.push({t: o.nome, sub: S.trilhas[o.trilha].nome, ir: `#/disciplina/${o.id}`, tipo: 'Disciplina'});
  for (const a of S.avaliacoes.filter(a => minhasOfertasIds({todas: true}).includes(a.of) && !(papel() === 'aluno' && a.rascunho))) v.push({t: a.titulo, sub: `${TIPO[a.tipo]} · ${of(a.of).nome}`, ir: papel() === 'aluno' ? (a.gabarito ? `#/resultado/${a.id}` : `#/prova/${a.id}`) : ['rascunho', 'agendada'].includes(situacao(a)) ? `#/montar/${a.id}` : `#/respostas/${a.id}`, tipo: 'Prova'});
  /* Versão 1 da busca: páginas, disciplinas, avaliações e pessoas, sempre só o que o papel pode abrir. Aulas, dúvidas, casos e mensagens ficam para depois. */
  if (papel() !== 'aluno') for (const p of (ehGestao() ? Object.values(S.pessoas).filter(p => p.ativo && podeAbrirFicha(p)) : meusAlunos())) v.push({t: p.nome, sub: p.trilha ? trilhaNome(p.trilha) : p.papeis.map(x => PAPEL_CURTO[x]).join(', '), ir: ehGestao() ? `#/pessoa/${p.id}` : `#/aluno/${p.id}`, tipo: 'Pessoa'});
  return v.filter(x => existeRota(x.ir));
}
function buscar(q, max = 30) {
  const t = semAcento(q.trim()); if (!t) return [];
  const partes = t.split(/\s+/);
  return indiceBusca().filter(x => { const alvo = semAcento(`${x.t} ${x.sub} ${x.tipo}`); return partes.every(p => alvo.includes(p)); })
    .sort((a, b) => (semAcento(a.t).startsWith(t) ? 0 : 1) - (semAcento(b.t).startsWith(t) ? 0 : 1)).slice(0, max);
}
const resultadoHTML = v => v.length ? `<ul class="busca-resultados">${v.map((x, i) => `<li><a href="${x.ir}" data-ac="ir-busca" data-ir="${x.ir}"${i === 0 ? ' class="marcado"' : ''}><span>${esc(x.t)}<span class="menor texto-suave"> · ${esc(x.sub)}</span></span><span class="menor texto-suave">${x.tipo}</span></a></li>`).join('')}</ul>` : '';
ACOES.busca = async () => {
  const r = await janela({titulo: 'Buscar', largo: true, ok: 'Ver todos os resultados', corpo: `<div class="campo"><label for="busca-rapida">O que você procura?</label><input id="busca-rapida" name="q" type="search" autocomplete="off" placeholder="${papel() === 'aluno' ? 'Ex.: Lista 3, Geometria' : 'Ex.: Bruna, Lista 2, Geometria'}"></div><div id="busca-res"><p class="menor texto-suave">Digite pelo menos duas letras. Enter abre o primeiro resultado.</p></div>`,
    aoAbrir: f => {
      const i = $('#busca-rapida', f), res = $('#busca-res', f);
      i.addEventListener('input', () => { const v = buscar(i.value, 12); res.innerHTML = i.value.trim().length < 2 ? '<p class="menor texto-suave">Digite pelo menos duas letras.</p>' : v.length ? resultadoHTML(v) : '<p class="menor texto-suave">Nada encontrado. Tente outra palavra.</p>'; });
      i.addEventListener('keydown', e => {
        const ls = $$('.busca-resultados a', res); if (!ls.length) return;
        const k = ls.findIndex(a => a.classList.contains('marcado'));
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ls[k]?.classList.remove('marcado'); ls[(k + (e.key === 'ArrowDown' ? 1 : -1) + ls.length) % ls.length].classList.add('marcado'); }
        if (e.key === 'Enter' && k >= 0 && i.value.trim().length >= 2) { e.preventDefault(); const h = ls[k].dataset.ir; fecharJanela?.(null); ir(h); }
      });
    }});
  if (r?.q) ir(`#/busca/${encodeURIComponent(r.q)}`);
};
ACOES['ir-busca'] = d => { fecharJanela?.(null); ir(d.ir); };

/* ---------- Um ouvinte só para a página toda ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ac]');
  if (b) { e.preventDefault(); const f = ACOES[b.dataset.ac]; if (f) f(b.dataset, b); else console.error('Ação sem código:', b.dataset.ac); if (!b.closest('.flutua') && !['sino', 'perfil'].includes(b.dataset.ac)) fecharFlutuantes(); return; }
  if (!e.target.closest('.flutua') || e.target.closest('.flutua a')) fecharFlutuantes();
  if (e.target.closest('#sidebar a')) $('#sidebar')?.classList.remove('aberto');
});
document.addEventListener('change', e => {
  if (e.target.type === 'file') { const n = e.target.closest('.arquivo-campo')?.querySelector('.nome-arquivo'); if (n) n.textContent = [...e.target.files].map(f => f.name).join(', ') || 'Nenhum arquivo escolhido'; }
  const m = e.target.dataset?.muda; if (m) { if (MUDA[m]) MUDA[m](e.target.value, e.target.dataset, e.target); else console.error('Mudança sem código:', m); }
});
document.addEventListener('submit', e => {
  const n = e.target.dataset?.envia; if (!n) return;
  e.preventDefault();
  if (!ENVIA[n]) { console.error('Envio sem código:', n); return; }
  const fd = new FormData(e.target), dados = {};
  for (const k of new Set(fd.keys())) { const v = fd.getAll(k).map(x => x instanceof File ? x.name : x); dados[k] = v.length > 1 ? v : v[0]; }
  ENVIA[n](dados, e.target);
});
/* Filtro na hora: <input data-filtra> esconde os itens [data-busca] da mesma tela que não batem. */
document.addEventListener('input', e => {
  if (!('filtra' in (e.target.dataset || {}))) return;
  const q = semAcento(e.target.value.trim()), raiz = e.target.closest('dialog') || $('#app'); let n = 0;
  for (const l of $$('[data-busca]', raiz)) { const v = semAcento(l.dataset.busca).includes(q); l.hidden = !v; n += v; }
  const s = $('.sem-resultado', raiz); if (s) s.hidden = n > 0;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { fecharFlutuantes(); $('#sidebar')?.classList.remove('aberto'); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S?.sessao && !$('#dlg').open) { e.preventDefault(); ACOES.busca(); }
});
addEventListener('hashchange', desenhar);

/* ---------- Mapa de telas ----------
   Cada arquivo de telas registra as suas: MAPA.push({grupo: 'Aluno', quem: ['lucas', 'aluno'], telas: [['inicio', 'Início'], ...]}).
   quem: null para as telas sem login. A rota pode usar uma função, para achar um id que só existe depois. */
const MAPA = [];
