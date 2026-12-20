/* Olimpo · protótipo 7 · área Aluno.
   O aluno tem de 12 a 17 anos, estuda muitas vezes pelo celular e com internet fraca, e entra nas aulas pelo Meet à tarde.
   Por isso: o que tem prazo vem primeiro, cada coisa leva direto ao lugar certo, e nada se perde se a internet cair.
   Regras: o aluno só vê o que é dele (disciplinas da trilha, as próprias notas, e só depois de liberadas) e nunca
   vê dado de saúde. Todo nome global daqui começa com "al" (CONVENCOES.md). */

/* ---------- Dados a mais (só desta área) ---------- */
EXTRAS.push(s => {
  s.alRevisao = {};        // "Revisar meus erros": {aluno: {'av/q': {ok, em}}}
  s.alPedidosFicha = [];   // pedidos de correção da ficha, que vão para a coordenação
  /* Uma lista em PDF aberta agora, para mostrar o 3º modo de prova (envio de foto ou arquivo). */
  s.avaliacoes.push({id: 'geo-l3', of: 'geo', tipo: 'lista', titulo: 'Lista 3 · Semelhança', modo: 'pdf', pdf: 'lista-3-semelhanca.pdf', ini: '2027-05-10T08:00', fim: '2027-05-14T23:59', itens: [], gabarito: false});
  s.respostas['geo-l3'] = {};
  for (const a of ['ana', 'pedro', 'clara']) s.respostas['geo-l3'][a] = {em: '2027-05-10', hora: '19:40', corrPor: null, arquivo: `${a}-geo-l3.pdf`, nota: null, coment: '', itens: {}};
  /* Lucas começou a Lista 3 de Álgebra ontem à noite: a resposta ficou guardada. */
  (s.andamento['alg-l3'] ||= {}).lucas = {r: {A6: {alt: 3}}, i: 1, salvoEm: 'segunda, 10/05, às 21h30'};
});

/* ---------- Contas do aluno ---------- */
const alMe = () => euId();
const alAvs = () => S.avaliacoes.filter(a => !a.rascunho && minhasOfertasIds().includes(a.of));
const alAnteriores = () => ofertasAnteriores();
const alPodeVer = id => minhasOfertasIds().includes(id) || alAnteriores().some(o => o.id === id);
const alPrazo = (av, aluno = alMe()) => (S.prazos || []).find(p => p.aluno === aluno && p.av === av.id) || null;
const alJanela = av => { const p = alPrazo(av); return {ini: p ? p.ini : av.ini, fim: p ? p.fim : av.fim, especial: p}; };
const alJanelaTxt = j => j.ini.slice(0, 10) === j.fim.slice(0, 10) ? `${quandoDT(j.ini)} às ${hr(j.fim.slice(11))}` : `de ${quandoDT(j.ini).toLowerCase()} até ${quandoDT(j.fim).toLowerCase()}`;
/* Situação da prova para o aluno (leva em conta o horário especial dele). */
function alSit(av) {
  const r = resp(av, alMe()), j = alJanela(av), n = agoraDT();
  if (av.gabarito) return r ? 'corrigida' : 'perdida';
  if (r) return n <= j.fim ? 'entregue' : 'correcao';
  if (n < j.ini) return 'proxima';
  return n <= j.fim ? 'aberta' : 'perdida';
}
const alDiasAte = av => difDias(HOJE, alJanela(av).fim.slice(0, 10));
function alSeloAv(av) {
  const s = alSit(av);
  if (s === 'aberta') { const d = alDiasAte(av); return selo(`Aberta · ${faltaTxt(alJanela(av).fim)}`, d <= 1 ? 'erro' : d <= 3 ? 'atencao' : 'ok'); }
  return {proxima: selo(`Abre ${quandoDT(alJanela(av).ini).toLowerCase()}`), entregue: selo('Entregue', 'ok'), correcao: selo('Em correção', 'atencao'), corrigida: selo('Corrigida', 'ok'), perdida: selo('Não entregue', 'erro')}[s];
}
const alLinkAv = av => ['aberta', 'proxima'].includes(alSit(av)) ? `#/prova/${av.id}` : `#/resultado/${av.id}`;
const alPrazoTxt = av => { const j = alJanela(av); return av.tipo === 'simulado' ? alJanelaTxt(j) : `até ${quandoDT(j.fim).toLowerCase()}`; };
const alAbertas = () => alAvs().filter(a => alSit(a) === 'aberta').sort((a, b) => alJanela(a).fim.localeCompare(alJanela(b).fim));
const alRascunho = id => S.andamento[id]?.[alMe()];
const alAnd = id => ((S.andamento[id] ||= {})[alMe()] ||= {r: {}, i: 0});
const alFeita = r => !!r && (r.alt != null || !!r.txt?.trim() || !!r.foto);
const alContaFeitas = (av, and) => av.itens.filter(i => alFeita(and?.r?.[i.q])).length;

/* Aulas */
const alProxAula = () => minhasOfertas().map(o => proximaAula(o.id)).filter(Boolean).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini))[0];
const alMinPara = a => (new Date(`${a.data}T${a.ini}:00`).getTime() - relogio()) / 6e4;
const alPodeEntrar = a => !a.cancelada && alMinPara(a) <= 10 && new Date(`${a.data}T${a.fim}:00`).getTime() > relogio();
const alPresente = a => S.presentes.includes(`${alMe()}|${a.id}`);
const alSemLink = a => SEM_LINK.has(a.of);
const AL_DIAS = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];
const alHorarios = o => (o.slots || []).map(([d, i, f]) => `${AL_DIAS[d]}, ${hr(i)} às ${hr(f)}`).join(' e ');
function alBotaoAula(a, {destaque = false} = {}) {
  if (a.cancelada || aulaPassou(a)) return '';
  if (alPresente(a)) return `${selo('Presença registrada', 'ok')}${btn('Voltar ao Meet', {ac: 'al-entrar-aula', dados: {id: a.id}, icone: 'video'})}`;
  if (alSemLink(a)) return `<span class="menor">O link do Meet ainda não foi colocado. Você recebe um aviso quando ele chegar.</span>`;
  if (alPodeEntrar(a)) return btn('Entrar na aula', {ac: 'al-entrar-aula', dados: {id: a.id}, tipo: destaque ? 'destaque' : 'principal', icone: 'video'});
  return destaque ? btn('Ver a aula e os materiais', {href: `#/aula/${a.id}`, tipo: 'destaque'}) : `<span class="menor texto-suave">O botão "Entrar na aula" aparece 10 minutos antes de começar.</span>`;
}
function alSeloAula(a) {
  if (a.cancelada) return selo('Não houve aula');
  if (aulaAgora(a)) return selo('Agora', 'destaque');
  if (!aulaPassou(a)) return a.data === HOJE ? selo('Hoje', 'destaque') : '';
  const f = faltaDe(alMe(), a.id);
  if (!f) return selo('Presente', 'ok');
  return f.just?.status === 'aceita' ? selo('Falta abonada', 'ok') : selo('Você faltou', 'erro');
}

/* Faltas */
const AL_JUST = {analise: ['Em análise', 'atencao'], aceita: ['Aceita: não conta como falta', 'ok'], recusada: ['Não aceita', 'erro']};
const alPrazoJust = f => somaDias(S.aulas[f.aula].data, S.config?.prazoJustificarDias ?? 7);
const alOfDaFalta = f => of(S.aulas[f.aula].of);
const alPodeJustificar = f => !f.just && HOJE <= alPrazoJust(f) && !alOfDaFalta(f).encerrada;
const alMinhasFaltas = () => S.faltas.filter(f => f.aluno === alMe() && S.aulas[f.aula]).sort((a, b) => S.aulas[b.aula].data.localeCompare(S.aulas[a.aula].data));
function alSeloFalta(f) {
  if (f.just) return selo(...AL_JUST[f.just.status]);
  if (alPodeJustificar(f)) return selo(`Justifique até ${dm(alPrazoJust(f))}`, 'atencao');
  return selo(f.dispensa ? 'Sem justificativa' : 'Prazo encerrado', f.dispensa ? '' : 'erro');
}

/* Dúvidas, olimpíadas, mensagens */
const alDuvidas = () => (S.duvidas || []).filter(d => d.aluno === alMe()).sort((a, b) => (b.em + b.hora).localeCompare(a.em + a.hora));
const AL_DUV = {aberta: ['Esperando resposta', 'atencao'], respondida: ['Respondida', 'destaque'], resolvida: ['Resolvida', 'ok']};
const alSeloDuvida = d => d.status === 'respondida' && !d.lidaAluno ? selo('Resposta nova', 'destaque') : selo(...AL_DUV[d.status]);
const alOlimpiadas = () => (S.olimpiadas || []).filter(o => o.trilhas?.includes(eu().trilha) || o.inscritos?.[alMe()]).sort((a, b) => a.data.localeCompare(b.data));
const alInsc = o => o.inscritos?.[alMe()] || null;
const alFaltaAut = o => { const i = alInsc(o); return !!(i && o.autorizacao && !i.autorizado); };
function alSeloOlimp(o) {
  const i = alInsc(o);
  if (o.resultado?.[alMe()]) return selo(esc(o.resultado[alMe()]), 'ok');
  if (i) return alFaltaAut(o) ? selo(i.autArquivo ? 'Autorização em conferência' : 'Falta a autorização', 'atencao') : selo('Inscrito', 'ok');
  if (o.data < HOJE) return selo('Não participou');
  return o.inscricaoAte >= HOJE ? selo(`Inscrições até ${dm(o.inscricaoAte)}`, 'destaque') : selo('Inscrição encerrada');
}
const alNaoLida = m => !m.lidos.includes(alMe());

/* Revisar: as questões que o aluno errou, nas provas já corrigidas */
function alErros() {
  const v = [];
  for (const av of S.avaliacoes.filter(a => a.gabarito && a.modo !== 'pdf' && minhasOfertasIds().includes(a.of))) {
    const r = resp(av, alMe()); if (!r) continue;
    for (const it of av.itens.filter(i => !i.anulada)) {
      const x = r.itens[it.q]; if (!x || (x.nota ?? 0) >= +it.valor) continue;
      const Q = S.questoes[it.q]; if (!Q) continue;
      v.push({k: `${av.id}/${it.q}`, av, it, Q, x, of: av.of, n: av.itens.indexOf(it) + 1});
    }
  }
  return v;
}
const alRev = () => ((S.alRevisao ||= {})[alMe()] ||= {});

/* Peças de tela desta área */
const alNaoAchou = (txt, volta = ['#/inicio', 'Voltar ao início']) => `<div class="estreita pilha-g">${cab('Não encontramos esta página', {sub: txt})}<div class="acoes">${btn(volta[1], {href: volta[0], tipo: 'principal'})}</div></div>`;
const alNum = n => String(n).replace('.', ',');
const alCodigo = (...p) => String(Math.floor(sorte(p.join('|')) * 9e5) + 1e5);
const alFala = (txt, quem, quando_, minha = false) => `<div class="fala${minha ? ' minha' : ''}"><p class="texto texto-do-aluno">${esc(txt)}</p><p class="menor texto-suave">${quem} · ${quando_}</p></div>`;
const alPapelNa = (p, ofId) => { const o = of(ofId); return o?.prof === p ? 'professor' : o?.monitor === p ? 'monitoria' : S.trilhas[o?.trilha]?.coord === p ? 'coordenação' : 'equipe'; };

/* ---------- Início: o que importa agora, sem encher a tela ---------- */
PENDENCIAS.aluno.push(() => {
  const v = [], me = alMe();
  for (const o of minhasOfertas()) if (emAlerta(me, o.id)) { const f = frequencia(me, o.id); v.push({nivel: 'erro', titulo: `Sua frequência em ${o.nome} está em ${f.pct}%`, txt: `O mínimo é ${FREQ_MIN()}%. Justifique as faltas que tiveram motivo e não perca as próximas aulas.`, link: '#/faltas', acao: 'Ver as faltas'}); }
  for (const av of alAbertas()) { const d = alDiasAte(av); v.push({nivel: d <= 1 ? 'erro' : d <= 3 ? 'atencao' : 'neutro', titulo: av.titulo, txt: `${of(av.of).nome} · entregue ${alPrazoTxt(av)} (${faltaTxt(alJanela(av).fim)})`, link: `#/prova/${av.id}`, acao: alRascunho(av.id) ? 'Continuar' : 'Fazer'}); }
  for (const f of alMinhasFaltas().filter(alPodeJustificar)) { const a = S.aulas[f.aula], d = difDias(HOJE, alPrazoJust(f)); v.push({nivel: d <= 1 ? 'erro' : 'atencao', titulo: `Justifique a falta de ${of(a.of).nome}`, txt: `Aula de ${quando(a.data, a.ini).toLowerCase()}. Dá para justificar até ${dm(alPrazoJust(f))}.`, link: `#/justificar/${f.id}`, acao: 'Justificar'}); }
  for (const o of alOlimpiadas().filter(o => alFaltaAut(o) && !alInsc(o).autArquivo && o.data >= HOJE)) v.push({nivel: 'atencao', titulo: `Falta a autorização do responsável: ${o.nome}`, txt: `Sem ela você não faz a prova de ${dm(o.data)}.`, link: `#/olimpiada/${o.id}`, acao: 'Enviar'});
  const falta = camposFaltando(eu());
  if (falta.length) v.push({nivel: 'atencao', titulo: `Sua ficha está sem: ${falta.join(', ')}`, txt: 'A coordenação precisa desses dados para a sua matrícula e para as olimpíadas.', link: '#/ficha', acao: 'Ver a ficha'});
  for (const d of alDuvidas().filter(d => d.status === 'respondida' && !d.lidaAluno)) v.push({nivel: 'neutro', titulo: `Sua dúvida foi respondida: ${d.titulo}`, txt: of(d.of)?.nome || '', link: `#/duvida/${d.id}`, acao: 'Ler a resposta'});
  for (const av of alAvs().filter(a => a.tipo === 'simulado' && alSit(a) === 'proxima' && difDias(HOJE, alJanela(a).ini.slice(0, 10)) <= 10)) v.push({nivel: 'neutro', titulo: `${av.titulo} está chegando`, txt: alJanelaTxt(alJanela(av)), link: `#/prova/${av.id}`, acao: 'Ver'});
  for (const p of (S.plantoes || []).filter(p => p.inscritos.includes(me) && p.data >= HOJE && difDias(HOJE, p.data) <= 2 && minhasOfertasIds().includes(p.of))) v.push({nivel: 'neutro', titulo: `Plantão de ${of(p.of).nome}: ${quando(p.data, p.ini).toLowerCase()}`, txt: p.tema, link: `#/disciplina/${p.of}/plantoes`, acao: 'Ver'});
  for (const o of alOlimpiadas().filter(o => !alInsc(o) && o.inscricaoAte >= HOJE && difDias(HOJE, o.inscricaoAte) <= 21)) v.push({nivel: 'neutro', titulo: `Inscrições abertas: ${o.nome}`, txt: `Até ${dm(o.inscricaoAte)}. A prova é ${quando(o.data).toLowerCase()}.`, link: `#/olimpiada/${o.id}`, acao: 'Ver'});
  for (const m of mensagensDoAluno().filter(m => !m.prioridade && alNaoLida(m))) v.push({nivel: 'neutro', titulo: `Mensagem da coordenação: ${m.titulo}`, link: `#/mensagem/${m.id}`, acao: 'Ler'});
  return v;
});

function alCartaoDisc(o, velha = false) {
  const me = alMe(), f = frequencia(me, o.id), m = media(me, o.id), a = velha ? null : proximaAula(o.id), n = velha ? 0 : alAbertas().filter(x => x.of === o.id).length;
  const corpo = velha
    ? `<p class="menor">Média final: <strong class="numero">${nota10(m)}</strong> · terminou em ${esc(o.final || '')}</p>`
    : `<p class="menor">${a ? `Próxima aula: <strong>${quando(a.data, a.ini).toLowerCase()}</strong>` : 'Sem aulas marcadas'}</p>${barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`})}<p class="menor">Média até agora: <strong class="numero">${nota10(m)}</strong></p>${n ? `<div class="linha-p">${selo(`${plural(n, 'prova aberta', 'provas abertas')}`, 'atencao')}</div>` : ''}`;
  return cartaoLink({ir: `#/disciplina/${o.id}`, titulo: esc(o.nome), txt: velha ? esc(trilhaNome(o.trilha)) : `${esc(nomeDe(o.prof))}${o.monitor ? ` · monitoria: ${esc(primeiroNome(o.monitor))}` : ''}`, cor: corDe(o.id), corpo});
}
const alSaudacao = () => +AGORA.slice(0, 2) < 12 ? 'Bom dia' : +AGORA.slice(0, 2) < 18 ? 'Boa tarde' : 'Boa noite';

tela('aluno', 'inicio', 'Início', () => {
  const recados = mensagensDoAluno().filter(m => m.prioridade && alNaoLida(m));
  const a = alProxAula(), o = a && of(a.of);
  const destaque = a ? `<section class="bloco-destaque pilha" aria-label="Próxima aula">
      <p class="rotulo">${aulaAgora(a) ? 'Acontecendo agora' : `Próxima aula · ${quando(a.data, a.ini).toLowerCase()}${a.data === HOJE ? ` · começa em ${contador(`${a.data}T${a.ini}`)}` : ''}`}</p>
      <h2 class="subtitulo">${esc(o.nome)} · ${esc(a.tema) || 'tema a definir'}</h2>
      <p class="texto texto-suave">${hr(a.ini)} às ${hr(a.fim)}, pelo Google Meet · ${esc(nomeDe(o.prof))}${a.materiais.length ? ` · ${plural(a.materiais.length, 'material', 'materiais')} para ler antes` : ''}</p>
      <div class="linha">${alBotaoAula(a, {destaque: true})}${alPodeEntrar(a) || alPresente(a) ? link('Ver os materiais da aula', `#/aula/${a.id}`) : ''}</div></section>` : '';
  return `${cab(`${alSaudacao()}, ${esc(primeiroNome(alMe()))}`, {sub: `${SEMANA_LONGA[diaDe(HOJE)]}, ${+HOJE.slice(8)} de ${MESES[+HOJE.slice(5, 7) - 1]} · semana ${SEMANA_ATUAL} de 36 · ${esc(trilhaNome(eu().trilha))}`})}
  <div class="pilha-g">
    ${recados.map(m => `<section class="bloco-recado" aria-label="Mensagem importante da coordenação"><p class="rotulo">Mensagem importante da coordenação · ${quando(m.data, m.hora).toLowerCase()}</p><h2 class="subtitulo">${esc(m.titulo)}</h2><p class="texto">${esc(m.txt)}</p><div class="linha">${btn('Li e entendi', {ac: 'al-li', dados: {id: m.id}})}<a class="link" href="#/mensagem/${m.id}">Abrir a mensagem</a></div></section>`).join('')}
    ${destaque}
    ${secao('Para fazer', listaPend(pendencias(), {vazioTxt: 'Nenhuma prova aberta, nenhuma falta para justificar.'}), {acao: link('Ver provas e listas', '#/avaliacoes')})}
    ${secao('Minhas disciplinas', `<div class="grade">${minhasOfertas().map(x => alCartaoDisc(x)).join('')}</div>`, {acao: link('Ver a agenda da semana', '#/agenda')})}
  </div>`;
});
ACOES['al-li'] = d => {
  const m = S.avisos.find(x => x.id === d.id); if (!m) return;
  if (!m.lidos.includes(alMe())) m.lidos.push(alMe());
  S.notifs.filter(n => n.para === alMe() && n.txt === m.titulo).forEach(n => { n.lida = true; });
  refazer(); avisar('Marcada como lida. Ela continua em Mensagens.');
};
ACOES['al-entrar-aula'] = d => {
  const a = S.aulas[d.id]; if (!a) return;
  const k = `${alMe()}|${a.id}`, nova = !S.presentes.includes(k);
  if (nova) S.presentes.push(k);
  refazer(); avisar(nova ? 'Presença registrada. No site, o Meet abre em outra aba.' : 'No site, o Meet abre em outra aba.');
};

/* ---------- Disciplinas ---------- */
tela('aluno', 'disciplinas', 'Disciplinas', ([aba = '']) => {
  const ant = alAnteriores(), porTrilha = {};
  ant.forEach(o => (porTrilha[o.trilha] ||= []).push(o));
  const corpo = aba === 'anteriores'
    ? (Object.entries(porTrilha).map(([t, os]) => secao(esc(trilhaNome(t)), `<div class="grade">${os.map(o => alCartaoDisc(o, true)).join('')}</div>`)).join('') || vazio('Nenhuma disciplina anterior', 'Quando uma disciplina terminar, ela fica guardada aqui, com mural, aulas, provas e notas.'))
    : `<div class="grade">${minhasOfertas().map(o => alCartaoDisc(o)).join('')}</div>`;
  return `${cab('Disciplinas', {sub: aba === 'anteriores' ? 'O que você já cursou fica guardado. Dá para consultar tudo, mas não dá para enviar respostas.' : `${esc(trilhaNome(eu().trilha))}. Clique numa disciplina para ver o mural, as aulas, as provas e os materiais.`})}
  ${abas('#/disciplinas', [['', 'Cursando agora', minhasOfertas().length], ['anteriores', 'Anteriores', ant.length]], aba)}<div class="pilha-g">${corpo}</div>`;
});

/* ---------- Página da disciplina: mural, aulas, provas, materiais e plantões ---------- */
const alMural = id => S.avisos.filter(a => a.of === id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
function alPost(a) {
  const av = a.link && aval(a.link);
  return `<article class="cartao aviso-mural"><div class="aviso-mural-topo"><div class="aviso-mural-cabeca"><p class="aviso-mural-titulo">${esc(a.titulo)}${a.auto ? selo('Aviso automático') : ''}</p><p class="menor texto-suave">${pessoa(a.por)} · ${quando(a.data, a.hora)}</p></div></div><p class="texto aviso-mural-texto">${esc(a.txt)}</p>${av && !av.rascunho ? `<div class="aviso-mural-acoes">${btn(alSit(av) === 'aberta' ? `Fazer a ${TIPO[av.tipo].toLowerCase()}` : `Abrir ${av.tipo === 'lista' ? 'a lista' : 'o simulado'}`, {href: alLinkAv(av), peq: true})}</div>` : ''}</article>`;
}
function alLinhasAulas(v) {
  return v.map(a => ({c: [esc(a.tema) || 'Tema a definir', `${quando(a.data, a.ini)}`, alSeloAula(a), a.materiais.length ? `${a.materiais.length}${(S.vistos[alMe()] || []).includes(a.id) ? ' · visto' : ''}` : '—'], ir: `#/aula/${a.id}`}));
}
function alMateriais(o) {
  const v = aulasDa(o.id).filter(a => a.materiais.length && (aulaPassou(a) || a.data <= somaDias(HOJE, 7))).reverse();
  if (!v.length) return vazio('Nenhum material ainda', 'O professor coloca o material de cada aula aqui. Você recebe um aviso no sininho.');
  const vistos = S.vistos[alMe()] || [];
  return `<p class="menor texto-suave">Tudo em PDF leve, que abre bem no celular. Marque o que já viu para não se perder.</p>${listaItens(v.map(a => ({
    titulo: esc(a.tema), txt: `${quando(a.data, a.ini)} · ${a.materiais.map(m => `${m.tipo === 'VÍDEO' ? 'vídeo' : 'PDF'}`).join(' e ')}`, ir: `#/aula/${a.id}`,
    lado: `${vistos.includes(a.id) ? selo('Já vi', 'ok') : ''}${a.materiais.map((m, i) => btn(m.tipo === 'VÍDEO' ? 'Assistir' : 'Abrir o PDF', {ac: 'al-material', dados: {aula: a.id, i}, peq: true, icone: m.tipo === 'VÍDEO' ? 'video' : 'download'})).join('')}${btn(vistos.includes(a.id) ? 'Desmarcar' : 'Marcar como visto', {ac: 'al-visto', dados: {aula: a.id}, peq: true})}`,
  })))}`;
}
function alPlantoes(v, {mostraDisc = false} = {}) {
  if (!v.length) return vazio('Nenhum plantão marcado', 'Plantão é um encontro no Meet, fora da aula, para tirar dúvidas com a monitoria. Quando houver um, ele aparece aqui e na agenda.');
  const me = alMe();
  return listaItens(v.map(p => {
    const passou = p.data < HOJE || (p.data === HOJE && p.fim <= AGORA), ins = p.inscritos.includes(me);
    const agora = !passou && p.data === HOJE && (new Date(`${p.data}T${p.ini}:00`).getTime() - relogio()) / 6e4 <= 10;
    const lado = passou ? (p.presentes?.includes(me) ? selo('Você participou', 'ok') : ins ? selo('Você não foi') : '')
      : `${ins ? selo('Inscrito', 'ok') : ''}${agora ? btn('Entrar no plantão', {ac: 'al-plantao-entrar', dados: {id: p.id}, peq: true, icone: 'video'}) : ''}${btn(ins ? 'Cancelar inscrição' : 'Quero participar', {ac: 'al-plantao', dados: {id: p.id}, peq: true})}`;
    return {titulo: `${quando(p.data, p.ini)} às ${hr(p.fim)} · ${esc(p.tema)}`, txt: `${mostraDisc ? esc(of(p.of).nome) + ' · ' : ''}com ${esc(nomeDe(p.por))} · ${plural(p.inscritos.length, 'inscrito', 'inscritos')}`, ir: `#/disciplina/${p.of}/plantoes`, lado};
  }));
}
tela('aluno', 'disciplina', 'Disciplina', ([id, aba = 'mural']) => {
  const o = of(id); if (!o || !alPodeVer(id)) return alNaoAchou('Esta disciplina não existe ou não é da sua trilha.', ['#/disciplinas', 'Ver as minhas disciplinas']);
  const me = alMe(), f = frequencia(me, id), avs = avsDa(id).filter(a => !a.rascunho), prox = o.encerrada ? null : proximaAula(id);
  const abertas = avs.filter(a => alSit(a) === 'aberta').length, plant = (S.plantoes || []).filter(p => p.of === id).sort((a, b) => a.data.localeCompare(b.data));
  const T = {
    mural: () => `<div class="pilha">${alMural(id).map(alPost).join('') || vazio('O mural está vazio', 'Os recados do professor e da monitoria aparecem aqui.')}</div>`,
    aulas: () => {
      const v = aulasDa(id), futuras = o.encerrada ? [] : v.filter(a => !aulaPassou(a) && a.semana <= SEMANA_ATUAL + 2), dadas = v.filter(a => aulaPassou(a) || (o.encerrada && a.data < HOJE)).reverse();
      const cols = ['Aula', 'Quando', 'Situação', ['Materiais']];
      return `${futuras.length ? secao('Próximas', tabela(cols, alLinhasAulas(futuras))) : ''}${secao('Já aconteceram', tabela(cols, alLinhasAulas(dadas), {vazioTxt: 'Nenhuma aula ainda.'}))}`;
    },
    provas: () => tabela(['Prova', 'Prazo', 'Situação', ['Nota']], avs.slice().reverse().map(a => ({c: [esc(a.titulo), alPrazoTxt(a), alSeloAv(a), nota10(notaAv(a, me))], ir: alLinkAv(a)})), {vazioTxt: 'Nenhuma prova ou lista ainda.'}),
    materiais: () => alMateriais(o),
    plantoes: () => o.encerrada ? vazio('Os plantões terminaram com a disciplina') : `${alPlantoes(plant.filter(p => p.data >= HOJE))}${plant.some(p => p.data < HOJE) ? secao('Plantões que já aconteceram', alPlantoes(plant.filter(p => p.data < HOJE).reverse())) : ''}`,
  };
  const listaAbas = [['mural', 'Mural', alMural(id).length], ['aulas', 'Aulas'], ['provas', 'Provas e listas', abertas || ''], ['materiais', 'Materiais'], ...(o.encerrada ? [] : [['plantoes', 'Plantões de dúvida', plant.filter(p => p.data >= HOJE).length || '']])];
  return `${cab(esc(o.nome), {rotulo: esc(trilhaNome(o.trilha)), sub: `Professor: ${pessoa(o.prof)}${o.monitor ? ` · Monitoria: ${pessoa(o.monitor)}` : ''}${o.slots?.length && !o.encerrada ? ` · ${alHorarios(o)}` : ''}`, caminho: [[`#/disciplinas${o.encerrada ? '/anteriores' : ''}`, 'Disciplinas'], [null, o.nome]], acoes: o.encerrada ? '' : btn('Tirar uma dúvida', {href: `#/nova-duvida/${id}`, icone: 'duvida'})})}
  ${o.encerrada ? aviso('', `<strong>Disciplina encerrada em ${esc(o.final)}.</strong> Você pode consultar tudo, mas não dá mais para enviar respostas.`) : ''}
  ${numeros([{valor: nota10(media(me, id)), rotulo: o.encerrada ? 'Média final' : 'Média até agora', href: `#/boletim/${id}`}, {valor: `${f.pct}%`, rotulo: `Frequência (mínimo ${FREQ_MIN()}%)`, href: o.encerrada ? `#/disciplina/${id}/aulas` : '#/faltas'}, o.encerrada ? {valor: avs.length, rotulo: 'Provas e listas', href: `#/disciplina/${id}/provas`} : {valor: abertas, rotulo: 'Provas abertas', href: `#/disciplina/${id}/provas`}, ...(prox ? [{valor: quando(prox.data, prox.ini), rotulo: 'Próxima aula', href: `#/aula/${prox.id}`}] : [])])}
  ${abas(`#/disciplina/${id}`, listaAbas, aba)}${(T[aba] || T.mural)()}`;
});
ACOES['al-material'] = async d => {
  const a = S.aulas[d.aula], m = a?.materiais[+d.i]; if (!m) return;
  const vistos = S.vistos[alMe()] ||= [];
  if (!vistos.includes(a.id)) { vistos.push(a.id); salvar(); }
  await janela({titulo: esc(m.nome), ok: 'Fechar', cancelar: '', corpo: m.tipo === 'VÍDEO'
    ? '<div class="resolucao centro pilha"><p class="texto"><strong>O vídeo toca aqui.</strong></p><p class="menor texto-suave">No site, o vídeo do YouTube abre nesta janela. Com internet fraca, escolha a qualidade 360p na engrenagem do vídeo.</p></div>'
    : '<div class="resolucao centro pilha"><p class="texto"><strong>O PDF abre aqui.</strong></p><p class="menor texto-suave">No site, dá para ler nesta janela ou baixar para ler sem internet.</p></div>'});
  desenhar();
};
ACOES['al-visto'] = d => {
  const v = S.vistos[alMe()] ||= [], i = v.indexOf(d.aula);
  if (i >= 0) v.splice(i, 1); else v.push(d.aula);
  refazer(); avisar(i >= 0 ? 'Desmarcado.' : 'Marcado como visto.');
};
ACOES['al-plantao'] = async d => {
  const p = S.plantoes.find(x => x.id === d.id); if (!p) return;
  const i = p.inscritos.indexOf(alMe());
  if (i >= 0) {
    if (!await confirmar('Cancelar a inscrição no plantão?', `${esc(of(p.of).nome)}, ${quando(p.data, p.ini).toLowerCase()}. A vaga fica para outra pessoa.`, 'Cancelar inscrição', {cancelar: 'Manter'})) return;
    p.inscritos.splice(i, 1); refazer(); avisar('Inscrição cancelada.'); return;
  }
  p.inscritos.push(alMe());
  notificar(p.por, 'Novo inscrito no plantão', `${eu().nome} · ${p.tema}`, `#/disciplina/${p.of}`, alPapelNa(p.por, p.of) === 'professor' ? 'prof' : 'monitor');
  refazer(); avisar(`Inscrição feita. O link aparece aqui ${quando(p.data, p.ini).toLowerCase()}, 10 minutos antes.`);
};
ACOES['al-plantao-entrar'] = d => {
  const p = S.plantoes.find(x => x.id === d.id); if (!p) return;
  (p.presentes ||= []).includes(alMe()) || p.presentes.push(alMe());
  if (!p.inscritos.includes(alMe())) p.inscritos.push(alMe());
  refazer(); avisar('No site, o Meet do plantão abre em outra aba.');
};

/* ---------- Página da aula ---------- */
tela('aluno', 'aula', 'Aula', ([id]) => {
  const a = S.aulas[id]; if (!a || !alPodeVer(a.of)) return alNaoAchou('Esta aula não existe ou não é de uma disciplina sua.', ['#/agenda', 'Ver a agenda']);
  const o = of(a.of), f = faltaDe(alMe(), id), vistos = S.vistos[alMe()] || [], video = a.materiais.findIndex(m => m.tipo === 'VÍDEO');
  const presenca = a.cancelada ? `<p class="texto">Não houve aula: ${esc(a.cancelada)}. Esta aula não conta na frequência.</p>`
    : !aulaPassou(a) ? (alPresente(a) ? `<p class="texto">${selo('Presença registrada', 'ok')} Você entrou pelo botão do site.</p>` : '<p class="texto">A presença conta quando você entra pelo botão "Entrar na aula", que aparece 10 minutos antes. Se entrar direto pelo Meet, avise a monitoria no chat.</p>')
    : !f ? `<p class="texto">${selo('Presente', 'ok')} Você participou desta aula.</p>`
    : `<div class="pilha"><p class="texto">${f.just?.status === 'aceita' ? selo('Falta abonada', 'ok') : selo('Você faltou', 'erro')} ${f.just ? `Justificativa: ${AL_JUST[f.just.status][0].toLowerCase()}.` : alPodeJustificar(f) ? `Dá para justificar até ${dm(alPrazoJust(f))}.` : ''}</p><div>${btn(f.just ? 'Ver a justificativa' : alPodeJustificar(f) ? 'Justificar a falta' : 'Ver a falta', {href: `#/justificar/${f.id}`, peq: true})}</div></div>`;
  const materiais = a.materiais.length ? listaItens(a.materiais.map((m, i) => ({titulo: esc(m.nome), txt: m.tipo === 'VÍDEO' ? 'Vídeo · use 360p se a internet estiver fraca' : 'PDF · abre no celular', lado: btn(m.tipo === 'VÍDEO' ? 'Assistir' : 'Abrir', {ac: 'al-material', dados: {aula: a.id, i}, peq: true, icone: m.tipo === 'VÍDEO' ? 'video' : 'download'})}))) + `<div class="linha-p">${vistos.includes(a.id) ? selo('Você já viu este material', 'ok') : ''}${btn(vistos.includes(a.id) ? 'Desmarcar' : 'Marcar como visto', {ac: 'al-visto', dados: {aula: a.id}, peq: true})}</div>` : `<p class="menor texto-suave">${aulaPassou(a) ? 'Esta aula não teve material.' : 'O professor ainda vai colocar o material. Você recebe um aviso.'}</p>`;
  const meet = a.cancelada || aulaPassou(a) ? '' : `<section class="cartao pilha"><h2 class="subtitulo">Google Meet</h2><p class="texto">${quando(a.data, a.ini)} às ${hr(a.fim)}${a.data === HOJE && !aulaAgora(a) ? ` · começa em ${contador(`${a.data}T${a.ini}`)}` : ''}</p><div class="linha">${alBotaoAula(a)}</div><p class="menor texto-suave">Internet fraca? Desligue a sua câmera e entre pelo app do Meet. O material abaixo tem o mesmo conteúdo da aula.</p></section>`;
  return `${cab(esc(a.tema) || 'Tema a definir', {rotulo: `${esc(o.nome)} · aula ${a.semana}`, sub: `${quando(a.data, a.ini)} às ${hr(a.fim)} · ${pessoa(o.prof)}`, caminho: [['#/disciplinas', 'Disciplinas'], [`#/disciplina/${a.of}/aulas`, o.nome], [null, esc(a.tema) || 'Aula']], acoes: o.encerrada || a.cancelada ? '' : btn('Tirar dúvida sobre esta aula', {href: `#/nova-duvida/${a.of}/${a.id}`, icone: 'duvida'})})}
  ${a.cancelada ? aviso('', `<strong>Não houve aula.</strong> ${esc(a.cancelada)}.`) : ''}
  <div class="lado"><div class="pilha-g">
    ${meet}
    ${secao('Sobre a aula', `<p class="texto">${esc(a.desc) || 'O professor ainda vai escrever o que será visto nesta aula.'}</p>`)}
    ${video >= 0 ? secao('Vídeo', `<div class="resolucao centro pilha"><p class="texto"><strong>${esc(a.materiais[video].nome)}</strong></p><p class="menor texto-suave">Perdeu a aula ou quer rever? O vídeo explica o mesmo conteúdo.</p><div>${btn('Assistir ao vídeo', {ac: 'al-material', dados: {aula: a.id, i: video}, icone: 'video'})}</div></div>`) : ''}
    ${secao('Materiais', materiais)}
  </div><aside class="pilha">${secao('Sua presença', `<div class="cartao pilha">${presenca}</div>`)}${secao('Na mesma disciplina', `<div class="cartao pilha"><p class="menor">${link('Mural da disciplina', `#/disciplina/${a.of}`)}</p><p class="menor">${link('Todas as aulas', `#/disciplina/${a.of}/aulas`)}</p>${o.encerrada ? '' : `<p class="menor">${link('Plantões de dúvida', `#/disciplina/${a.of}/plantoes`)}</p>`}</div>`)}</aside></div>`;
});

/* ---------- Agenda: semana e mês, com aulas, provas, feriados, olimpíadas e plantões ---------- */
function alItensDia(d) {
  const me = alMe(), v = [];
  for (const o of minhasOfertas()) for (const a of aulasDa(o.id).filter(a => a.data === d)) v.push({h: a.ini, t: `${hr(a.ini)} · ${o.nome}`, sub: a.cancelada ? 'Não houve aula' : a.tema || 'Tema a definir', ir: `#/aula/${a.id}`, cor: corDe(o.id), canc: !!a.cancelada});
  for (const av of alAvs()) {
    const j = alJanela(av);
    if (av.tipo === 'simulado' && j.ini.slice(0, 10) === d) v.push({h: j.ini.slice(11), t: `${hr(j.ini.slice(11))} · ${av.titulo.split(' · ')[0]}`, sub: of(av.of).nome, ir: alLinkAv(av), cor: corDe(av.of)});
    if (av.tipo === 'lista' && j.fim.slice(0, 10) === d) v.push({h: '23:59', t: `Prazo · ${av.titulo.split(' · ')[0]}`, sub: of(av.of).nome, ir: alLinkAv(av), cor: corDe(av.of)});
  }
  for (const o of alOlimpiadas().filter(o => o.data === d)) v.push({h: o.hora, t: `${hr(o.hora)} · ${o.nome}`, sub: alInsc(o) ? 'Você está inscrito' : 'Olimpíada', ir: `#/olimpiada/${o.id}`, cor: 'cor-ger'});
  for (const p of (S.plantoes || []).filter(p => p.data === d && minhasOfertasIds().includes(p.of))) v.push({h: p.ini, t: `${hr(p.ini)} · Plantão de ${of(p.of).nome}`, sub: p.inscritos.includes(me) ? 'Você está inscrito' : p.tema, ir: `#/disciplina/${p.of}/plantoes`, cor: corDe(p.of)});
  return v.sort((a, b) => a.h.localeCompare(b.h));
}
const alFeriado = d => (S.feriados || []).find(f => f.data === d);
function alSemana(n) {
  const seg = somaDias(segundaDa(HOJE), n * 7), dias = [0, 1, 2, 3, 4].map(i => somaDias(seg, i)), fds = [5, 6].map(i => somaDias(seg, i));
  const itensFds = fds.flatMap(d => alItensDia(d).map(i => ({...i, d})));
  return `<div class="linha-entre"><p class="subtitulo">Semana ${semanaDe(seg)} · ${dm(seg)} a ${dm(fds[1])}</p><div class="linha-p">${btn('Anterior', {href: `#/agenda/semana/${n - 1}`, peq: true, icone: 'volta'})}${n ? btn('Esta semana', {href: '#/agenda/semana/0', peq: true}) : ''}${btn('Próxima', {href: `#/agenda/semana/${n + 1}`, peq: true, icone: 'seta'})}</div></div>
  <div class="semana">${dias.map(d => { const fer = alFeriado(d); return `<div class="semana-dia${d === HOJE ? ' hoje' : ''}"><header><span>${SEM[diaDe(d)]}, ${dm(d)}</span>${d === HOJE ? '<span>hoje</span>' : ''}</header>${fer ? `<p class="menor texto-suave">Feriado: ${esc(fer.nome)}</p>` : ''}${alItensDia(d).map(i => `<a class="semana-aula ${i.cor}${i.canc ? ' cancelada' : ''}" href="${i.ir}">${esc(i.t)}<br><span class="texto-suave">${esc(i.sub)}</span></a>`).join('') || (fer ? '' : '<p class="menor texto-suave">Sem aula</p>')}</div>`; }).join('')}</div>
  ${itensFds.length ? secao('No fim de semana', listaItens(itensFds.map(i => ({titulo: esc(i.t), txt: `${SEMANA_LONGA[diaDe(i.d)]}, ${dm(i.d)} · ${esc(i.sub)}`, ir: i.ir})))) : ''}`;
}
function alMes(n) {
  const base = dataDe(HOJE.slice(0, 8) + '01'); base.setMonth(base.getMonth() + n);
  const ini = isoDe(base), mes = ini.slice(0, 7), comeco = segundaDa(ini);
  const fimMes = isoDe(new Date(base.getFullYear(), base.getMonth() + 1, 0, 12)), semanas = Math.ceil((difDias(comeco, fimMes) + 1) / 7);
  const dias = Array.from({length: semanas * 7}, (_, i) => somaDias(comeco, i));
  return `<div class="linha-entre"><p class="subtitulo">${MESES[base.getMonth()][0].toUpperCase() + MESES[base.getMonth()].slice(1)} de ${base.getFullYear()}</p><div class="linha-p">${btn('Anterior', {href: `#/agenda/mes/${n - 1}`, peq: true, icone: 'volta'})}${n ? btn('Este mês', {href: '#/agenda/mes/0', peq: true}) : ''}${btn('Próximo', {href: `#/agenda/mes/${n + 1}`, peq: true, icone: 'seta'})}</div></div>
  <div class="mes" role="grid" aria-label="Calendário do mês">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<div class="mes-cab">${x}</div>`).join('')}${dias.map(d => { const fer = alFeriado(d); return `<div class="mes-dia${d.slice(0, 7) !== mes ? ' fora' : ''}${d === HOJE ? ' hoje' : ''}"><span class="n">${+d.slice(8)}</span>${d === HOJE ? '<span class="so-leitor"> (hoje)</span>' : ''}${fer ? `<span class="menor texto-suave"> ${esc(fer.nome)}</span>` : ''}${alItensDia(d).filter(i => !i.canc).map(i => `<a class="mes-item ${i.cor}" href="${i.ir}" title="${esc(i.t + ' · ' + i.sub)}">${esc(i.t)}</a>`).join('')}</div>`; }).join('')}</div>`;
}
tela('aluno', 'agenda', 'Agenda', ([modo = 'semana', n = '0']) => {
  const k = parseInt(n, 10) || 0;
  return `${cab('Agenda', {sub: 'Aulas, prazos de listas, simulados, plantões e olimpíadas. Clique em qualquer item para abrir.'})}
  ${abas('#/agenda', [['semana', 'Semana'], ['mes', 'Mês']], modo === 'mes' ? 'mes' : 'semana')}
  <div class="pilha">${modo === 'mes' ? alMes(k) : alSemana(k)}<p class="menor texto-suave">A cor só ajuda a achar a disciplina: o nome sempre aparece escrito. Feriados não têm aula e não contam na frequência.</p></div>`;
});

/* ---------- Provas e listas ---------- */
tela('aluno', 'avaliacoes', 'Provas e listas', ([aba = 'abertas']) => {
  const v = alAvs().sort((a, b) => b.ini.localeCompare(a.ini));
  const g = {abertas: alAbertas(), proximas: v.filter(a => alSit(a) === 'proxima').reverse(), entregues: v.filter(a => ['entregue', 'correcao'].includes(alSit(a)) || (alSit(a) === 'perdida' && !a.gabarito)), corrigidas: v.filter(a => a.gabarito)};
  const vazios = {abertas: ['Nada para fazer agora', 'Você está em dia. Quando abrir uma lista ou simulado, ela aparece aqui e no sininho.'], proximas: ['Nenhuma prova marcada', 'As próximas provas aparecem aqui assim que o professor publicar.'], entregues: ['Nada esperando correção', 'O que você entregar fica aqui até a nota sair.'], corrigidas: ['Nenhuma prova corrigida ainda', 'Quando o professor liberar as notas, elas aparecem aqui.']};
  const lista = g[aba] || g.abertas;
  return `${cab('Provas e listas', {sub: 'Listas valem peso 1 e simulados valem peso 2 na média. Clique numa linha para fazer, ver o que enviou ou ver a correção.', acoes: btn('Revisar meus erros', {href: '#/revisar', icone: 'revisar'})})}
  ${abas('#/avaliacoes', [['abertas', 'Abertas', g.abertas.length], ['proximas', 'Próximas', g.proximas.length], ['entregues', 'Entregues', g.entregues.length], ['corrigidas', 'Corrigidas']], aba)}
  ${lista.length ? tabela(['Prova', 'Disciplina', 'Prazo', 'Situação', ['Nota']], lista.map(a => ({c: [`${esc(a.titulo)}${alPrazo(a) ? `<br><span class="menor texto-suave">Horário especial para você</span>` : ''}${alRascunho(a.id) && alSit(a) === 'aberta' ? `<br><span class="menor texto-suave">Você já começou</span>` : ''}`, esc(of(a.of).nome), alPrazoTxt(a), alSeloAv(a), nota10(notaAv(a, alMe()))], ir: alLinkAv(a)}))) : vazio(...(vazios[aba] || vazios.abertas))}`;
});

/* ---------- Fazer a prova: questão por questão, página inteira ou PDF ---------- */
function alQuestao(av, it, n, and) {
  const Q = S.questoes[it.q], x = and.r[it.q] || {};
  const corpo = Q.tipo === 'objetiva'
    ? `<ul class="alternativas" role="radiogroup" aria-label="Alternativas da questão ${n}">${Q.alts.map((t, i) => `<li><label class="alternativa"><input type="radio" name="al-${it.q}" value="${i}" data-muda="al-resp" data-av="${av.id}" data-q="${it.q}" ${x.alt === i ? 'checked' : ''}><span class="letra">${'ABCDE'[i]})</span><span>${esc(t)}</span></label></li>`).join('')}</ul>`
    : `${campo('Sua resposta', `<textarea rows="6" data-muda="al-resp-txt" data-al-txt data-av="${av.id}" data-q="${it.q}" placeholder="Explique cada passo. Pode escrever aqui ou mandar a foto da folha.">${esc(x.txt)}</textarea>`, {ajuda: 'Escreveu no papel? Mande a foto: uma por página, com boa luz.'})}<div class="linha-p">${arquivo(`foto-${it.q}`, 'Mandar foto da folha', '.jpg,.jpeg,.png,.pdf').replace('<input type="file"', `<input type="file" data-muda="al-resp-foto" data-av="${av.id}" data-q="${it.q}"`)}${x.foto ? `<span class="menor">Foto guardada: ${esc(x.foto)}</span>` : ''}</div>`;
  return `<section class="cartao questao" id="q-${it.q}"><div class="linha-entre"><h2 class="titulo-3">Questão ${n} de ${av.itens.length}</h2><span class="menor texto-suave">${alNum(it.valor)} pontos${alFeita(x) ? ' · respondida' : ''}</span></div><p class="texto">${esc(Q.txt)}</p>${corpo}</section>`;
}
function alProvaAberta(av) {
  const and = alAnd(av.id), tot = av.itens.length, feitas = alContaFeitas(av, and), j = alJanela(av), horas = (new Date(j.fim + ':00').getTime() - relogio()) / 36e5;
  const barra = av.modo === 'pdf' ? '' : `<div id="al-prog">${progresso(feitas, tot, {tom: feitas === tot ? 'ok' : ''})}</div>`;
  const topo = `<section class="cartao pilha"><div class="linha-entre"><div><p class="texto"><strong>${av.tipo === 'simulado' ? 'Termina' : 'Entregue até'} ${quandoDT(j.fim).toLowerCase()}</strong> · termina em ${contador(j.fim)}</p><p class="menor texto-suave" id="al-salvo" role="status">${and.salvoEm ? `Rascunho salvo ${esc(and.salvoEm)}. Você continua de onde parou.` : 'Cada resposta fica salva sozinha. Se a internet cair, volte depois: nada se perde.'}</p></div>${av.modo === 'pdf' ? '' : btn('Entregar agora', {ac: 'al-entregar', dados: {id: av.id}, peq: true})}</div>${barra}</section>`;
  const prazo = horas < 24 ? aviso('atencao', `<strong>Falta pouco:</strong> o prazo termina ${quandoDT(j.fim).toLowerCase()}. Depois disso o site não recebe mais.`) : '';
  const esp = j.especial ? aviso('', `<strong>Horário especial para você:</strong> ${alJanelaTxt(j)}. ${eu().sabatista ? 'Você guarda o sábado, e a coordenação marcou outro horário.' : 'A coordenação registrou tempo extra para você.'}`) : '';
  if (av.modo === 'pdf') return `${topo}${prazo}${esp}<div class="grade-2">
    <section class="cartao pilha"><h2 class="subtitulo">1. Abra a prova</h2><p class="texto">Resolva no caderno ou numa folha. Pode imprimir, se quiser.</p><div>${btn('Abrir a prova (PDF)', {ac: 'al-abrir-pdf', dados: {nome: av.pdf || 'prova.pdf'}, icone: 'download'})}</div></section>
    <form class="cartao pilha" data-envia="al-entregar-pdf" data-id="${av.id}"><h2 class="subtitulo">2. Mande a sua resolução</h2><p class="texto">Tire uma foto de cada página, com boa luz e a folha inteira aparecendo. Pode mandar várias fotos ou um PDF só.</p>${arquivo('arquivo', 'Escolher fotos ou PDF', '.pdf,.jpg,.jpeg,.png').replace('<input type="file"', '<input type="file" multiple')}<p class="menor texto-suave">Até o fim do prazo, dá para trocar o arquivo.</p><div class="acoes"><button class="btn">Entregar</button></div></form></div>`;
  if (av.modo === 'pagina') return `${topo}${prazo}${esp}<div class="pilha">${av.itens.map((it, i) => alQuestao(av, it, i + 1, and)).join('')}</div><div class="acoes">${btn('Entregar', {ac: 'al-entregar', dados: {id: av.id}, tipo: 'principal'})}</div>`;
  const i = Math.max(0, Math.min(and.i || 0, tot - 1));
  return `${topo}${prazo}${esp}<nav class="linha-p" aria-label="Ir para a questão">${av.itens.map((it, k) => `<button type="button" class="chip" data-ac="al-ir-q" data-av="${av.id}" data-i="${k}" ${k === i ? 'aria-current="true"' : ''} aria-label="Questão ${k + 1}${alFeita(and.r[it.q]) ? ', respondida' : ''}">${k + 1}${alFeita(and.r[it.q]) ? ico('ok', 14) : ''}</button>`).join('')}</nav>
  ${alQuestao(av, av.itens[i], i + 1, and)}
  <div class="linha-entre">${btn('Anterior', {ac: 'al-ir-q', dados: {av: av.id, i: i - 1}, icone: 'volta', desab: i === 0})}${i < tot - 1 ? btn('Próxima', {ac: 'al-ir-q', dados: {av: av.id, i: i + 1}, tipo: 'principal'}) : btn('Revisar e entregar', {ac: 'al-entregar', dados: {id: av.id}, tipo: 'principal'})}</div>`;
}
tela('aluno', 'prova', 'Fazer a prova', ([id]) => {
  const av = aval(id);
  if (!av || av.rascunho || !alPodeVer(av.of)) return alNaoAchou('Esta prova não existe ou não é da sua trilha.', ['#/avaliacoes', 'Ver provas e listas']);
  const o = of(av.of), s = alSit(av), j = alJanela(av), r = resp(av, alMe());
  const cabeca = acoes => cab(esc(av.titulo), {rotulo: `${TIPO[av.tipo]} · ${esc(o.nome)} · ${MODO[av.modo]}`, sub: av.modo === 'pdf' ? 'Prova em PDF: você resolve no papel e manda a foto.' : `${plural(av.itens.length, 'questão', 'questões')} · ${alNum(pontosMax(av))} pontos`, caminho: [['#/avaliacoes', 'Provas e listas'], [null, av.titulo]], acoes});
  const esp = j.especial ? aviso('', `<strong>Horário especial para você:</strong> ${alJanelaTxt(j)}. ${eu().sabatista ? 'Você guarda o sábado, e a coordenação marcou outro horário.' : 'A coordenação registrou tempo extra para você.'} O horário da turma é ${alJanelaTxt({ini: av.ini, fim: av.fim})}.`) : '';
  if (s === 'aberta' && !o.encerrada) return `${cabeca(btn('Sair e continuar depois', {href: '#/avaliacoes', icone: 'volta'}))}<div class="pilha-g">${alProvaAberta(av)}</div>`;
  if (s === 'proxima') return `${cabeca('')}<div class="pilha-g">${esp}<section class="cartao pilha centro"><p class="rotulo">Abre ${quandoDT(j.ini).toLowerCase()}</p><p class="subtitulo">Faltam ${contador(j.ini)}</p><p class="texto texto-suave">${av.tipo === 'simulado' ? `Simulado com hora marcada: ${alJanelaTxt(j)}. Separe um lugar quieto e entre alguns minutos antes.` : `Você terá até ${quandoDT(j.fim).toLowerCase()} para entregar.`} Você recebe um aviso no sininho quando abrir.</p><div class="acoes">${btn('Revisar os erros de ' + esc(o.nome), {href: `#/revisar/${av.of}`, icone: 'revisar'})}${o.encerrada ? '' : btn('Tirar uma dúvida', {href: `#/nova-duvida/${av.of}/${av.id}`})}</div></section></div>`;
  if (r) return `${cabeca('')}<div class="pilha-g">${aviso('ok', `<strong>Você entregou ${quando(r.em, r.hora).toLowerCase()}.</strong> ${av.gabarito ? 'A nota já saiu.' : 'A nota aparece quando o professor liberar. Você recebe um aviso.'}`)}<div class="acoes">${btn(av.gabarito ? 'Ver a correção' : 'Ver o que enviei', {href: `#/resultado/${id}`, tipo: 'principal'})}${btn('Ver o comprovante', {href: `#/enviada/${id}`})}</div></div>`;
  return `${cabeca('')}<div class="pilha-g">${aviso('erro', `<strong>O prazo terminou ${quandoDT(j.fim).toLowerCase()} e você não entregou.</strong> Depois do prazo o site não recebe mais.`)}<p class="texto">Teve um motivo? Fale com o professor: só ele pode abrir um prazo especial.</p><div class="acoes">${o.encerrada ? '' : btn('Falar com o professor', {href: `#/nova-duvida/${av.of}/${av.id}`, tipo: 'principal'})}${btn('Ver a correção', {href: `#/resultado/${id}`})}</div></div>`;
});
function alGuardar(d, v) {
  const av = aval(d.av); if (!av) return;
  const and = alAnd(d.av);
  and.r[d.q] = {...and.r[d.q], ...v};
  const t = relogio(), hh = new Date(t);
  and.salvoEm = `hoje, às ${hr(`${String(hh.getHours()).padStart(2, '0')}:${String(hh.getMinutes()).padStart(2, '0')}`)}`;
  salvar();
  const n = alContaFeitas(av, and), p = $('#al-prog'), s = $('#al-salvo');
  if (p) p.innerHTML = progresso(n, av.itens.length, {tom: n === av.itens.length ? 'ok' : ''});
  if (s) s.textContent = `Rascunho salvo ${and.salvoEm}.`;
}
MUDA['al-resp'] = (v, d) => alGuardar(d, {alt: +v});
MUDA['al-resp-txt'] = (v, d) => alGuardar(d, {txt: v});
MUDA['al-resp-foto'] = (v, d, el) => { alGuardar(d, {foto: [...el.files].map(f => f.name).join(', ') || String(v).split(/[\\/]/).pop()}); avisar('Foto guardada com a sua resposta.'); };
let alEspera = null;
function alLigarRascunho() {
  for (const t of $$('textarea[data-al-txt]')) t.addEventListener('input', () => {
    clearTimeout(alEspera);
    const s = $('#al-salvo'); if (s) s.textContent = 'Salvando...';
    alEspera = setTimeout(() => alGuardar(t.dataset, {txt: t.value}), 700);
  });
}
TELAS['aluno/prova'].depois = alLigarRascunho;
ACOES['al-ir-q'] = d => { const and = alAnd(d.av); and.i = +d.i; refazer(); };
ACOES['al-abrir-pdf'] = d => janela({titulo: esc(d.nome), ok: 'Fechar', cancelar: '', corpo: '<div class="resolucao centro pilha"><p class="texto"><strong>O PDF abre aqui.</strong></p><p class="menor texto-suave">No site, dá para ler nesta janela, baixar ou imprimir.</p></div>'});
function alConcluir(av, dados) {
  (S.respostas[av.id] ||= {})[alMe()] = {em: HOJE, hora: AGORA, corrPor: null, itens: {}, ...dados};
  if (S.andamento[av.id]) delete S.andamento[av.id][alMe()];
  registrar('Avaliações', `${eu().nome} entregou ${av.titulo}`);
  salvar(); ir(`#/enviada/${av.id}`);
  avisar('Entregue. O comprovante está nesta tela.');
}
ACOES['al-entregar'] = async d => {
  const av = aval(d.id); if (!av || alSit(av) !== 'aberta') return;
  const and = alAnd(d.id), branco = av.itens.map((it, i) => alFeita(and.r[it.q]) ? 0 : i + 1).filter(Boolean);
  const ok = await confirmar(branco.length ? `Entregar com ${plural(branco.length, 'questão em branco', 'questões em branco')}?` : 'Entregar agora?', `${branco.length ? `<strong>Sem resposta: ${branco.map(n => `questão ${n}`).join(', ')}.</strong><br>` : 'Você respondeu todas as questões. '}Depois de entregar, não dá para mudar as respostas.`, 'Entregar', {cancelar: 'Voltar para a prova', perigo: branco.length > 0});
  if (!ok) return;
  const itensR = {};
  for (const {q, valor} of av.itens) {
    const Q = S.questoes[q], r = and.r[q] || {};
    itensR[q] = Q.tipo === 'objetiva' ? {alt: r.alt ?? null, nota: r.alt === Q.certa ? +valor : 0} : {txt: r.txt || '', foto: r.foto || '', nota: alFeita(r) ? null : 0, coment: ''};
  }
  alConcluir(av, {itens: itensR});
};
ENVIA['al-entregar-pdf'] = async (d, f) => {
  const av = aval(f.dataset.id), nomes = [d.arquivo].flat().filter(Boolean).join(', ');
  if (!av || alSit(av) !== 'aberta') return;
  if (!nomes) return avisar('Escolha as fotos ou o PDF da sua resolução antes de entregar.', {tom: 'erro'});
  if (await confirmar('Entregar este arquivo?', `<strong>${esc(nomes)}</strong><br>Até o fim do prazo, dá para trocar.`, 'Entregar')) alConcluir(av, {arquivo: nomes, nota: null, coment: ''});
};

/* ---------- Comprovante do envio ---------- */
tela('aluno', 'enviada', 'Comprovante de envio', ([id]) => {
  const av = aval(id); if (!av || !alPodeVer(av.of)) return alNaoAchou('Esta prova não existe ou não é da sua trilha.', ['#/avaliacoes', 'Ver provas e listas']);
  const r = resp(av, alMe()), o = of(av.of);
  if (!r) return `${cab('Nada enviado ainda', {sub: esc(av.titulo), caminho: [['#/avaliacoes', 'Provas e listas'], [null, av.titulo]]})}${vazio('Você ainda não entregou esta prova', alSit(av) === 'aberta' ? `O prazo termina ${quandoDT(alJanela(av).fim).toLowerCase()}.` : '', alSit(av) === 'aberta' ? btn('Fazer agora', {href: `#/prova/${id}`, tipo: 'principal'}) : '')}`;
  const cod = `${av.id.toUpperCase()}-${alCodigo(alMe(), av.id, r.em, r.hora)}`, aberta = alSit(av) === 'entregue';
  const resumo = av.modo === 'pdf' ? ['Arquivo', esc(r.arquivo)] : ['Respondidas', `${Object.values(r.itens).filter(alFeita).length} de ${av.itens.length} questões`];
  return `${cab('Recebemos a sua resposta', {sub: 'Guarde este comprovante, se quiser. Ele também fica aqui no site.', caminho: [['#/avaliacoes', 'Provas e listas'], [`#/resultado/${id}`, av.titulo], [null, 'Comprovante']]})}
  <div class="estreita pilha-g">${aviso('ok', `<strong>Entregue ${quando(r.em, r.hora).toLowerCase()}.</strong> ${av.gabarito ? 'A nota já saiu.' : 'A nota aparece depois que o prazo fechar e a correção terminar. Você recebe um aviso no sininho.'}`)}
  <section class="cartao pilha">${definicoes([['Prova', esc(av.titulo)], ['Disciplina', `${esc(o.nome)} · ${esc(trilhaNome(o.trilha))}`], ['Aluno', esc(eu().nome)], ['Enviada em', `${dma(r.em)}, às ${hr(r.hora)}`], resumo, ['Código', `<span class="numero">${cod}</span>`]])}</section>
  <div class="acoes">${btn(av.gabarito ? 'Ver a correção' : 'Ver o que enviei', {href: `#/resultado/${id}`, tipo: 'principal'})}${aberta && av.modo === 'pdf' ? btn('Trocar o arquivo', {ac: 'al-trocar-arquivo', dados: {id}}) : ''}${btn('Imprimir', {ac: 'al-imprimir', icone: 'imprimir'})}${btn('Voltar às provas', {href: '#/avaliacoes'})}</div></div>`;
});
ACOES['al-trocar-arquivo'] = async d => {
  const av = aval(d.id), r = av && resp(av, alMe()); if (!r || alSit(av) !== 'entregue') return;
  const x = await janela({titulo: 'Trocar o arquivo', ok: 'Trocar', corpo: `<p>Agora está: <strong>${esc(r.arquivo)}</strong>. O novo arquivo substitui o anterior.</p>${campo('Novo arquivo', arquivo('arquivo', 'Escolher fotos ou PDF'))}`, valida: v => v.arquivo ? '' : 'Escolha o novo arquivo.'});
  if (!x) return;
  Object.assign(r, {arquivo: x.arquivo, em: HOJE, hora: AGORA}); refazer(); avisar('Arquivo trocado.');
};
ACOES['al-imprimir'] = () => print();

/* ---------- Resultado: nota, correção por questão, comentário e resolução ---------- */
function alCorrecao(av, r, mostra) {
  const o = of(av.of), quem = r.corrPor ? nomeDe(r.corrPor) : 'A correção';
  if (av.modo === 'pdf') return `<section class="cartao pilha"><div class="linha-entre"><div><p class="texto"><strong>${esc(r.arquivo)}</strong></p><p class="menor texto-suave">O que você enviou</p></div>${btn('Abrir', {ac: 'al-abrir-pdf', dados: {nome: r.arquivo}, peq: true, icone: 'download'})}</div>${mostra && r.coment ? `<div class="conversa">${alFala(r.coment, `${esc(quem)} · ${alPapelNa(r.corrPor, av.of)}`, 'correção')}</div>` : ''}</section>`;
  return av.itens.map((it, n) => {
    const Q = S.questoes[it.q], x = r.itens[it.q] || {};
    const certo = mostra && (x.nota ?? 0) >= +it.valor, meio = mostra && !certo && (x.nota ?? 0) > 0;
    const resposta = Q.tipo === 'objetiva'
      ? `<ul class="alternativas">${Q.alts.map((t, i) => `<li class="alternativa${mostra && i === Q.certa ? ' certa' : mostra && i === x.alt ? ' errada' : ''}"><span class="letra">${'ABCDE'[i]})</span><span class="cresce">${esc(t)}</span>${i === x.alt ? `<span class="menor"><strong>sua resposta</strong></span>` : mostra && i === Q.certa ? '<span class="menor">resposta certa</span>' : ''}</li>`).join('')}</ul>${x.alt == null ? '<p class="menor texto-suave">Você deixou em branco.</p>' : ''}`
      : `<div class="resolucao"><p class="rotulo">Sua resposta</p><p class="texto texto-do-aluno">${esc(x.txt) || 'Em branco.'}</p>${x.foto ? `<p class="menor">Foto enviada: ${esc(x.foto)}</p>` : ''}</div>`;
    return `<section class="cartao questao"><div class="linha-entre"><h2 class="titulo-3">Questão ${n + 1}</h2><span>${mostra ? `${certo ? selo('Certa', 'ok') : meio ? selo('Em parte', 'atencao') : selo('Errada', 'erro')} <strong class="numero">${alNum(x.nota ?? 0)}</strong> de ${alNum(it.valor)} pontos` : `<span class="menor texto-suave">${alNum(it.valor)} pontos</span>`}</span></div>
      <p class="texto">${esc(Q.txt)}</p>${resposta}
      ${mostra && x.coment ? `<div class="conversa">${alFala(x.coment, `${esc(quem)} · ${alPapelNa(r.corrPor, av.of)}`, 'comentário da correção')}</div>` : ''}
      ${mostra ? `<details><summary class="link">Ver a resolução</summary><div class="resolucao">${esc(Q.exp)}</div></details>` : ''}
      ${mostra && !o.encerrada ? `<p class="menor">${link('Tirar dúvida sobre esta questão', `#/nova-duvida/${av.of}/${av.id}/${it.q}`)}</p>` : ''}</section>`;
  }).join('');
}
tela('aluno', 'resultado', 'Correção', ([id]) => {
  const av = aval(id); if (!av || av.rascunho || !alPodeVer(av.of)) return alNaoAchou('Esta prova não existe ou não é da sua trilha.', ['#/boletim', 'Ver o boletim']);
  const o = of(av.of), r = resp(av, alMe()), caminho = [['#/boletim', 'Boletim'], [`#/boletim/${av.of}`, o.nome], [null, av.titulo]];
  if (!r) {
    const s = alSit(av);
    return `${cab(esc(av.titulo), {rotulo: `${TIPO[av.tipo]} · ${esc(o.nome)}`, caminho})}${s === 'aberta' || s === 'proxima' ? vazio('Você ainda não entregou', `O prazo termina ${quandoDT(alJanela(av).fim).toLowerCase()}.`, btn(s === 'aberta' ? 'Fazer agora' : 'Ver quando abre', {href: `#/prova/${id}`, tipo: 'principal'})) : vazio('Você não entregou esta prova', `O prazo terminou ${quandoDT(alJanela(av).fim).toLowerCase()}${av.gabarito ? ', e ela conta como zero na média' : ''}. Se teve um motivo, fale com o professor.`, o.encerrada ? '' : btn('Falar com o professor', {href: `#/nova-duvida/${av.of}/${av.id}`}))}`;
  }
  const n = notaAv(av, alMe()), m = n != null ? mediaTurma(av) : null, erros = n != null && av.modo !== 'pdf' && alErros().some(e => e.av.id === id);
  return `${cab(esc(av.titulo), {rotulo: `${TIPO[av.tipo]} · ${esc(o.nome)} · peso ${PESO[av.tipo]}`, sub: `Enviada ${quando(r.em, r.hora).toLowerCase()}${r.corrPor && n != null ? ` · corrigida por ${esc(nomeDe(r.corrPor))}` : ''}`, caminho, acoes: `${btn('Comprovante', {href: `#/enviada/${id}`})}${erros ? btn('Refazer o que errei', {href: `#/revisar/${av.of}`, icone: 'revisar'}) : ''}`})}
  <div class="pilha-g">${n == null ? aviso('', `<strong>Entregue e em correção.</strong> Suas respostas estão abaixo. A nota aparece aqui quando o professor liberar, e você recebe um aviso.`)
    : numeros([{valor: nota10(n), rotulo: 'Sua nota (0 a 10)'}, {valor: `${alNum(Math.round(pontos(av, r) * 10) / 10)} de ${alNum(pontosMax(av))}`, rotulo: 'Pontos'}, {valor: nota10(m), rotulo: 'Média da turma'}, {valor: nota10(media(alMe(), av.of)), rotulo: `Sua média em ${o.nome}`, href: `#/boletim/${av.of}`}])}
  <div class="pilha">${alCorrecao(av, r, n != null)}</div></div>`;
});

/* ---------- Revisar meus erros ---------- */
tela('aluno', 'revisar', 'Revisar meus erros', ([filtro = '']) => {
  const todos = alErros(), rev = alRev(), ofs = unico(todos.map(e => e.of));
  const v = todos.filter(e => !filtro || e.of === filtro), pend = v.filter(e => !rev[e.k]?.ok), feitos = v.filter(e => rev[e.k]?.ok);
  const card = e => {
    const st = rev[e.k], Q = e.Q, aberto = st && st.ok === false;
    const corpo = Q.tipo === 'objetiva'
      ? `<form class="pilha" data-envia="al-refazer" data-k="${e.k}"><ul class="alternativas" role="radiogroup" aria-label="Alternativas">${Q.alts.map((t, i) => `<li><label class="alternativa"><input type="radio" name="alt" value="${i}"><span class="letra">${'ABCDE'[i]})</span><span>${esc(t)}</span></label></li>`).join('')}</ul><div class="acoes"><button class="btn btn-secundario">Conferir</button></div></form>`
      : `<form class="pilha" data-envia="al-refazer-txt" data-k="${e.k}">${campo('Tente de novo', area('txt', '', 4, 'placeholder="Escreva a sua solução. Depois compare com a resolução."'))}<div class="acoes"><button class="btn btn-secundario">Ver a resolução e comparar</button></div></form>`;
    return `<article class="cartao questao cartao-cor ${corDe(e.of)}" id="rev-${e.k.replace('/', '-')}"><div class="linha-entre"><p class="rotulo">${esc(of(e.of).nome)} · ${esc(Q.assunto)} · ${esc(e.av.titulo.split(' · ')[0])}, questão ${e.n}</p>${st?.ok ? selo('Acertou ao refazer', 'ok') : aberto ? selo('Ainda não', 'atencao') : ''}</div><p class="texto">${esc(Q.txt)}</p>
      ${st?.ok ? `<div class="resolucao">${esc(Q.exp)}</div>` : corpo}
      ${aberto ? `<div class="resolucao"><p class="rotulo">Resolução</p><p>${esc(Q.exp)}</p></div>` : ''}
      <p class="menor">${link('Ver a sua resposta na prova', `#/resultado/${e.av.id}`)}${of(e.of).encerrada ? '' : ` · ${link('Tirar dúvida sobre esta questão', `#/nova-duvida/${e.of}/${e.av.id}/${e.it.q}`)}`}</p></article>`;
  };
  return `${cab('Revisar meus erros', {sub: 'As questões que você errou nas provas já corrigidas. Refaça sem olhar a resolução e confira. É o melhor treino para as olimpíadas.'})}
  ${todos.length ? `${abas('#/revisar', [['', 'Todas', todos.filter(e => !rev[e.k]?.ok).length], ...ofs.map(x => [x, of(x).nome, todos.filter(e => e.of === x && !rev[e.k]?.ok).length || ''])], filtro)}
  <div class="pilha-g">${pend.length ? `<div class="pilha">${pend.map(card).join('')}</div>` : aviso('ok', `<strong>Você refez tudo${filtro ? ` de ${esc(of(filtro).nome)}` : ''}.</strong> Quando sair uma nota nova, as questões erradas aparecem aqui.`)}
  ${feitos.length ? `<details class="mais-itens"><summary>Já refiz e acertei (${feitos.length})</summary><div class="pilha">${feitos.map(card).join('')}</div></details>` : ''}</div>`
  : vazio('Nenhuma questão errada', 'Quando uma prova for corrigida, as questões que você errou aparecem aqui para refazer.', btn('Ver provas e listas', {href: '#/avaliacoes'}))}`;
});
ENVIA['al-refazer'] = (d, f) => {
  if (d.alt == null) return avisar('Escolha uma alternativa.', {tom: 'erro'});
  const [av, q] = f.dataset.k.split('/'), Q = S.questoes[q], ok = +d.alt === Q.certa;
  alRev()[f.dataset.k] = {ok, em: HOJE};
  refazer(); avisar(ok ? 'Certo! Essa você já domina.' : 'Ainda não. Leia a resolução e tente entender o passo que faltou.', {tom: ok ? 'ok' : 'erro'});
};
ENVIA['al-refazer-txt'] = async (d, f) => {
  if (!String(d.txt || '').trim()) return avisar('Escreva a sua tentativa antes de ver a resolução.', {tom: 'erro'});
  const q = f.dataset.k.split('/')[1], Q = S.questoes[q];
  const r = await janela({titulo: 'Compare com a resolução', ok: 'Acertei', cancelar: 'Ainda não acertei', corpo: `<div class="resolucao"><p class="rotulo">Sua tentativa</p><p class="texto-do-aluno">${esc(d.txt)}</p></div><div class="resolucao"><p class="rotulo">Resolução</p><p>${esc(Q.exp)}</p></div><p>A sua solução chega à mesma conclusão, com cada passo justificado?</p>`});
  alRev()[f.dataset.k] = {ok: !!r, em: HOJE};
  refazer(); avisar(r ? 'Muito bem. Questão revisada.' : 'Sem problema. Ela fica aqui para você tentar de novo.');
};

/* ---------- Dúvidas ---------- */
tela('aluno', 'duvidas', 'Minhas dúvidas', ([aba = '']) => {
  const v = alDuvidas(), f = aba ? v.filter(d => d.status === aba) : v;
  return `${cab('Minhas dúvidas', {sub: 'Pergunte sobre uma aula, uma questão ou a matéria. Quem responde é a monitoria ou o professor da disciplina, e você recebe um aviso no sininho.', acoes: btn('Nova dúvida', {href: '#/nova-duvida', tipo: 'principal', icone: 'mais'})})}
  ${abas('#/duvidas', [['', 'Todas', v.length], ['aberta', 'Esperando resposta', v.filter(d => d.status === 'aberta').length], ['respondida', 'Respondidas', v.filter(d => d.status === 'respondida').length], ['resolvida', 'Resolvidas']], aba)}
  ${f.length ? tabela(['Dúvida', 'Disciplina', 'Enviada', 'Situação'], f.map(d => ({c: [esc(d.titulo), esc(of(d.of)?.nome || ''), quando(d.em, d.hora), alSeloDuvida(d)], ir: `#/duvida/${d.id}`}))) : vazio(aba ? 'Nada nesta situação' : 'Você ainda não mandou dúvidas', 'Dúvida não é vergonha: é assim que se aprende. Mande a sua, com foto da folha se ajudar.', btn('Mandar uma dúvida', {href: '#/nova-duvida'}))}
  ${aviso('', `Prefere conversar ao vivo? Veja os ${link('plantões de dúvida', '#/plantoes')} da monitoria, no Meet.`)}`;
});
function alContextoDuvida(d) {
  const av = d.av && aval(d.av), a = d.aula && S.aulas[d.aula];
  if (av) { const n = d.q ? av.itens.findIndex(i => i.q === d.q) + 1 : 0; return `Sobre ${link(`${esc(av.titulo)}${n ? `, questão ${n}` : ''}`, alLinkAv(av))}`; }
  if (a) return `Sobre a aula ${link(esc(a.tema) || dm(a.data), `#/aula/${a.id}`)}`;
  return '';
}
tela('aluno', 'duvida', 'Dúvida', ([id]) => {
  const d = (S.duvidas || []).find(x => x.id === id);
  if (!d || d.aluno !== alMe()) return alNaoAchou('Esta dúvida não existe ou não é sua.', ['#/duvidas', 'Ver minhas dúvidas']);
  const o = of(d.of), ctx = alContextoDuvida(d);
  const falas = [alFala(d.txt + (d.foto ? `\n(foto: ${d.foto})` : ''), 'Você', quando(d.em, d.hora).toLowerCase(), true), ...(d.respostas || []).map(r => alFala(r.txt + (r.foto ? `\n(foto: ${r.foto})` : ''), r.por === alMe() ? 'Você' : `${esc(nomeDe(r.por))} · ${alPapelNa(r.por, d.of)}`, quando(r.em, r.hora).toLowerCase(), r.por === alMe()))].join('');
  const acao = d.status === 'respondida' ? `${aviso('', '<strong>Responderam a sua dúvida.</strong> Se ficou claro, marque como resolvida. Se não, pergunte de novo logo abaixo.')}<div class="acoes">${btn('Isso resolveu a minha dúvida', {ac: 'al-duvida-ok', dados: {id}, tipo: 'principal', icone: 'ok'})}</div>`
    : d.status === 'aberta' ? aviso('', '<strong>Esperando resposta.</strong> A monitoria costuma responder em até 2 dias. Você recebe um aviso no sininho.')
    : aviso('ok', '<strong>Dúvida resolvida.</strong> Se surgir outra coisa, pergunte de novo abaixo.');
  return `${cab(esc(d.titulo), {rotulo: `${esc(o?.nome || '')}${ctx ? '' : ''}`, sub: ctx, caminho: [['#/duvidas', 'Minhas dúvidas'], [null, d.titulo]], acoes: alSeloDuvida(d)})}
  <div class="media pilha-g"><div class="conversa">${falas}</div>${acao}
  <form class="cartao pilha" data-envia="al-duvida-resp" data-id="${id}">${campo(d.status === 'aberta' ? 'Quer acrescentar algo?' : 'Ainda tenho dúvida', area('txt', '', 3, 'placeholder="Escreva o que ainda não ficou claro."'))}<div class="linha-entre">${arquivo('foto', 'Anexar foto', '.jpg,.jpeg,.png,.pdf')}<button class="btn btn-secundario">Mandar</button></div></form></div>`;
}, {depois: ([id]) => { const d = (S.duvidas || []).find(x => x.id === id); if (d && d.aluno === alMe() && d.status === 'respondida' && !d.lidaAluno) { d.lidaAluno = true; refazer(); } }});
ACOES['al-duvida-ok'] = d => { const x = S.duvidas.find(y => y.id === d.id); if (!x) return; x.status = 'resolvida'; x.lidaAluno = true; refazer(); avisar('Dúvida marcada como resolvida. Obrigado por avisar.'); };
function alAvisarEquipe(d, titulo) {
  const o = of(d.of); if (!o) return;
  notificar(o.prof, titulo, `${eu().nome} · ${o.nome}: ${d.titulo}`, `#/duvida/${d.id}`, 'prof');
  if (o.monitor) notificar(o.monitor, titulo, `${eu().nome} · ${o.nome}: ${d.titulo}`, `#/duvida/${d.id}`, 'monitor');
}
ENVIA['al-duvida-resp'] = (v, f) => {
  const d = S.duvidas.find(x => x.id === f.dataset.id); if (!d) return;
  const txt = String(v.txt || '').trim(); if (txt.length < 3) return avisar('Escreva o que ainda não ficou claro.', {tom: 'erro'});
  (d.respostas ||= []).push({por: alMe(), em: HOJE, hora: AGORA, txt, foto: v.foto || ''});
  d.status = 'aberta'; d.lidaAluno = true;
  alAvisarEquipe(d, 'Aluno respondeu numa dúvida');
  refazer(); avisar('Mandado. Você recebe um aviso quando responderem.');
};

/* Nova dúvida: de uma disciplina, de uma aula ou de uma questão de prova. */
tela('aluno', 'nova-duvida', 'Nova dúvida', ([ofId = '', ref = '', q = '']) => {
  const os = minhasOfertas(), o = os.find(x => x.id === ofId) || null, av = ref && aval(ref), a = ref && S.aulas[ref];
  const Q = av && q ? S.questoes[q] : null, n = Q ? av.itens.findIndex(i => i.q === q) + 1 : 0;
  const ctx = av ? `<div class="resolucao"><p class="rotulo">Sobre ${esc(av.titulo)}${n ? `, questão ${n}` : ''}</p>${Q ? `<p class="texto">${esc(Q.txt)}</p>` : ''}</div>` : a ? `<div class="resolucao"><p class="rotulo">Sobre a aula de ${quando(a.data, a.ini).toLowerCase()}</p><p class="texto">${esc(a.tema)}</p></div>` : '';
  const pl = (S.plantoes || []).filter(p => p.data >= HOJE && (!o || p.of === o.id) && minhasOfertasIds().includes(p.of)).sort((x, y) => (x.data + x.ini).localeCompare(y.data + y.ini))[0];
  const titulo = av ? `${av.titulo.split(' · ')[0]}${n ? `, questão ${n}` : ''}: ` : a ? `Aula de ${dm(a.data)}: ` : '';
  return `${cab('Nova dúvida', {sub: 'Escreva como se estivesse falando com a monitoria. Quanto mais você contar o que tentou, melhor a resposta.', caminho: [['#/duvidas', 'Minhas dúvidas'], [null, 'Nova dúvida']]})}
  <form class="media pilha" data-envia="al-nova-duvida" data-ref="${esc(ref)}" data-q="${esc(q)}">${ctx}
    ${campo('Disciplina', escolha('of', [['', 'Escolha a disciplina'], ...os.map(x => [x.id, x.nome])], o?.id || ''))}
    ${campo('Sua pergunta, em uma linha', entrada('titulo', titulo, 'text', 'maxlength="90" placeholder="Ex.: Posso dividir os dois lados por x?"'))}
    ${campo('Explique o que você tentou', area('txt', '', 5, 'placeholder="Ex.: Fatorei e cheguei em (x − 2)(x − 3), mas não sei o que fazer com o sinal."'), {ajuda: 'Não mande a resposta de uma prova aberta pedindo correção: a monitoria explica o caminho, não dá a resposta.'})}
    <div class="campo"><span class="campo-rotulo">Foto da folha (se ajudar)</span>${arquivo('foto', 'Escolher foto', '.jpg,.jpeg,.png,.pdf')}</div>
    <div class="acoes"><button class="btn">Mandar a dúvida</button>${btn('Cancelar', {href: '#/duvidas'})}</div>
    ${pl ? `<p class="menor texto-suave">Próximo plantão de ${esc(of(pl.of).nome)}: ${quando(pl.data, pl.ini).toLowerCase()}. ${link('Ver os plantões', `#/disciplina/${pl.of}/plantoes`)}</p>` : ''}</form>`;
});
ENVIA['al-nova-duvida'] = (v, f) => {
  if (!v.of) return avisar('Escolha a disciplina.', {tom: 'erro'});
  const titulo = String(v.titulo || '').trim(), txt = String(v.txt || '').trim();
  if (titulo.length < 5) return avisar('Escreva a pergunta em uma linha.', {tom: 'erro'});
  if (txt.length < 10) return avisar('Conte um pouco do que você tentou.', {tom: 'erro'});
  const ref = f.dataset.ref, d = {id: novoId('d'), aluno: alMe(), of: v.of, titulo, txt, foto: v.foto || '', em: HOJE, hora: AGORA, status: 'aberta', lidaAluno: true, respostas: []};
  if (ref && aval(ref)) { d.av = ref; if (f.dataset.q) d.q = f.dataset.q; } else if (ref && S.aulas[ref]) d.aula = ref;
  (S.duvidas ||= []).unshift(d);
  alAvisarEquipe(d, 'Nova dúvida de aluno');
  salvar(); ir(`#/duvida/${d.id}`); avisar('Dúvida enviada. Você recebe um aviso quando responderem.');
};

/* ---------- Plantões de dúvida (todas as disciplinas) ---------- */
tela('aluno', 'plantoes', 'Plantões de dúvida', () => {
  const v = (S.plantoes || []).filter(p => minhasOfertasIds().includes(p.of)).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  return `${cab('Plantões de dúvida', {sub: 'Encontros no Meet com a monitoria, fora do horário da aula. Inscreva-se para a monitoria saber quantos vão.', caminho: [['#/duvidas', 'Minhas dúvidas'], [null, 'Plantões']], acoes: btn('Mandar uma dúvida por escrito', {href: '#/nova-duvida'})})}
  <div class="pilha-g">${secao('Próximos', alPlantoes(v.filter(p => p.data >= HOJE), {mostraDisc: true}))}${v.some(p => p.data < HOJE) ? secao('Já aconteceram', alPlantoes(v.filter(p => p.data < HOJE).reverse(), {mostraDisc: true})) : ''}</div>`;
});

/* ---------- Boletim ---------- */
tela('aluno', 'boletim', 'Boletim', ([x = '']) => {
  if (x && x !== 'anteriores') return alBoletimDisc(x);
  const me = alMe(), ant = x === 'anteriores', os = ant ? alAnteriores() : minhasOfertas(), todas = [...os, ...(!ant && minhasOfertasIds().includes('ger') ? [GERAL] : [])];
  const ms = os.map(o => media(me, o.id)).filter(v => v != null), g = ms.length ? soma(ms, v => v) / ms.length : null, notaMin = S.config?.notaMin ?? 6;
  const linhas = todas.map(o => { const f = o.geral ? null : frequencia(me, o.id), m = media(me, o.id), n = avsDa(o.id).filter(a => a.gabarito).length; return {c: [`<span class="linha-p"><span class="ponto-cor ${corDe(o.id)}" aria-hidden="true"></span>${esc(o.nome)}</span>${ant ? `<br><span class="menor texto-suave">${esc(trilhaNome(o.trilha))}</span>` : ''}`, o.geral ? '<span class="menor texto-suave">Juntam as disciplinas</span>' : esc(nomeDe(o.prof)), f ? barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`}) : '—', `${n}`, `<strong>${nota10(m)}</strong>${m != null && m < notaMin ? ' ' + selo('abaixo de ' + notaMin, 'atencao') : ''}`], ir: `#/boletim/${o.id}`}; });
  return `${cab('Boletim', {sub: `Média de cada disciplina: lista vale peso ${S.config?.pesoLista ?? 1} e simulado vale peso ${S.config?.pesoSimulado ?? 2}. A nota só aparece depois que o professor libera.`, acoes: btn('Imprimir ou salvar em PDF', {ac: 'al-imprimir', icone: 'imprimir'})})}
  ${abas('#/boletim', [['', esc(trilhaNome(eu().trilha))], ['anteriores', 'Anteriores', alAnteriores().length]], ant ? 'anteriores' : '')}
  ${os.length ? `<div class="pilha-g">${numeros([{valor: nota10(g), rotulo: ant ? 'Média das anteriores' : 'Média geral'}, ...(ant ? [] : [{valor: `${freqGeral(me)}%`, rotulo: `Frequência (mínimo ${FREQ_MIN()}%)`, href: '#/faltas'}, {valor: alAbertas().length, rotulo: 'Provas abertas', href: '#/avaliacoes'}, {valor: alErros().filter(e => !alRev()[e.k]?.ok).length, rotulo: 'Questões para refazer', href: '#/revisar'}])])}
  ${tabela(['Disciplina', 'Professor', 'Frequência', ['Provas corrigidas'], ['Média']], linhas)}
  ${ant ? '' : secao('Documentos', `<div class="grade-3">${cartaoLink({ir: '#/declaracao', titulo: 'Declaração para a escola', txt: 'De matrícula ou de frequência, pronta para imprimir.'})}${cartaoLink({ir: '#/certificados', titulo: 'Certificados', txt: `${plural((S.certificados || []).filter(c => c.aluno === me).length, 'certificado', 'certificados')} de cursos que você terminou.`})}${cartaoLink({ir: '#/ficha', titulo: 'Minha ficha', txt: 'Os dados que a coordenação tem de você.'})}</div>`)}</div>`
  : vazio('Nada por aqui ainda', 'Quando você terminar uma disciplina, ela aparece aqui com a média final.')}`;
});
function alBoletimDisc(id) {
  const o = of(id); if (!o || !alPodeVer(id)) return alNaoAchou('Esta disciplina não existe ou não é sua.', ['#/boletim', 'Ver o boletim']);
  const me = alMe(), avs = avsDa(id).filter(a => !a.rascunho), m = media(me, id), f = o.geral ? null : frequencia(me, id), notaMin = S.config?.notaMin ?? 6;
  return `${cab(`Boletim de ${esc(o.nome)}`, {rotulo: esc(trilhaNome(o.trilha)), sub: o.geral ? 'Simulados que juntam as disciplinas. Não entram na média de cada uma.' : `Professor: ${pessoa(o.prof)}`, caminho: [['#/boletim', 'Boletim'], [null, o.nome]], acoes: o.geral ? '' : btn('Abrir a disciplina', {href: `#/disciplina/${id}`})})}
  <div class="pilha-g">${numeros([{valor: nota10(m), rotulo: o.encerrada ? 'Média final' : 'Média até agora'}, ...(f ? [{valor: `${f.pct}%`, rotulo: `Frequência (mínimo ${FREQ_MIN()}%)`, href: o.encerrada ? `#/disciplina/${id}/aulas` : '#/faltas'}, {valor: f.perdeu, rotulo: f.abonadas ? `Faltas (+${f.abonadas} abonada${f.abonadas > 1 ? 's' : ''})` : 'Faltas', href: o.encerrada ? `#/disciplina/${id}/aulas` : '#/faltas'}] : []), {valor: avs.filter(a => a.gabarito).length, rotulo: 'Provas corrigidas'}])}
  ${m != null && m < notaMin && !o.encerrada ? aviso('atencao', `<strong>Sua média está abaixo de ${notaMin}.</strong> Refaça as questões que errou em ${link('Revisar meus erros', `#/revisar/${id}`)} e mande as suas dúvidas para a monitoria.`) : ''}
  ${tabela(['Prova', 'Tipo', 'Data', 'Situação', ['Sua nota'], ['Turma']], avs.slice().reverse().map(a => ({c: [esc(a.titulo), `${TIPO[a.tipo]} · peso ${PESO[a.tipo]}`, dm(alJanela(a).ini), alSeloAv(a), `<strong>${nota10(notaAv(a, me))}</strong>`, nota10(a.gabarito ? mediaTurma(a) : null)], ir: alLinkAv(a)})), {vazioTxt: 'Nenhuma prova ainda.'})}
  <p class="menor texto-suave">A coluna "Turma" mostra a média de todos. Ninguém vê a sua nota além de você, do professor e da coordenação.</p></div>`;
}

/* ---------- Faltas e justificativas ---------- */
tela('aluno', 'faltas', 'Faltas', () => {
  const v = alMinhasFaltas().filter(f => !alOfDaFalta(f).encerrada), dias = S.config?.prazoJustificarDias ?? 7;
  return `${cab('Faltas', {sub: `Falta com justificativa aceita não conta. Você tem ${dias} dias depois da aula para justificar, com o motivo e, se tiver, um comprovante.`, acoes: btn('Declaração de frequência', {href: '#/declaracao', icone: 'certificado'})})}
  <div class="pilha-g"><div class="grade">${minhasOfertas().map(o => { const f = frequencia(alMe(), o.id); return cartaoLink({ir: `#/disciplina/${o.id}/aulas`, titulo: esc(o.nome), cor: corDe(o.id), corpo: `${barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`})}<p class="menor">${f.exata * 100 < FREQ_MIN() && f.total >= 3 ? `<strong>Abaixo do mínimo de ${FREQ_MIN()}%.</strong> ` : ''}${plural(f.perdeu, 'falta', 'faltas')} em ${plural(f.total, 'aula dada', 'aulas dadas')}${f.abonadas ? ` · ${plural(f.abonadas, 'abonada', 'abonadas')}` : ''}</p>`}); }).join('')}</div>
  ${secao('Aulas que você perdeu', v.length ? tabela(['Disciplina', 'Aula', 'Data', 'Situação'], v.map(f => { const a = S.aulas[f.aula]; return {c: [esc(of(a.of).nome), esc(a.tema) || 'Tema a definir', `${SEM[diaDe(a.data)]}, ${dm(a.data)}, ${hr(a.ini)}`, alSeloFalta(f)], ir: `#/justificar/${f.id}`}; })) : `<div class="cartao tudo-certo">${ico('ok', 22)}<div><p class="texto"><strong>Nenhuma falta</strong></p><p class="menor texto-suave">Você participou de todas as aulas até agora.</p></div></div>`)}</div>`;
});
tela('aluno', 'justificar', 'Justificar falta', ([id]) => {
  const f = S.faltas.find(x => x.id === id);
  if (!f || f.aluno !== alMe() || !S.aulas[f.aula]) return alNaoAchou('Esta falta não existe ou não é sua.', ['#/faltas', 'Ver as faltas']);
  const a = S.aulas[f.aula], o = of(a.of), j = f.just, prazo = alPrazoJust(f);
  const topo = cab(`Falta em ${esc(o.nome)}`, {rotulo: 'Justificativa', sub: `${quando(a.data, a.ini)} às ${hr(a.fim)} · aula: ${link(esc(a.tema) || 'tema a definir', `#/aula/${a.id}`)}`, caminho: [['#/faltas', 'Faltas'], [null, `${o.nome}, ${dm(a.data)}`]], acoes: alSeloFalta(f)});
  if (j) {
    const conversa = `<div class="conversa">${alFala(`${j.tipo}: ${j.motivo}${j.anexo ? `\nComprovante: ${j.anexo}` : ''}`, 'Você', dma(j.em), true)}${j.status !== 'analise' ? alFala(j.resp || (j.status === 'aceita' ? 'Justificativa aceita.' : 'Justificativa não aceita.'), `${esc(nomeDe(j.respPor))} · ${alPapelNa(j.respPor, a.of)}`, dma(j.respEm)) : ''}</div>`;
    const estado = j.status === 'analise' ? aviso('', `<strong>Em análise.</strong> O professor ou a coordenação vai responder. Você recebe um aviso no sininho.`)
      : j.status === 'aceita' ? aviso('ok', '<strong>Aceita.</strong> Esta falta não conta na sua frequência.')
      : aviso('erro', `<strong>Não aceita.</strong> A falta continua contando.${HOJE <= prazo ? ' Ainda dá para mandar de novo com outro comprovante.' : ''}`);
    return `${topo}<div class="media pilha-g">${estado}${conversa}<div class="acoes">${j.status === 'analise' ? btn('Cancelar o pedido', {ac: 'al-cancelar-just', dados: {id}}) : ''}${j.status === 'recusada' && HOJE <= prazo && !o.encerrada ? btn('Mandar de novo', {ac: 'al-reenviar-just', dados: {id}, tipo: 'principal'}) : ''}${btn('Voltar às faltas', {href: '#/faltas'})}</div></div>`;
  }
  if (!alPodeJustificar(f)) return `${topo}<div class="media pilha-g">${aviso(f.dispensa ? '' : 'erro', f.dispensa ? '<strong>Você escolheu não justificar.</strong> A falta conta na frequência.' : `<strong>O prazo para justificar terminou em ${dm(prazo)}.</strong> A falta conta na frequência.`)}<p class="texto">Foi um caso grave, como internação ou luto? Fale com a coordenação da sua trilha pelo e-mail <strong>${esc(S.config.email)}</strong>.</p><div class="acoes">${f.dispensa ? '' : btn('Entendi, não vou justificar', {ac: 'al-dispensar', dados: {id}})}${btn('Voltar às faltas', {href: '#/faltas'})}</div></div>`;
  return `${topo}<form class="media pilha" data-envia="al-justificar" data-id="${id}">
    ${aviso('atencao', `Dá para justificar até <strong>${quando(prazo).toLowerCase()}</strong> (${S.config?.prazoJustificarDias ?? 7} dias depois da aula).`)}
    ${campo('O que aconteceu?', escolha('tipo', [['Saúde', 'Saúde'], ['Compromisso escolar', 'Compromisso escolar (prova, evento)'], ['Internet ou equipamento', 'Internet ou equipamento'], ['Motivo familiar', 'Motivo familiar'], ['Motivo religioso', 'Motivo religioso'], ['Outro', 'Outro']], 'Saúde'))}
    ${campo('Explique em poucas palavras', area('motivo', '', 4, 'placeholder="Ex.: A internet da minha casa caiu às 13h e só voltou à noite."'), {ajuda: 'Quem lê é o professor ou a coordenação. Não precisa contar detalhes de saúde: o atestado basta.'})}
    <div class="campo"><span class="campo-rotulo">Comprovante (se tiver)</span>${arquivo('anexo', 'Anexar atestado, print ou declaração')}<p class="campo-ajuda">Foto do atestado, print do aviso da operadora, declaração da escola. PDF ou imagem.</p></div>
    <div class="acoes"><button class="btn">Mandar a justificativa</button>${btn('Não vou justificar', {ac: 'al-dispensar', dados: {id}})}</div></form>`;
});
ENVIA['al-justificar'] = (v, form) => {
  const f = S.faltas.find(x => x.id === form.dataset.id); if (!f || !alPodeJustificar(f)) return avisar('Não dá mais para justificar esta falta.', {tom: 'erro'});
  const motivo = String(v.motivo || '').trim(); if (motivo.length < 10) return avisar('Explique o motivo em pelo menos uma frase.', {tom: 'erro'});
  f.just = {status: 'analise', tipo: v.tipo, motivo, anexo: v.anexo || '', em: HOJE}; f.dispensa = false;
  const o = alOfDaFalta(f), c = S.trilhas[o.trilha]?.coord;
  notificar(o.prof, 'Novo pedido de justificativa', `${eu().nome} · ${o.nome}`, '#/justificativas', 'prof');
  if (c) notificar(c, 'Novo pedido de justificativa', `${eu().nome} · ${o.nome}`, '#/justificativas', 'coord');
  registrar('Justificativas', `${eu().nome} pediu para justificar a falta de ${dm(S.aulas[f.aula].data)} em ${o.nome}`);
  refazer(); avisar('Justificativa enviada. Agora ela está em análise.');
};
ACOES['al-dispensar'] = async d => {
  const f = S.faltas.find(x => x.id === d.id); if (!f) return;
  if (!await confirmar('Não justificar esta falta?', 'Ela continua contando na frequência e sai da sua lista de pendências.', 'Não vou justificar', {cancelar: 'Voltar'})) return;
  f.dispensa = true; refazer(); avisar('Certo, a falta fica sem justificativa.', {desfazer: () => { f.dispensa = false; refazer(); }});
};
ACOES['al-cancelar-just'] = async d => {
  const f = S.faltas.find(x => x.id === d.id); if (!f?.just) return;
  if (!await confirmar('Cancelar o pedido?', 'A falta volta a ficar sem justificativa. Dentro do prazo, você pode mandar outra.', 'Cancelar o pedido', {perigo: true, cancelar: 'Manter o pedido'})) return;
  f.just = null; refazer(); avisar('Pedido cancelado.');
};
ACOES['al-reenviar-just'] = async d => {
  const f = S.faltas.find(x => x.id === d.id); if (!f?.just) return;
  if (!await confirmar('Mandar de novo?', 'A resposta anterior fica guardada no histórico do professor. Você escreve o motivo e anexa outro comprovante.', 'Continuar')) return;
  f.just = null; refazer();
};

/* ---------- Olimpíadas ---------- */
tela('aluno', 'olimpiadas', 'Olimpíadas', () => {
  const v = alOlimpiadas(), prox = v.filter(o => o.data >= HOJE), foram = v.filter(o => o.data < HOJE).reverse();
  return `${cab('Olimpíadas', {sub: 'As olimpíadas que a sua trilha prepara. Inscreva-se aqui: a coordenação cuida do resto e avisa sobre local e transporte.'})}
  <div class="pilha-g">${secao('Próximas', tabela(['Olimpíada', 'Prova', 'Inscrição até', 'Situação'], prox.map(o => ({c: [esc(o.nome), `${quando(o.data, o.hora)}`, dm(o.inscricaoAte), alSeloOlimp(o)], ir: `#/olimpiada/${o.id}`})), {vazioTxt: 'Nenhuma olimpíada marcada para a sua trilha.'}))}
  ${foram.length ? secao('Já aconteceram', tabela(['Olimpíada', 'Data', 'Resultado'], foram.map(o => ({c: [esc(o.nome), dma(o.data), alSeloOlimp(o)], ir: `#/olimpiada/${o.id}`})))) : ''}</div>`;
});
tela('aluno', 'olimpiada', 'Olimpíada', ([id]) => {
  const o = alOlimpiadas().find(x => x.id === id); if (!o) return alNaoAchou('Esta olimpíada não existe ou não é da sua trilha.', ['#/olimpiadas', 'Ver as olimpíadas']);
  const i = alInsc(o), passou = o.data < HOJE, aberta = o.inscricaoAte >= HOJE && !passou, res = o.resultado?.[alMe()];
  let estado;
  if (res) estado = aviso('ok', `<strong>Seu resultado: ${esc(res)}.</strong> Parabéns pela participação!`);
  else if (passou) estado = aviso('', i ? 'A prova já aconteceu. O resultado aparece aqui quando a organização divulgar.' : 'Você não participou desta olimpíada.');
  else if (i && alFaltaAut(o)) estado = i.autArquivo ? aviso('', `<strong>Autorização enviada ${dm(i.autEm || HOJE)}.</strong> A coordenação está conferindo. Você recebe um aviso.`)
    : `${aviso('atencao', '<strong>Falta a autorização do responsável.</strong> Sem ela você não faz a prova. Peça para o seu responsável assinar o modelo e mande a foto aqui.')}<form class="cartao pilha" data-envia="al-autorizacao" data-id="${id}"><div class="linha">${btn('Baixar o modelo de autorização', {ac: 'al-modelo-aut', dados: {id}, icone: 'download'})}</div>${campo('Foto da autorização assinada', arquivo('arquivo', 'Escolher foto ou PDF'))}<div class="acoes"><button class="btn">Mandar a autorização</button></div></form>`;
  else if (i) estado = aviso('ok', `<strong>Você está inscrito</strong> desde ${dm(i.em)}. A coordenação manda os detalhes perto da data.`);
  else if (aberta) estado = `${aviso('', `Inscrições abertas até <strong>${quando(o.inscricaoAte).toLowerCase()}</strong>.${o.autorizacao ? ' Esta olimpíada pede autorização assinada pelo responsável.' : ''}`)}<div class="acoes">${btn('Quero me inscrever', {ac: 'al-inscrever', dados: {id}, tipo: 'principal'})}</div>`;
  else estado = aviso('', `As inscrições terminaram em ${dm(o.inscricaoAte)}.`);
  return `${cab(esc(o.nome), {rotulo: 'Olimpíada', caminho: [['#/olimpiadas', 'Olimpíadas'], [null, o.nome]], acoes: alSeloOlimp(o)})}
  <div class="lado"><div class="pilha-g">${estado}${o.desc ? secao('Como é a prova', `<p class="texto">${esc(o.desc)}</p>`) : ''}
    ${!passou ? secao('Para treinar', `<p class="texto">Refaça as questões que você errou e mande dúvidas para a monitoria. ${link('Revisar meus erros', '#/revisar')} · ${link('Plantões de dúvida', '#/plantoes')}</p>`) : ''}</div>
  <aside class="cartao pilha">${definicoes([['Data da prova', `${quando(o.data, o.hora)}`], ['Local', esc(o.local)], ['Inscrição até', dma(o.inscricaoAte)], ['Autorização do responsável', o.autorizacao ? 'Precisa' : 'Não precisa']])}${i && aberta ? `<p class="menor">${btn('Cancelar a inscrição', {ac: 'al-desinscrever', dados: {id}, peq: true})}</p>` : ''}</aside></div>`;
});
ACOES['al-inscrever'] = async d => {
  const o = S.olimpiadas.find(x => x.id === d.id); if (!o || alInsc(o)) return;
  if (!await confirmar(`Inscrever-se na ${esc(o.nome)}?`, `A prova é ${quando(o.data, o.hora).toLowerCase()}, em ${esc(o.local)}.${o.autorizacao ? ' Depois você manda a autorização assinada pelo responsável.' : ''}`, 'Inscrever-me')) return;
  (o.inscritos ||= {})[alMe()] = o.autorizacao ? {em: HOJE, autorizado: false} : {em: HOJE};
  const c = S.trilhas[eu().trilha]?.coord;
  if (c) notificar(c, 'Nova inscrição em olimpíada', `${eu().nome} · ${o.nome}`, `#/olimpiada/${o.id}`, 'coord');
  registrar('Olimpíadas', `${eu().nome} se inscreveu na ${o.nome}`);
  refazer(); avisar(o.autorizacao ? 'Inscrição feita. Falta mandar a autorização do responsável.' : 'Inscrição feita.');
};
ACOES['al-desinscrever'] = async d => {
  const o = S.olimpiadas.find(x => x.id === d.id); if (!o || !alInsc(o)) return;
  if (!await confirmar('Cancelar a inscrição?', `Você sai da lista da ${esc(o.nome)}. Até ${dm(o.inscricaoAte)}, dá para se inscrever de novo.`, 'Cancelar a inscrição', {perigo: true, cancelar: 'Manter'})) return;
  delete o.inscritos[alMe()]; registrar('Olimpíadas', `${eu().nome} cancelou a inscrição na ${o.nome}`);
  refazer(); avisar('Inscrição cancelada.');
};
ACOES['al-modelo-aut'] = d => { const o = S.olimpiadas.find(x => x.id === d.id); return janela({titulo: 'Modelo de autorização', ok: 'Fechar', cancelar: '', corpo: `<div class="resolucao"><p>Eu, ____________________, responsável por <strong>${esc(eu().nome)}</strong>, autorizo a participação na <strong>${esc(o?.nome || '')}</strong>, ${o ? quando(o.data, o.hora).toLowerCase() : ''}, em ${esc(o?.local || '')}.</p><p>Assinatura: ____________________ &nbsp; Data: ___/___/_____</p></div><p class="menor texto-suave">No site, este modelo abre em PDF para imprimir. Também vale escrever à mão numa folha com o mesmo texto.</p>`}); };
ENVIA['al-autorizacao'] = (v, f) => {
  const o = S.olimpiadas.find(x => x.id === f.dataset.id), i = o && alInsc(o); if (!i) return;
  if (!v.arquivo) return avisar('Escolha a foto da autorização assinada.', {tom: 'erro'});
  Object.assign(i, {autArquivo: v.arquivo, autEm: HOJE});
  const c = S.trilhas[eu().trilha]?.coord;
  if (c) notificar(c, 'Autorização de olimpíada para conferir', `${eu().nome} · ${o.nome}`, `#/olimpiada/${o.id}`, 'coord');
  refazer(); avisar('Autorização enviada. A coordenação vai conferir.');
};

/* ---------- Mensagens da coordenação ---------- */
tela('aluno', 'mensagens', 'Mensagens', () => {
  const v = mensagensDoAluno();
  return `${cab('Mensagens da coordenação', {sub: 'Avisos para toda a sua trilha. Os recados de cada disciplina ficam no mural dela.'})}
  ${listaItens(v.map(m => ({titulo: esc(m.titulo), txt: `${esc(nomeDe(m.por))} · ${quando(m.data, m.hora)}`, ir: `#/mensagem/${m.id}`, lado: `${m.prioridade ? selo('Importante', 'aviso') : ''}${alNaoLida(m) ? selo('Nova', 'destaque') : ''}`})), {vazioTxt: 'Nenhuma mensagem da coordenação ainda.'})}`;
});
tela('aluno', 'mensagem', 'Mensagem', ([id]) => {
  const m = mensagensDoAluno().find(x => x.id === id); if (!m) return alNaoAchou('Esta mensagem não existe ou não é para a sua trilha.', ['#/mensagens', 'Ver as mensagens']);
  return `${cab(esc(m.titulo), {rotulo: m.prioridade ? 'Mensagem importante da coordenação' : 'Mensagem da coordenação', sub: `${pessoa(m.por)} · ${quando(m.data, m.hora)}`, caminho: [['#/mensagens', 'Mensagens'], [null, m.titulo]]})}
  <div class="media pilha-g"><article class="cartao"><p class="texto texto-do-aluno">${esc(m.txt)}</p></article>
  ${alNaoLida(m) ? `<div class="acoes">${btn('Li e entendi', {ac: 'al-li', dados: {id}, tipo: 'principal', icone: 'ok'})}</div><p class="menor texto-suave">A coordenação vê quem já leu. Ficou com dúvida? Responda pelo e-mail ${esc(S.config.email)}.</p>` : `<p class="texto">${selo('Você leu', 'ok')}</p>`}</div>`;
});

/* ---------- Novas: certificados, declaração e minha ficha ---------- */
const alMeusCert = () => (S.certificados || []).filter(c => c.aluno === alMe());
tela('aluno', 'certificados', 'Certificados', ([id]) => {
  if (id) {
    const c = alMeusCert().find(x => x.id === id); if (!c) return alNaoAchou('Este certificado não existe ou não é seu.', ['#/certificados', 'Ver os certificados']);
    const t = S.trilhas[c.trilha];
    return `${cab(`Certificado · ${esc(t.nome)}`, {caminho: [['#/boletim', 'Boletim'], ['#/certificados', 'Certificados'], [null, t.nome]], acoes: `${btn('Copiar o código', {ac: 'al-copiar', dados: {txt: c.codigo}, icone: 'copiar'})}${btn('Imprimir ou salvar em PDF', {ac: 'al-imprimir', tipo: 'principal', icone: 'imprimir'})}`})}
    <article class="cartao pilha-g centro estreita"><p class="rotulo">${esc(S.config.instituicao)}</p><p class="titulo">Certificado</p>
    <p class="texto">Certificamos que <strong>${esc(eu().nome)}</strong> concluiu o <strong>${esc(t.nome)} ${t.ano}</strong>, com carga de <strong>${c.horas} horas</strong> de aulas síncronas e frequência de <strong>${c.freq}%</strong>${t.fimTxt ? `, encerrado em ${esc(t.fimTxt)}` : ''}.</p>
    <p class="menor texto-suave">Emitido em ${dma(c.em)} · código de validação <span class="numero">${esc(c.codigo)}</span></p></article>`;
  }
  const v = alMeusCert(), t = S.trilhas[eu().trilha];
  return `${cab('Certificados', {sub: 'O certificado sai quando a trilha termina, para quem fica com pelo menos ' + FREQ_MIN() + '% de frequência.', caminho: [['#/boletim', 'Boletim'], [null, 'Certificados']]})}
  <div class="pilha-g">${v.length ? `<div class="grade">${v.map(c => cartaoLink({ir: `#/certificados/${c.id}`, titulo: esc(trilhaNome(c.trilha)), txt: `${c.horas} horas · frequência de ${c.freq}%`, corpo: `<div class="linha-p">${selo('Pronto', 'ok')}<span class="menor texto-suave">Emitido em ${dma(c.em)}</span></div>`})).join('')}</div>` : vazio('Nenhum certificado ainda', 'Quando você terminar uma trilha ou um curso, o certificado aparece aqui.')}
  ${t?.ativa ? `<section class="cartao pilha"><h2 class="titulo-3">${esc(trilhaNome(t.id))} · em andamento</h2><p class="texto">O certificado sai depois de ${dma(S.config.anoFim)}. Hoje a sua frequência está em <strong>${freqGeral(alMe())}%</strong>${freqGeral(alMe()) >= FREQ_MIN() ? ': no caminho certo.' : `: abaixo dos ${FREQ_MIN()}% exigidos.`}</p><p class="menor">${link('Ver as minhas faltas', '#/faltas')}</p></section>` : ''}</div>`;
});
ACOES['al-copiar'] = d => {
  if (!navigator.clipboard) { avisar('Este navegador não deixou copiar. Selecione o código e copie à mão.', {tom: 'erro'}); return; }
  navigator.clipboard.writeText(d.txt).then(() => avisar('Código copiado.')).catch(e => { console.error('Não deu para copiar o código:', e); avisar('Não deu para copiar. Selecione o código e copie à mão.', {tom: 'erro'}); });
};
tela('aluno', 'declaracao', 'Declaração', ([tipo = 'frequencia']) => {
  const p = eu(), t = S.trilhas[p.trilha], os = minhasOfertas(), freq = tipo !== 'matricula';
  const horas = soma(os, o => aulasDa(o.id).filter(a => !a.cancelada && aulaPassou(a)).length * 1.5);
  const cod = `DEC-${alCodigo(p.id, tipo, HOJE)}`;
  return `${cab('Declaração para a escola', {sub: 'Pronta para imprimir ou salvar em PDF. A escola confere pelo código, no e-mail da coordenação.', caminho: [['#/boletim', 'Boletim'], [null, 'Declaração']], acoes: btn('Imprimir ou salvar em PDF', {ac: 'al-imprimir', tipo: 'principal', icone: 'imprimir'})})}
  ${abas('#/declaracao', [['frequencia', 'De frequência'], ['matricula', 'De matrícula']], freq ? 'frequencia' : 'matricula')}
  <article class="cartao pilha-g estreita"><div class="centro pilha"><p class="rotulo">${esc(S.config.instituicao)}</p><p class="titulo">Declaração de ${freq ? 'frequência' : 'matrícula'}</p></div>
  <p class="texto">Declaramos que <strong>${esc(p.nome)}</strong>, nascido(a) em ${dma(p.nasc)}, ${p.escola ? `aluno(a) da ${esc(p.escola)} (${esc(p.serie)}), ` : ''}está matriculado(a) no <strong>${esc(t.nome)} ${t.ano}</strong>, do programa ${esc(S.config.programa)}, com aulas on-line e ao vivo de ${dma(S.config.anoIni)} a ${dma(S.config.anoFim)}.</p>
  ${freq ? `<p class="texto">Até ${dma(HOJE)}, teve <strong>${freqGeral(p.id)}% de frequência</strong>, em ${alNum(horas)} horas de aula dadas.</p>${tabela(['Disciplina', 'Horário', ['Frequência']], os.map(o => ({c: [esc(o.nome), alHorarios(o), `${frequencia(p.id, o.id).pct}%`]})), {cartao: false})}` : `<p class="texto">As aulas acontecem ${os.map(o => `${esc(o.nome)} (${alHorarios(o)})`).join('; ')}.</p>`}
  <p class="menor texto-suave">Emitida em ${dma(HOJE)} · código ${cod} · ${esc(S.config.email)}</p></article>`;
});
const AL_CAMPOS_FICHA = [['nome', 'Nome'], ['nasc', 'Data de nascimento'], ['cpf', 'CPF'], ['email', 'E-mail'], ['tel', 'Telefone'], ['escola', 'Escola'], ['serie', 'Série'], ['rua', 'Endereço'], ['respNome', 'Nome do responsável'], ['respTel', 'Telefone do responsável'], ['respEmail', 'E-mail do responsável'], ['emergTel', 'Contato de emergência'], ['outro', 'Outro']];
tela('aluno', 'ficha', 'Minha ficha', () => {
  const p = eu(), falta = camposFaltando(p), dado = (v, nome) => v ? esc(v) : `${selo('Falta', 'erro')}<span class="so-leitor"> ${nome}</span>`;
  const pedidos = (S.alPedidosFicha || []).filter(x => x.aluno === p.id);
  const bloco = (t, pares) => `<section class="cartao pilha"><h2 class="titulo-3">${t}</h2>${definicoes(pares)}</section>`;
  return `${cab('Minha ficha', {sub: 'O que a coordenação tem de você. Para mudar e-mail, telefone e escola, use Minha conta. O resto só a coordenação muda: peça a correção.', caminho: [['#/boletim', 'Boletim'], [null, 'Minha ficha']], acoes: `${btn('Editar meus contatos', {href: '#/conta'})}${btn('Pedir correção', {ac: 'al-pedir-correcao', tipo: 'principal'})}`})}
  <div class="pilha-g">${falta.length ? aviso('atencao', `<strong>Faltam dados: ${falta.join(', ')}.</strong> A coordenação precisa deles para a matrícula e para inscrever você nas olimpíadas. Peça a correção ou mande pela Minha conta.`) : ''}
  <div class="grade-2">
    ${bloco('Você', [['Nome', esc(p.nome)], ['Nascimento', p.nasc ? `${dma(p.nasc)} (${idade(p.nasc)} anos)` : dado('', 'nascimento')], ['CPF', dado(p.cpf, 'CPF')], ['E-mail', esc(p.email)], ['Telefone', dado(p.tel, 'telefone')]])}
    ${bloco('Escola', [['Escola', dado(p.escola, 'escola')], ['Rede', esc(p.rede)], ['Série', esc(p.serie)], ['Trilha no NES', esc(trilhaNome(p.trilha))], ['Entrou em', dma(p.ingresso)]])}
    ${bloco('Responsável', [['Nome', esc(p.respNome)], ['Parentesco', esc(p.respPar)], ['Telefone', dado(p.respTel, 'telefone do responsável')], ['E-mail', esc(p.respEmail)], ['Emergência', `${esc(p.emergNome)} · ${esc(p.emergTel)}`]])}
    ${bloco('Endereço e autorizações', [['Endereço', `${esc(p.rua)}, ${esc(p.bairro)}`], ['Cidade', `${esc(p.cidade)} · ${esc(p.cep)}`], ['Termo de matrícula', p.termo ? 'Assinado' : dado('', 'termo assinado')], ['Uso de imagem', p.imagem ? 'Autorizado' : 'Não autorizado'], ['Atendimento', [p.sabatista ? 'Guarda o sábado: provas em outro horário' : '', p.especial ? 'Tempo extra em simulados' : ''].filter(Boolean).join('<br>') || 'Nenhum']])}
  </div>
  <p class="menor texto-suave">Dados de saúde e as anotações da equipe ficam só com a coordenação e não aparecem aqui. Se precisar mudar algo sobre saúde, fale direto com a coordenação.</p>
  ${pedidos.length ? secao('Pedidos de correção', listaItens(pedidos.map(x => ({titulo: `${esc(x.campoNome)}: ${esc(x.txt)}`, txt: `Enviado ${quando(x.em).toLowerCase()}`, lado: selo('Esperando a coordenação', 'atencao')})))) : ''}</div>`;
});
ACOES['al-pedir-correcao'] = async () => {
  const r = await janela({titulo: 'Pedir correção na ficha', ok: 'Mandar o pedido', corpo: `${campo('O que está errado ou faltando?', escolha('campo', AL_CAMPOS_FICHA, camposFaltando(eu()).length ? ({CPF: 'cpf', escola: 'escola', 'telefone do responsável': 'respTel'}[camposFaltando(eu())[0]] || 'outro') : 'nome'))}${campo('Como deve ficar', area('txt', '', 3, 'placeholder="Ex.: o CPF é 000.000.000-00. Se for documento, a coordenação pode pedir uma foto."'))}`, valida: v => String(v.txt || '').trim().length < 3 ? 'Escreva como deve ficar.' : ''});
  if (!r) return;
  const nomeCampo = AL_CAMPOS_FICHA.find(([k]) => k === r.campo)?.[1] || 'Outro';
  (S.alPedidosFicha ||= []).push({id: novoId('pf'), aluno: alMe(), campo: r.campo, campoNome: nomeCampo, txt: r.txt.trim(), em: HOJE, status: 'enviado'});
  const c = S.trilhas[eu().trilha]?.coord;
  const para = c ? [[c, 'coord']] : Object.values(S.pessoas).filter(p => p.papeis.includes('admin')).map(p => [p.id, 'admin']);
  for (const [id, pap] of para) notificar(id, 'Pedido de correção na ficha', `${eu().nome} · ${nomeCampo}`, `#/pessoa/${alMe()}`, pap);
  registrar('Ficha', `${eu().nome} pediu correção na própria ficha (${nomeCampo})`);
  refazer(); avisar('Pedido enviado à coordenação.');
};

/* ---------- Menu, busca e mapa ---------- */
Object.assign(PAI, {'nova-duvida': PAI['nova-duvida'] || 'duvidas', plantoes: PAI.plantoes || 'duvidas', declaracao: PAI.declaracao || 'boletim', ficha: PAI.ficha || 'boletim'});
PAI.certificados ??= 'boletim';

BUSCA_FONTES.push(() => {
  if (papel() !== 'aluno') return [];
  return [
    ...alDuvidas().map(d => ({t: d.titulo, sub: `${of(d.of)?.nome || ''} · ${AL_DUV[d.status][0]}`, ir: `#/duvida/${d.id}`, tipo: 'Dúvida'})),
    ...alOlimpiadas().map(o => ({t: o.nome, sub: `${dma(o.data)} · ${o.local}`, ir: `#/olimpiada/${o.id}`, tipo: 'Olimpíada'})),
    ...mensagensDoAluno().map(m => ({t: m.titulo, sub: `Coordenação · ${dm(m.data)}`, ir: `#/mensagem/${m.id}`, tipo: 'Mensagem'})),
    ...alMinhasFaltas().map(f => { const a = S.aulas[f.aula]; return {t: `Falta em ${of(a.of).nome}`, sub: `${dma(a.data)} · ${f.just ? AL_JUST[f.just.status][0] : 'sem justificativa'}`, ir: `#/justificar/${f.id}`, tipo: 'Falta'}; }),
    ...alMeusCert().map(c => ({t: `Certificado · ${trilhaNome(c.trilha)}`, sub: `${c.horas} horas`, ir: `#/certificados/${c.id}`, tipo: 'Certificado'})),
    {t: 'Nova dúvida', sub: 'Perguntar à monitoria', ir: '#/nova-duvida', tipo: 'Página'},
    {t: 'Plantões de dúvida', sub: 'Encontros no Meet com a monitoria', ir: '#/plantoes', tipo: 'Página'},
    {t: 'Declaração para a escola', sub: 'De frequência ou de matrícula', ir: '#/declaracao', tipo: 'Página'},
    {t: 'Certificados', sub: 'Cursos que você terminou', ir: '#/certificados', tipo: 'Página'},
    {t: 'Minha ficha', sub: 'Os dados que a coordenação tem de você', ir: '#/ficha', tipo: 'Página'},
  ];
});

MAPA.push({grupo: 'Aluno: Lucas (PETI 3 Regular)', quem: ['lucas', 'aluno'], telas: [
  ['inicio', 'Início: mensagem importante, aula agora e o que fazer'],
  ['disciplinas', 'Disciplinas'], ['disciplinas/anteriores', 'Disciplinas anteriores'],
  ['disciplina/alg', 'Disciplina: mural'], ['disciplina/alg/aulas', 'Disciplina: aulas'], ['disciplina/alg/provas', 'Disciplina: provas e listas'],
  ['disciplina/alg/materiais', 'Disciplina: materiais com "já vi"'], ['disciplina/alg/plantoes', 'Disciplina: plantões de dúvida'], ['disciplina/valg', 'Disciplina encerrada (só leitura)'],
  ['aula/alg-13-1', 'Aula de agora, com "Entrar na aula"'], ['aula/geo-13-1', 'Aula em que faltou'], ['aula/alg-12-1', 'Aula passada, com vídeo e materiais'], ['aula/tn-13-2', 'Aula sem link do Meet ainda'],
  ['agenda', 'Agenda da semana'], ['agenda/semana/1', 'Agenda: semana que vem'], ['agenda/mes', 'Agenda do mês'],
  ['avaliacoes', 'Provas e listas: abertas'], ['avaliacoes/proximas', 'Provas e listas: próximas'], ['avaliacoes/entregues', 'Provas e listas: entregues'], ['avaliacoes/corrigidas', 'Provas e listas: corrigidas'],
  ['prova/alg-l3', 'Prova questão por questão (com rascunho)'], ['prova/com-l3', 'Prova em página inteira'], ['prova/geo-l3', 'Prova em PDF, com envio de foto'],
  ['prova/tn-l2', 'Prova que ainda não abriu'], ['prova/geo-l2', 'Prova já entregue'],
  ['enviada/alg-l2', 'Comprovante do envio'], ['resultado/tn-s1', 'Correção com nota e resolução'], ['resultado/geo-s1', 'Correção de prova em PDF'], ['resultado/com-l2', 'Entregue, em correção'],
  ['revisar', 'Revisar meus erros'], ['revisar/tn', 'Revisar: só Teoria dos Números'],
  ['duvidas', 'Minhas dúvidas'], ['duvida/d1', 'Dúvida respondida'], ['duvida/d5', 'Dúvida resolvida'], ['nova-duvida/alg/alg-l3/A3', 'Nova dúvida sobre uma questão'], ['plantoes', 'Plantões de dúvida'],
  ['boletim', 'Boletim'], ['boletim/alg', 'Boletim de uma disciplina'], ['boletim/anteriores', 'Boletim: anteriores'],
  ['faltas', 'Faltas'], ['justificar/f-lucas-geo-13-1', 'Justificar falta (formulário)'], ['justificar/f-lucas-com-12-1', 'Justificativa em análise'],
  ['justificar/f-lucas-alg-5-2', 'Justificativa aceita'], ['justificar/f-lucas-com-4-1', 'Justificativa não aceita'], ['justificar/f-lucas-tn-9-2', 'Prazo para justificar encerrado'],
  ['olimpiadas', 'Olimpíadas'], ['olimpiada/oba', 'Olimpíada com inscrição aberta'], ['olimpiada/obmep', 'Olimpíada: inscrito'], ['olimpiada/canguru', 'Olimpíada com resultado'],
  ['mensagens', 'Mensagens da coordenação'], ['mensagem/m1', 'Mensagem com "Li e entendi"'],
  ['certificados', 'Certificados'], ['certificados/ct1', 'Certificado para imprimir'], ['declaracao', 'Declaração de frequência'], ['declaracao/matricula', 'Declaração de matrícula'], ['ficha', 'Minha ficha'],
]});
MAPA.push({grupo: 'Aluno: outros casos', quem: ['julia', 'aluno'], telas: [['inicio', 'Júlia, aluna do PETI 3 Avançado'], ['disciplina/alga/provas', 'Júlia: provas de Álgebra'], ['prova/alga-l2', 'Júlia: lista aberta'], ['duvidas', 'Júlia: nenhuma dúvida (vazio)'], ['revisar/tna', 'Júlia: revisar Teoria dos Números']]});
MAPA.push({grupo: 'Aluno: Ravi (Pré-PETI)', quem: ['ravi', 'aluno'], telas: [['inicio', 'Ravi: início com a ficha incompleta'], ['ficha', 'Ravi: ficha com CPF faltando'], ['olimpiada/canguru', 'Ravi: menção honrosa'], ['disciplinas/anteriores', 'Ravi: nenhuma anterior (vazio)'], ['certificados', 'Ravi: sem certificado (vazio)']]});
MAPA.push({grupo: 'Aluno: horário especial e autorização', quem: ['ana', 'aluno'], telas: [['prova/geo-s2', 'Ana (sabatista): simulado em outro horário']]});
MAPA.push({grupo: 'Aluno: tempo extra', quem: ['joao', 'aluno'], telas: [['prova/geo-s2', 'João: simulado com tempo extra']]});
MAPA.push({grupo: 'Aluno: frequência baixa', quem: ['bruna', 'aluno'], telas: [['inicio', 'Bruna: frequência abaixo do mínimo'], ['faltas', 'Bruna: faltas'], ['olimpiada/obmep', 'Bruna: falta a autorização do responsável']]});
