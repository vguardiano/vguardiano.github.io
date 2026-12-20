/* Olimpo · protótipo 7 · área Administração (papel 'admin').
   Início com pendências, trilhas (lista, página com abas, criar em passos, editar e excluir), pessoas,
   catálogo de disciplinas, importar a planilha de inscrição, mudar de trilha, encerrar o ano, ano letivo,
   papéis, privacidade (LGPD), configurações, Visualizar como e Registro de ações.
   Todo nome global começa com "ad" (ver CONVENCOES.md). */

/* ---------- Dados da área ---------- */
EXTRAS.push(s => {
  /* Disciplinas-modelo: ao criar uma trilha, o admin escolhe daqui e diz quem ensina e quando. */
  s.adCatalogo = [
    {id: 'alg', nome: 'Álgebra', cor: 'alg', ementa: 'Equações, funções, inequações, polinômios e desigualdades clássicas, do básico ao nível de olimpíada.'},
    {id: 'geo', nome: 'Geometria', cor: 'geo', ementa: 'Triângulos, semelhança, circunferência, áreas e construções, sempre com demonstração.'},
    {id: 'com', nome: 'Combinatória', cor: 'com', ementa: 'Contagem, casa dos pombos, invariantes, jogos e probabilidade.'},
    {id: 'tn', nome: 'Teoria dos Números', cor: 'tn', ementa: 'Divisibilidade, primos, MDC, congruências e equações diofantinas.'},
    {id: 'ari', nome: 'Aritmética', cor: 'ari', ementa: 'Operações, frações, proporção e porcentagem, para quem está começando.'},
  ];
  /* Quem ainda não criou a senha, e quando o link foi mandado de novo. */
  s.adSemAcesso = ['olivia', 'theo', 'hugo', 'katia', 'leo'];
  s.adLinks = {leo: '2027-05-03', katia: '2027-04-28'};
  /* Um ex-monitor, desativado, que pediu a exclusão dos dados. */
  s.pessoas['ad-rui'] = {id: 'ad-rui', nome: 'Rui Antunes', papeis: ['monitor'], ativo: false, email: 'rui.antunes@exemplo.com', tel: telFalso('ad-rui'), cpf: cpfFalso('ad-rui'), nasc: '2003-04-12', formacao: 'Graduação em Matemática (em andamento)', rua: 'Rua do Sobrado, 88', bairro: 'Vila Serena', cidade: 'Maceió/AL', cep: '57000-000', obs: [], adSaiu: '2027-03-19'};
  /* LGPD: quem vê o quê, os pedidos dos titulares, o termo de imagem e por quanto tempo os dados ficam. */
  s.adPrivacidade = {
    quemVe: {cpf: ['coord'], saude: ['coord', 'prof', 'monitor'], endereco: ['coord'], responsavel: ['coord', 'prof']},
    guarda: {saiu: '2', notas: '5', log: '5', imagem: 'ano'},
    termo: 'Autorizo o NES a usar fotos e vídeos em que o aluno aparece, feitos em aulas, simulados e eventos do programa, só para divulgar as atividades do próprio programa. A autorização vale enquanto o aluno estiver no programa e pode ser retirada a qualquer momento, pelo e-mail de contato.',
    pedidos: [
      {id: 'lg1', pessoa: 'enzo', quem: 'Responsável (mãe)', tipo: 'correcao', txt: 'A data de nascimento do Enzo está errada na ficha. O certo é 14/03/2010.', em: '2027-05-06', status: 'aberto'},
      {id: 'lg2', pessoa: 'ad-rui', quem: 'O próprio', tipo: 'exclusao', txt: 'Saí do programa em março. Peço que apaguem os meus dados pessoais.', em: '2027-04-29', status: 'aberto'},
      {id: 'lg3', pessoa: 'clara', quem: 'Responsável (pai)', tipo: 'correcao', txt: 'Trocar o telefone do responsável: o número antigo foi cancelado.', em: '2027-04-20', status: 'atendido', resp: 'Telefone trocado na ficha.', respEm: '2027-04-22'},
    ],
  };
  s.adEncerrar = {certificados: null, anoNovo: null, arquivadas: null};
  s.adRascunho = null;
  s.adImport = null;
  s.log.push(
    {em: '2027-05-08', hora: '16:20', por: 'sonia', cat: 'Trilhas', txt: 'Trocou o monitor de Combinatória em PETI 2 Avançado', ir: '#/trilha/p2a/disciplinas'},
    {em: '2027-05-03', hora: '09:05', por: 'sonia', cat: 'Pessoas', txt: 'Mandou de novo o link de primeiro acesso para Léo Bittencourt', ir: '#/pessoa/leo'},
    {em: '2027-04-22', hora: '15:40', por: 'sonia', cat: 'Privacidade', txt: 'Atendeu o pedido de correção de dados de Clara Menezes', ir: '#/privacidade/pedidos'},
    {em: '2027-04-12', hora: '14:00', por: 'sonia', cat: 'Alunos', txt: 'Importou 6 alunos para Pré-PETI', ir: '#/trilha/pre/alunos'},
    {em: '2027-03-19', hora: '11:10', por: 'sonia', cat: 'Pessoas', txt: 'Desativou Rui Antunes', ir: '#/pessoas/desativados'},
    {em: '2027-02-10', hora: '10:30', por: 'sonia', cat: 'Ano letivo', txt: 'Acrescentou o feriado Emancipação de Alagoas (16/09)', ir: '#/ano-letivo'},
    {em: '2027-02-01', hora: '10:00', por: 'sonia', cat: 'Certificados', txt: 'Gerou 3 certificados do Curso de Verão NES', ir: '#/certificados'},
    {em: '2027-01-29', hora: '18:00', por: 'sonia', cat: 'Trilhas', txt: 'Encerrou Curso de Verão NES 2027', ir: '#/trilha/ver'},
  );
  s.log.sort((a, b) => (b.em + b.hora).localeCompare(a.em + a.hora));
});

/* ---------- Contas da área ---------- */
const AD_DIAS = [1, 2, 3, 4, 5, 6].map(i => [String(i), SEMANA_LONGA[i]]);
const AD_CORES = [['alg', 'Cor 1'], ['geo', 'Cor 2'], ['com', 'Cor 3'], ['tn', 'Cor 4'], ['ger', 'Cor 5'], ['ari', 'Cor 6']];
const AD_LGPD = {correcao: 'Correção', exclusao: 'Exclusão', acesso: 'Cópia dos dados'};
const AD_CAL_ANTIGAS = {ver: ['2027-01-04', '2027-01-29'], jun: ['2026-08-03', '2026-11-27']};
const adAtivas = () => Object.values(S.trilhas).filter(t => t.ativa);
const adOfertas = tid => Object.values(S.ofertas).filter(o => o.trilha === tid);
const adAtiva = id => !!(id && S.pessoas[id]?.ativo);
const adSemCoord = t => !adAtiva(t.coord);
const adComPapel = (...ps) => Object.values(S.pessoas).filter(p => p.ativo && ps.some(x => p.papeis.includes(x))).sort((a, b) => a.nome.localeCompare(b.nome));
const adSlotTxt = ([d, i, f]) => `${SEMANA_LONGA[d]}, ${hr(i)} às ${hr(f)}`;
const adAnoDe = iso => iso ? +iso.slice(0, 4) : +HOJE.slice(0, 4);
const adAnoAtual = () => +S.config.anoIni.slice(0, 4);
const adNome = id => `<span class="nome-pessoa">${retrato(id)}<strong>${esc(nomeDe(id))}</strong></span>`;
const adSemAcesso = () => (S.adSemAcesso || []).map(id => S.pessoas[id]).filter(p => p?.ativo);
const adPedidosAbertos = () => (S.adPrivacidade?.pedidos || []).filter(p => p.status === 'aberto').sort((a, b) => a.em.localeCompare(b.em));
const adPrazoLgpd = p => difDias(HOJE, somaDias(p.em, 15));
const adDarPapel = (id, pap) => { const p = S.pessoas[id]; if (p && !p.papeis.includes(pap)) p.papeis.push(pap); };
const adNomeRepetido = (nome, ano, menos = '') => Object.values(S.trilhas).some(t => t.id !== menos && t.ano === ano && semAcento(t.nome) === semAcento(nome.trim()));
const adMediaAluno = (aluno, tid) => { const v = adOfertas(tid).map(o => media(aluno, o.id)).filter(x => x != null); return v.length ? soma(v, x => x) / v.length : null; };
const adFreqTrilha = tid => { const os = adOfertas(tid).filter(o => !o.encerrada && alunosDa(o.id).length); return os.length ? Math.round(soma(os, o => freqOferta(o.id)) / os.length) : null; };
const adEmAlerta = tid => unico(alertas(adOfertas(tid).filter(o => !o.encerrada)).map(x => x.aluno));
/* Nome curto: o ano só aparece quando há duas trilhas ativas com o mesmo nome (depois de abrir o ano novo). */
const adNomeCurto = t => adAtivas().filter(x => x.nome === t.nome).length > 1 ? `${t.nome} ${t.ano}` : t.nome;
const adTitulo = t => `${esc(t.nome)} <span class="texto-suave">(${t.ano} · ${esc(t.modalidade)})</span>`;
const adRegistrar = (cat, txt, ir = '') => { registrar(cat, txt); if (ir) S.log[0].ir = ir; };
const adPassos = (lista, atual, base = '') => { const k = lista.findIndex(x => x[0] === atual); return `<ol class="passos-fluxo" aria-label="Passos">${lista.map(([id, t], i) => i === k ? `<li aria-current="step">${t}</li>` : i < k && base ? `<li class="feito"><a class="link-discreto" href="${base}${id ? '/' + id : ''}">${t}</a></li>` : `<li${i < k ? ' class="feito"' : ''}>${t}</li>`).join('')}</ol>`; };
const adConfere = (ok, html) => `<li class="${ok ? 'confere-ok' : 'confere-falta'}"><span aria-hidden="true">${ok ? ico('ok', 14) : '!'}</span><span><span class="so-leitor">${ok ? 'Pronto: ' : 'Falta: '}</span>${html}</span></li>`;
const adNao = '<span class="texto-suave">Não</span>';

/* Calendário de uma trilha: o dela, ou o do ano letivo. */
function adCal(t) {
  const a = AD_CAL_ANTIGAS[t.id];
  const ini = t.inicio || a?.[0] || S.config.anoIni, fim = t.fim || a?.[1] || S.config.anoFim;
  const rec = t.recesso !== undefined ? t.recesso : a ? null : S.config.recesso;
  return {ini, fim, rec, freq: t.freqMin ?? S.config.freqMin, semanas: Math.ceil((difDias(ini, fim) + 1) / 7)};
}
function adAndamento(t) {
  const c = adCal(t);
  if (!t.ativa) return `Encerrada em ${dma(c.fim)}`;
  if (HOJE < c.ini) return `Começa em ${dma(c.ini)}`;
  if (HOJE > c.fim) return `Terminou em ${dma(c.fim)}`;
  return `Semana ${Math.floor(difDias(c.ini, HOJE) / 7) + 1} de ${c.semanas}`;
}
const adNoRecesso = (c, d) => c.rec && d >= c.rec[0] && d <= c.rec[1];
const adFeriado = d => (S.feriados || []).find(f => f.data === d);

/* Horários: dois batem quando é o mesmo dia e os intervalos se cruzam. */
const adBate = (a, b) => +a[0] === +b[0] && a[1] < b[2] && b[1] < a[2];
function adChoqueTrilha(tid, slot, ignorar = '') {
  for (const o of adOfertas(tid)) if (!o.encerrada && o.id !== ignorar) for (const s of o.slots) if (adBate(s, slot)) return o;
  return null;
}
function adChoquePessoa(pid, slots, ignorar = '') {
  if (!pid) return '';
  for (const o of Object.values(S.ofertas)) {
    if (o.encerrada || o.id === ignorar || (o.prof !== pid && o.monitor !== pid)) continue;
    for (const s of o.slots) if (slots.some(x => adBate(s, x))) return `${nomeDe(pid)} já tem ${o.nome} (${S.trilhas[o.trilha]?.nome || ''}) na ${SEMANA_LONGA[s[0]].toLowerCase()}, às ${hr(s[1])}.`;
  }
  return '';
}
function adValidaSlot(x, sufixo = '') {
  const d = x['dia' + sufixo], i = x['ini' + sufixo], f = x['fim' + sufixo];
  if (!d || !i || !f) return 'Preencha o dia, o início e o fim do horário.';
  if (f <= i) return 'O fim da aula precisa ser depois do início.';
  return '';
}
const adCamposSlot = (x = {}, sufixo = '') => `<div class="campos campos-horario">${campo('Dia', escolha('dia' + sufixo, [['', 'Escolha'], ...AD_DIAS], x.dia ? String(x.dia) : ''))}${campo('Início', entrada('ini' + sufixo, x.ini || '', 'time'))}${campo('Fim', entrada('fim' + sufixo, x.fim || '', 'time'))}</div>`;

/* Aulas de um horário, dentro do calendário da trilha. Só cria aula futura quando pedido:
   assim nenhuma aula que já passou vira falta (o bug B-130-1). Feriado já nasce cancelado. */
function adGerarAulas(o, slot, {soFuturas = false} = {}) {
  const t = S.trilhas[o.trilha], c = adCal(t), seg = segundaDa(c.ini), suf = o.slots.indexOf(slot) + 1 || 1, marca = Date.now().toString(36).slice(-4);
  let n = 0;
  for (let s = 1; s <= c.semanas + 1; s++) {
    const data = somaDias(seg, (s - 1) * 7 + +slot[0] - 1);
    if (data < c.ini || adNoRecesso(c, data) || (soFuturas && data <= HOJE)) continue;
    if (data > c.fim) break;
    const id = `${o.id}-${s}-${soFuturas ? marca : suf}`, fer = adFeriado(data);
    S.aulas[id] = {id, of: o.id, semana: s, data, ini: slot[1], fim: slot[2], tema: '', desc: '', cancelada: fer ? `Feriado: ${fer.nome}` : '', materiais: []};
    n++;
  }
  return n;
}
function adCriarOferta(tid, modelo, prof, monitor, slots, op = {}) {
  const id = novoId('o');
  const o = S.ofertas[id] = {id, nome: modelo.nome, trilha: tid, prof, monitor: monitor || null, cor: modelo.cor, slots: slots.map(s => [+s[0], s[1], s[2]]), nova: true};
  const n = soma(o.slots, s => adGerarAulas(o, s, op));
  const tn = S.trilhas[tid].nome;
  if (prof) notificar(prof, 'Você vai dar uma disciplina nova', `${o.nome} · ${tn}`, '#/inicio', 'prof');
  if (monitor) notificar(monitor, 'Você é monitor de uma disciplina nova', `${o.nome} · ${tn}`, '#/inicio', 'monitor');
  return n;
}
/* Apagar sem deixar nada apontando para o vazio (as outras telas leem aula, prova e disciplina pelo id). */
function adApagarAulas(ids) {
  const v = new Set(ids);
  ids.forEach(i => delete S.aulas[i]);
  S.faltas = S.faltas.filter(f => !v.has(f.aula));
  S.substituicoes = (S.substituicoes || []).filter(x => !v.has(x.aula));
  (S.duvidas || []).forEach(d => { if (v.has(d.aula)) delete d.aula; });
}
function adApagarOfertas(ids) {
  const v = new Set(ids), avs = S.avaliacoes.filter(a => v.has(a.of)).map(a => a.id), vav = new Set(avs);
  adApagarAulas(Object.values(S.aulas).filter(a => v.has(a.of)).map(a => a.id));
  S.avaliacoes = S.avaliacoes.filter(a => !vav.has(a.id));
  avs.forEach(a => delete S.respostas[a]);
  S.prazos = (S.prazos || []).filter(p => !vav.has(p.av));
  for (const k of ['avisos', 'duvidas', 'plantoes', 'anotacoes']) S[k] = (S[k] || []).filter(x => !v.has(x.of));
  ids.forEach(i => delete S.ofertas[i]);
}
function adApagarTrilha(tid) {
  adApagarOfertas(adOfertas(tid).map(o => o.id));
  for (const k of ['certificados', 'familias', 'substituicoes']) S[k] = (S[k] || []).filter(x => x.trilha !== tid);
  S.avisos = S.avisos.filter(a => a.trilha !== tid);
  (S.olimpiadas || []).forEach(o => { o.trilhas = (o.trilhas || []).filter(x => x !== tid); });
  delete S.trilhas[tid];
}
/* Baixar uma planilha (CSV com ponto e vírgula, que o Excel abre direto). */
function adBaixar(nome, linhas) {
  const txt = '\uFEFF' + linhas.map(l => l.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], {type: 'text/csv;charset=utf-8'}));
  a.download = nome; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avisar(`Planilha ${nome} baixada.`);
}
/* Para onde leva uma linha do Registro de ações. */
function adDestinoLog(l) {
  const fixo = {'Visualizar como': '#/ver-como', Mensagens: '#/mensagens', Avaliações: '#/avaliacoes', Questões: '#/pedidos', 'Ano letivo': '#/ano-letivo', Privacidade: '#/privacidade/pedidos', Configurações: '#/configuracoes', Certificados: '#/certificados'};
  let d = l.ir || fixo[l.cat] || '';
  if (!d) {
    const t = Object.values(S.trilhas).sort((a, b) => b.nome.length - a.nome.length).find(x => l.txt.includes(x.nome));
    const p = Object.values(S.pessoas).find(x => l.txt.includes(x.nome));
    d = t ? `#/trilha/${t.id}` : p ? `#/pessoa/${p.id}` : '';
  }
  return d && existeRota(d) ? d : '';
}

/* ---------- Pendências do admin: só o que é dele; o dia a dia de cada trilha fica com a coordenação ---------- */
PENDENCIAS.admin.push(() => {
  const v = [], ativas = Object.values(S.ofertas).filter(o => !o.encerrada && S.trilhas[o.trilha]?.ativa);
  for (const t of adAtivas().filter(adSemCoord)) v.push({nivel: 'erro', titulo: `${adNomeCurto(t)} está sem coordenação`, txt: 'Enquanto isso, a frequência, as justificativas e as aulas desta trilha não chegam a ninguém.', link: `#/trilha/${t.id}`, acao: 'Escolher coordenação'});
  const semProf = ativas.filter(o => !adAtiva(o.prof));
  if (semProf.length) v.push({nivel: 'erro', titulo: plural(semProf.length, 'disciplina sem professor', 'disciplinas sem professor'), nomes: semProf.map(o => [`${o.nome} (${S.trilhas[o.trilha].nome})`, `#/trilha/${o.trilha}/disciplinas`]), link: `#/trilha/${semProf[0].trilha}/disciplinas`, acao: 'Escolher professor'});
  const semMon = ativas.filter(o => !adAtiva(o.monitor));
  if (semMon.length) v.push({nivel: 'atencao', titulo: plural(semMon.length, 'disciplina sem monitor', 'disciplinas sem monitor'), txt: 'Sem monitor, a correção fica toda com o professor.', nomes: semMon.map(o => [`${o.nome} (${S.trilhas[o.trilha].nome})`, `#/trilha/${o.trilha}/disciplinas`]), link: `#/trilha/${semMon[0].trilha}/disciplinas`, acao: 'Escolher monitor'});
  const inc = fichasIncompletas();
  if (inc.length) v.push({nivel: 'atencao', titulo: plural(inc.length, 'ficha incompleta', 'fichas incompletas'), txt: 'Falta CPF, escola, telefone do responsável ou o termo assinado.', nomes: inc.map(p => [p.nome, `#/pessoa/${p.id}`]), link: '#/pessoas/incompletas', acao: 'Completar'});
  const lg = adPedidosAbertos();
  if (lg.length) { const pz = adPrazoLgpd(lg[0]); v.push({nivel: pz <= 3 ? 'erro' : 'atencao', titulo: plural(lg.length, 'pedido sobre dados pessoais', 'pedidos sobre dados pessoais'), txt: `A lei dá 15 dias para responder. O mais antigo ${pz < 0 ? 'já passou do prazo' : pz === 0 ? 'vence hoje' : `vence em ${plural(pz, 'dia', 'dias')}`}.`, link: '#/privacidade/pedidos', acao: 'Responder'}); }
  const sa = adSemAcesso();
  if (sa.length) v.push({nivel: 'neutro', titulo: `${plural(sa.length, 'pessoa ainda não entrou', 'pessoas ainda não entraram')} pela primeira vez`, txt: 'Dá para mandar o link de primeiro acesso de novo.', nomes: sa.map(p => [p.nome, `#/pessoa/${p.id}`]), link: '#/pessoas/sem-acesso', acao: 'Mandar o link'});
  const falta = difDias(HOJE, S.config.anoFim);
  if (falta >= 0 && falta <= 180 && !S.adEncerrar?.arquivadas) v.push({nivel: falta <= 30 ? 'atencao' : 'neutro', titulo: `O ano letivo termina em ${dma(S.config.anoFim)}`, txt: `Faltam ${plural(Math.ceil(falta / 7), 'semana', 'semanas')}. Veja o que precisa estar pronto antes de encerrar.`, link: '#/encerrar-ano', acao: 'Ver o que falta'});
  return v;
});

/* ---------- Início ---------- */
function adTabelaTrilhas(ts, encerradas = false) {
  const cols = encerradas ? ['Trilha', 'Coordenação', ['Disciplinas'], 'Terminou em'] : ['Trilha', 'Coordenação', ['Disciplinas'], ['Alunos'], 'Frequência média', 'Andamento'];
  return tabela(cols, ts.map(t => {
    const os = adOfertas(t.id), f = adFreqTrilha(t.id), r = adEmAlerta(t.id).length;
    const nome = `<strong>${esc(encerradas ? t.nome : adNomeCurto(t))}</strong>${encerradas ? ` <span class="texto-suave">${t.ano}</span>` : ''}`;
    const coord = adSemCoord(t) ? (encerradas ? '<span class="texto-suave">—</span>' : selo('Sem coordenação', 'erro')) : pessoa(t.coord);
    return {ir: `#/trilha/${t.id}`, busca: t.nome, c: encerradas ? [nome, coord, os.length, `<span class="numero">${dma(adCal(t).fim)}</span>`]
      : [nome, coord, os.length, alunosDaTrilha(t.id).length, f == null ? '<span class="texto-suave">sem aulas ainda</span>' : `${barraFreq(f)}${r ? `<p class="menor texto-suave">${plural(r, 'aluno em alerta', 'alunos em alerta')}</p>` : ''}`, adAndamento(t)]};
  }), {vazioTxt: encerradas ? 'Nenhuma trilha encerrada ainda.' : 'Nenhuma trilha ativa. Crie a primeira.'});
}
tela('admin', 'inicio', 'Início', () => {
  const p = pendencias(), h = +AGORA.slice(0, 2), oi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const al = Object.values(S.pessoas).filter(x => x.ativo && x.papeis.includes('aluno'));
  const eq = Object.values(S.pessoas).filter(x => x.ativo && x.papeis.some(y => y !== 'aluno'));
  return `${cab(`${oi}, ${esc(primeiroNome(euId()))}`, {sub: p.length ? `${plural(p.length, 'coisa espera', 'coisas esperam')} por você. O dia a dia de cada trilha fica com a coordenação dela.` : 'Nada esperando por você agora.', acoes: btn('Cadastrar pessoa', {href: '#/nova-pessoa', icone: 'pessoa'}) + btn('Criar trilha', {href: '#/nova-trilha', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha-g">
    ${secao('O que precisa de você', listaPend(p))}
    ${numeros([{valor: al.length, rotulo: 'Alunos ativos', href: '#/pessoas/alunos'}, {valor: eq.length, rotulo: 'Na equipe', href: '#/pessoas/equipe'}, {valor: adAtivas().length, rotulo: 'Trilhas ativas', href: '#/trilhas'}, {valor: adSemAcesso().length, rotulo: 'Sem primeiro acesso', href: '#/pessoas/sem-acesso'}])}
    ${secao('Trilhas ativas', adTabelaTrilhas(adAtivas()), {acao: link('Ver todas, com as encerradas', '#/trilhas')})}
    ${secao('Últimas ações', listaItens(S.log.slice(0, 5).map(l => ({titulo: esc(l.txt), txt: `${esc(nomeDe(l.por))} · ${quando(l.em, l.hora).toLowerCase()}`, ir: adDestinoLog(l), lado: selo(esc(l.cat))}))), {acao: link('Ver o registro completo', '#/log')})}
  </div>`;
});

/* ---------- Trilhas ---------- */
tela('admin', 'trilhas', 'Trilhas', ([aba = '']) => {
  const at = adAtivas(), en = Object.values(S.trilhas).filter(t => !t.ativa);
  return `${cab('Trilhas', {sub: 'Uma trilha é um curso do ano, com disciplinas, horários e alunos. Clique na linha para abrir.', acoes: btn('Criar trilha', {href: '#/nova-trilha', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha">${abas('#/trilhas', [['', 'Ativas', at.length], ['encerradas', 'Encerradas', en.length]], aba)}
  ${aba === 'encerradas' ? `<p class="menor texto-suave">Trilha encerrada fica só para consulta: notas, frequência e certificados continuam guardados.</p>${adTabelaTrilhas(en, true)}` : adTabelaTrilhas(at)}</div>`;
});

tela('admin', 'trilha', 'Trilha', ([id, aba = '', mes = '']) => {
  const t = S.trilhas[id];
  if (!t) return `${cab('Trilha não encontrada', {caminho: [['#/trilhas', 'Trilhas'], [null, 'Não encontrada']]})}${vazio('Esta trilha não existe mais', 'Ela pode ter sido excluída. Veja a lista de trilhas.', btn('Ver as trilhas', {href: '#/trilhas'}))}`;
  const os = adOfertas(id), al = alunosDaTrilha(id);
  const semC = t.ativa && adSemCoord(t) ? aviso('atencao', `<div class="linha-entre"><p><strong>Esta trilha está sem coordenação.</strong> Ninguém acompanha a frequência, as justificativas e as aulas dela.</p>${btn('Escolher coordenação', {ac: 'ad-coord', dados: {id}, tipo: 'principal'})}</div>`) : '';
  const corpo = {'': adAbaVisao, disciplinas: adAbaDisciplinas, alunos: adAbaAlunos, calendario: adAbaCalendario}[aba];
  return `${cab(adTitulo(t), {caminho: [['#/trilhas', 'Trilhas'], [null, t.nome]], sub: t.ativa ? '' : `Encerrada em ${dma(adCal(t).fim)}. Fica só para consulta.`, acoes: btn('Editar', {ac: 'ad-editar-trilha', dados: {id}, icone: 'caneta'}) + btn('Excluir', {ac: 'ad-excluir-trilha', dados: {id}, tipo: 'perigo', icone: 'lixo'})})}
  <div class="pilha-g">${semC}${abas(`#/trilha/${id}`, [['', 'Visão geral'], ['disciplinas', 'Disciplinas', os.length], ['alunos', 'Alunos', t.ativa ? al.length : ''], ['calendario', 'Calendário']], aba)}
  ${corpo ? corpo(t, mes) : vazio('Esta parte da trilha não existe', '', btn('Voltar à visão geral', {href: `#/trilha/${id}`}))}</div>`;
});

function adCartaoCalendario(t, {comAgenda = true} = {}) {
  const c = adCal(t);
  return `<section class="cartao pilha" aria-labelledby="ad-cal-${t.id}"><div class="linha-entre"><h2 class="titulo-3" id="ad-cal-${t.id}">Calendário</h2>
    <div class="acoes">${t.ativa ? btn('Alterar frequência', {ac: 'ad-freq', dados: {id: t.id}, peq: true}) + btn('Editar o calendário', {ac: 'ad-calendario', dados: {id: t.id}, peq: true}) : ''}${comAgenda ? btn('Ver o mês', {href: `#/trilha/${t.id}/calendario`, peq: true}) : ''}</div></div>
    ${definicoes([['Andamento', adAndamento(t)], ['Período', `<span class="numero">${dma(c.ini)} a ${dma(c.fim)}</span>`], ['Recesso', c.rec ? `<span class="numero">${dma(c.rec[0])} a ${dma(c.rec[1])}</span>` : 'Sem recesso'], ['Modalidade', esc(t.modalidade)], ['Frequência exigida', `<span class="numero">${c.freq}%</span>`], t.criadaPor ? ['Criada por', `${pessoa(t.criadaPor)} em ${dma(t.criadaEm)}`] : null])}</section>`;
}
function adAbaVisao(t) {
  const os = adOfertas(t.id), al = alunosDaTrilha(t.id), f = adFreqTrilha(t.id), r = adEmAlerta(t.id), cp = S.pessoas[t.coord];
  const coord = adSemCoord(t) ? `<p class="texto texto-suave">Ninguém coordena esta trilha.</p>`
    : `<div class="linha">${retrato(t.coord)}<div><p class="texto"><strong>${pessoa(t.coord)}</strong></p><p class="menor"><a class="link-discreto" href="mailto:${esc(cp.email)}">${esc(cp.email)}</a> · <span class="numero">${esc(cp.tel)}</span></p></div></div>`;
  return `<div class="duas"><section class="cartao pilha" aria-labelledby="ad-coord-${t.id}"><div class="linha-entre"><h2 class="titulo-3" id="ad-coord-${t.id}">Coordenação</h2>${t.ativa ? btn(adSemCoord(t) ? 'Escolher' : 'Trocar coordenação', {ac: 'ad-coord', dados: {id: t.id}, peq: true}) : ''}</div>${coord}<p class="menor texto-suave">Recebe as pendências do dia a dia: frequência, justificativas, aulas sem tema e correção atrasada.</p></section>
    ${adCartaoCalendario(t)}</div>
    ${t.ativa ? numeros([{valor: al.length, rotulo: 'Alunos', href: `#/trilha/${t.id}/alunos`}, {valor: os.length, rotulo: 'Disciplinas', href: `#/trilha/${t.id}/disciplinas`}, {valor: f == null ? '—' : `${f}%`, rotulo: 'Frequência média'}, {valor: r.length, rotulo: 'Alunos em alerta', href: '#/frequencia'}]) : ''}
    ${secao('Disciplinas', os.length ? `<div class="grade">${os.map(o => cartaoLink({ir: `#/disciplina/${o.id}`, titulo: esc(o.nome), cor: corDe(o.id), txt: `${adAtiva(o.prof) ? esc(nomeDe(o.prof)) : 'Sem professor'} · ${adAtiva(o.monitor) ? 'monitor: ' + esc(nomeDe(o.monitor)) : 'sem monitor'}`, corpo: `<p class="menor numero">${o.slots.map(adSlotTxt).join('<br>')}</p>${!adAtiva(o.monitor) && t.ativa ? `<div>${selo('Sem monitor', 'atencao')}</div>` : ''}`})).join('')}</div>` : vazio('Nenhuma disciplina ainda', 'Adicione na aba Disciplinas.'), {acao: link(t.ativa ? 'Trocar professor, monitor e horários' : 'Ver as disciplinas', `#/trilha/${t.id}/disciplinas`)})}`;
}
function adAbaDisciplinas(t) {
  const ed = t.ativa, os = adOfertas(t.id);
  const cartao = o => {
    const pessoaOuSelo = (id, txt, tom) => adAtiva(id) ? pessoa(id) : selo(txt, tom);
    return `<article class="cartao cartao-cor ${corDe(o.id)} pilha" id="of-${o.id}">
      <div class="linha-entre"><h3 class="titulo-3"><a class="link" href="#/disciplina/${o.id}">${esc(o.nome)}</a></h3>${ed ? btn('Tirar da trilha', {ac: 'ad-tirar-oferta', dados: {id: o.id}, tipo: 'perigo', peq: true, icone: 'lixo'}) : ''}</div>
      ${definicoes([
        ['Professor', `<div class="linha-p">${pessoaOuSelo(o.prof, 'Sem professor', 'erro')}${ed ? btn(adAtiva(o.prof) ? 'Trocar' : 'Escolher', {ac: 'ad-equipe', dados: {id: o.id, quem: 'prof'}, peq: true}) : ''}</div>`],
        ['Monitor', `<div class="linha-p">${pessoaOuSelo(o.monitor, 'Sem monitor', 'atencao')}${ed ? btn(adAtiva(o.monitor) ? 'Trocar' : 'Escolher', {ac: 'ad-equipe', dados: {id: o.id, quem: 'monitor'}, peq: true}) : ''}</div>`],
        ['Horários', `<ul class="lista-linhas">${o.slots.map((s, i) => `<li class="linha-entre"><span class="numero">${adSlotTxt(s)}</span>${ed ? btn('Tirar', {ac: 'ad-tirar-horario', dados: {id: o.id, i}, peq: true, tipo: 'perigo'}) : ''}</li>`).join('') || '<li class="texto-suave">Nenhum horário</li>'}</ul>${ed ? `<div>${btn('Adicionar horário', {ac: 'ad-horario', dados: {id: o.id}, peq: true, icone: 'mais'})}</div>` : ''}`],
        ['Aulas', `${plural(aulasDa(o.id).length, 'aula', 'aulas')} · ${link('ver as aulas', `#/disciplina/${o.id}/aulas`)}`],
      ])}</article>`;
  };
  const add = ed ? btn('Adicionar disciplina', {ac: 'ad-nova-oferta', dados: {id: t.id}, icone: 'mais'}) : '';
  return secao('Disciplinas', `${ed ? '<p class="menor texto-suave">Professor, monitor e horários mudam aqui. Horário novo só cria aulas daqui para a frente: nenhuma aula passada vira falta.</p>' : ''}${os.length ? `<div class="grade-2">${os.map(cartao).join('')}</div>` : vazio('Nenhuma disciplina nesta trilha', 'Adicione as disciplinas do catálogo e escolha quem ensina.', add)}`, {acao: os.length ? add : ''});
}
function adAbaAlunos(t) {
  if (!t.ativa) {
    const cs = (S.certificados || []).filter(c => c.trilha === t.id);
    return `${aviso('', 'Os alunos desta trilha já seguiram para outras. O histórico de cada um continua na ficha.')}${secao('Certificados emitidos', tabela(['Aluno', 'Código', ['Frequência'], 'Emitido em'], cs.map(c => ({ir: `#/pessoa/${c.aluno}`, c: [adNome(c.aluno), `<span class="numero">${esc(c.codigo)}</span>`, `${c.freq}%`, `<span class="numero">${dma(c.em)}</span>`]})), {vazioTxt: 'Nenhum certificado emitido para esta trilha.'}), {acao: link('Ver todos os certificados', '#/certificados')})}`;
  }
  const al = alunosDaTrilha(t.id);
  return `<div class="linha-entre"><div class="cresce">${buscador('Buscar aluno, escola ou responsável', {nome: 'alunos'})}</div><div class="acoes">${btn('Importar alunos', {href: '#/importar', icone: 'importar'})}${btn('Mudar alunos de trilha', {href: `#/migrar/${t.id}`, icone: 'mudar'})}</div></div>
  ${tabela(['Aluno', 'Escola', 'Responsável', 'Frequência', 'Ficha'], al.map(p => { const fx = camposFaltando(p); return {ir: `#/pessoa/${p.id}`, busca: `${p.nome} ${p.escola} ${p.respNome}`, c: [adNome(p.id), esc(p.escola) || '<span class="texto-suave">—</span>', `${esc(p.respNome)}<br><span class="menor texto-suave numero">${esc(p.respTel) || 'sem telefone'}</span>`, barraFreq(freqGeral(p.id)), fx.length ? `${selo('Incompleta', 'atencao')}<p class="menor texto-suave">Falta: ${fx.join(', ')}</p>` : selo('Completa', 'ok')]}; }), {vazioTxt: 'Nenhum aluno nesta trilha. Importe a planilha de inscrição ou cadastre um aluno.'})}
  ${semResultado('Nenhum aluno com esse nome.')}`;
}
function adAbaCalendario(t, mes) {
  const c = adCal(t), ofs = adOfertas(t.id).map(o => o.id);
  const ym = /^\d{4}-\d{2}$/.test(mes) ? mes : (HOJE >= c.ini && HOJE <= c.fim ? HOJE : c.ini).slice(0, 7);
  const [y, m] = ym.split('-').map(Number), mm = (a, b) => `${a}-${String(b).padStart(2, '0')}`;
  const prox = m === 12 ? mm(y + 1, 1) : mm(y, m + 1), ant = m === 1 ? mm(y - 1, 12) : mm(y, m - 1);
  const ultimo = somaDias(`${prox}-01`, -1), porDia = {};
  for (const a of Object.values(S.aulas)) if (ofs.includes(a.of) && a.data.startsWith(ym)) (porDia[a.data] ||= []).push(a);
  const dias = [];
  for (let d = segundaDa(`${ym}-01`); dias.length < 42 && !(d > ultimo && diaDe(d) === 1); d = somaDias(d, 1)) dias.push(d);
  const cel = d => {
    const fer = adFeriado(d), aulas = (porDia[d] || []).sort((a, b) => a.ini.localeCompare(b.ini));
    const itens = [fer ? `<span class="mes-item">${esc(fer.nome)}</span>` : '', adNoRecesso(c, d) && diaDe(d) % 6 ? '<span class="mes-item">Recesso</span>' : '',
      ...aulas.map(a => a.cancelada ? `<span class="mes-item ${corDe(a.of)}"><s>${hr(a.ini)} ${esc(S.ofertas[a.of].nome)}</s><span class="so-leitor"> (cancelada)</span></span>` : `<a class="mes-item ${corDe(a.of)}" href="#/disciplina/${a.of}/aulas" title="${esc(S.ofertas[a.of].nome)}${a.tema ? ': ' + esc(a.tema) : ''}">${hr(a.ini)} ${esc(S.ofertas[a.of].nome)}</a>`)].join('');
    return `<div class="mes-dia${d.slice(0, 7) !== ym ? ' fora' : ''}${d === HOJE ? ' hoje' : ''}"><span class="n">${+d.slice(8)}</span>${itens}</div>`;
  };
  const fers = (S.feriados || []).filter(f => f.data >= c.ini && f.data <= c.fim);
  return `<div class="lado"><div class="pilha">
    <div class="linha-entre"><h2 class="subtitulo">${MESES[m - 1][0].toUpperCase() + MESES[m - 1].slice(1)} de ${y}</h2><div class="acoes">${btn('Mês anterior', {href: `#/trilha/${t.id}/calendario/${ant}`, peq: true, icone: 'volta'})}${btn('Próximo mês', {href: `#/trilha/${t.id}/calendario/${prox}`, peq: true})}</div></div>
    <div class="mes" role="grid" aria-label="Aulas de ${MESES[m - 1]}">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<div class="mes-cab">${x}</div>`).join('')}${dias.map(cel).join('')}</div>
    <p class="menor texto-suave">Clique numa aula para abrir as aulas da disciplina. Aula riscada está cancelada.</p></div>
    <aside class="pilha">${adCartaoCalendario(t, {comAgenda: false})}
      <section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">Feriados no período</h2>${link('Mudar', '#/ano-letivo')}</div>${fers.length ? `<ul class="lista-linhas">${fers.map(f => `<li class="linha-entre"><span>${esc(f.nome)}</span><span class="numero menor">${dm(f.data)}</span></li>`).join('')}</ul>` : '<p class="menor texto-suave">Nenhum feriado neste período.</p>'}</section>
    </aside></div>`;
}

/* Trilha: coordenação, equipe, horários, frequência, calendário, editar e excluir */
ACOES['ad-coord'] = async d => {
  const t = S.trilhas[d.id];
  const r = await janela({titulo: `Coordenação de ${esc(t.nome)}`, ok: 'Salvar', corpo: campo('Quem coordena', escolha('c', [['', 'Escolha uma pessoa'], ...adComPapel('coord', 'prof').map(p => [p.id, `${p.nome}${trilhasDeQuemCoordena(p.id).length ? ` (já coordena ${trilhasDeQuemCoordena(p.id).map(x => S.trilhas[x].nome).join(', ')})` : ''}`])], adAtiva(t.coord) ? t.coord : '')) + '<p class="menor texto-suave">Quem ainda não tem o papel de coordenação passa a ter, e troca de papel no botão com o nome, no alto da tela.</p>', valida: x => !x.c ? 'Escolha quem vai coordenar.' : ''});
  if (!r) return;
  const antes = t.coord, p = S.pessoas[r.c], novoPapel = !p.papeis.includes('coord');
  t.coord = r.c; adDarPapel(r.c, 'coord');
  notificar(r.c, 'Você agora coordena uma trilha', t.nome, '#/inicio', 'coord');
  adRegistrar('Trilhas', `Definiu ${p.nome} na coordenação de ${t.nome} ${t.ano}`, `#/trilha/${t.id}`);
  refazer(); avisar(`${p.nome} agora coordena ${t.nome}.`, {desfazer: () => { t.coord = antes; if (novoPapel) p.papeis = p.papeis.filter(x => x !== 'coord'); refazer(); }});
};
ACOES['ad-equipe'] = async d => {
  const o = S.ofertas[d.id], prof = d.quem === 'prof', tn = S.trilhas[o.trilha].nome;
  const lista = adComPapel(prof ? 'prof' : 'monitor').filter(p => prof || p.trilha !== o.trilha);
  const r = await janela({titulo: `${prof ? 'Professor' : 'Monitor'} de ${esc(o.nome)}`, ok: 'Salvar',
    corpo: `<p class="menor texto-suave">${esc(tn)} · ${o.slots.map(adSlotTxt).join('; ')}</p>${campo(prof ? 'Quem dá a aula' : 'Quem é o monitor', escolha('quem', [...(prof ? [['', 'Escolha uma pessoa']] : [['', 'Sem monitor por enquanto']]), ...lista.map(p => [p.id, p.nome])], adAtiva(o[d.quem]) ? o[d.quem] : ''), {ajuda: prof ? 'A pessoa passa a ver a disciplina no menu dela e recebe um aviso.' : 'Alunos desta trilha não aparecem na lista: o monitor não pode ser aluno da turma.'})}`,
    valida: x => prof && !x.quem ? 'Escolha quem dá a aula.' : x.quem && x.quem === (prof ? o.monitor : o.prof) ? 'A mesma pessoa não pode ser professor e monitor da disciplina.' : adChoquePessoa(x.quem, o.slots, o.id)});
  if (!r) return;
  const antes = o[d.quem]; o[d.quem] = r.quem || null;
  if (r.quem && r.quem !== antes) notificar(r.quem, prof ? 'Você vai dar uma disciplina' : 'Você é monitor de uma disciplina', `${o.nome} · ${tn}`, '#/inicio', prof ? 'prof' : 'monitor');
  adRegistrar('Trilhas', `${r.quem ? `Pôs ${nomeDe(r.quem)} como ${prof ? 'professor' : 'monitor'}` : 'Tirou o monitor'} de ${o.nome} em ${tn}`, `#/trilha/${o.trilha}/disciplinas`);
  refazer(); avisar(r.quem ? `${nomeDe(r.quem)} agora é ${prof ? 'professor' : 'monitor'} de ${o.nome}.` : `${o.nome} ficou sem monitor.`, {desfazer: () => { o[d.quem] = antes; refazer(); }});
};
ACOES['ad-horario'] = async d => {
  const o = S.ofertas[d.id];
  const r = await janela({titulo: `Novo horário de ${esc(o.nome)}`, ok: 'Adicionar horário', corpo: `${adCamposSlot()}<p class="menor texto-suave">As aulas deste horário começam na próxima data e vão até o fim da trilha. Nenhuma aula passada é criada.</p>`,
    valida: x => { const e = adValidaSlot(x); if (e) return e; const s = [+x.dia, x.ini, x.fim], ch = adChoqueTrilha(o.trilha, s); return ch ? `Este horário bate com ${ch.nome} nesta trilha.` : adChoquePessoa(o.prof, [s], o.id) || adChoquePessoa(o.monitor, [s], o.id); }});
  if (!r) return;
  const s = [+r.dia, r.ini, r.fim]; o.slots.push(s);
  const n = adGerarAulas(o, s, {soFuturas: true});
  adRegistrar('Trilhas', `Acrescentou o horário ${adSlotTxt(s)} em ${o.nome} (${S.trilhas[o.trilha].nome})`, `#/trilha/${o.trilha}/disciplinas`);
  refazer(); avisar(`Horário acrescentado, com ${plural(n, 'aula nova', 'aulas novas')}.`);
};
ACOES['ad-tirar-horario'] = async d => {
  const o = S.ofertas[d.id], s = o.slots[+d.i];
  if (!s) return;
  if (o.slots.length === 1) return janela({titulo: 'Este é o único horário', ok: 'Entendi', cancelar: '', corpo: `<p>${esc(o.nome)} precisa de pelo menos um horário. Para tirar a disciplina da trilha, use o botão "Tirar da trilha".</p>`});
  const ids = aulasDa(o.id).filter(a => diaDe(a.data) === +s[0] && a.ini === s[1] && !aulaPassou(a)).map(a => a.id);
  if (!await confirmarExclusao(`Tirar o horário de ${SEMANA_LONGA[s[0]].toLowerCase()}, ${hr(s[1])}?`, `Somem ${plural(ids.length, 'aula futura', 'aulas futuras')} de ${esc(o.nome)}, com o tema e o material que já tiverem. As aulas que já aconteceram ficam, com a chamada.`, {ok: 'Tirar o horário'})) return;
  adApagarAulas(ids); o.slots.splice(+d.i, 1);
  adRegistrar('Trilhas', `Tirou o horário ${adSlotTxt(s)} de ${o.nome} (${S.trilhas[o.trilha].nome})`, `#/trilha/${o.trilha}/disciplinas`);
  refazer(); avisar(`Horário tirado. ${plural(ids.length, 'aula futura saiu', 'aulas futuras saíram')} da agenda.`);
};
ACOES['ad-nova-oferta'] = async d => {
  const t = S.trilhas[d.id], tem = adOfertas(t.id).map(o => o.nome), livres = S.adCatalogo.filter(c => !tem.includes(c.nome));
  if (!livres.length) return avisar('A trilha já tem todas as disciplinas do catálogo. Crie uma nova no Catálogo.', {tom: 'erro', link: '#/catalogo'});
  const r = await janela({titulo: `Adicionar disciplina em ${esc(t.nome)}`, ok: 'Adicionar', largo: true,
    corpo: `<div class="campos">${campo('Disciplina', escolha('cat', livres.map(c => [c.id, c.nome]), livres[0].id))}${campo('Professor', escolha('prof', [['', 'Escolha'], ...adComPapel('prof').map(p => [p.id, p.nome])], ''))}${campo('Monitor', escolha('monitor', [['', 'Sem monitor por enquanto'], ...adComPapel('monitor').filter(p => p.trilha !== t.id).map(p => [p.id, p.nome])], ''))}</div><p class="rotulo">Horário</p>${adCamposSlot()}<p class="menor texto-suave">As aulas começam na próxima data deste dia e vão até ${dma(adCal(t).fim)}.</p>`,
    valida: x => { if (!x.prof) return 'Escolha o professor.'; if (x.monitor && x.monitor === x.prof) return 'A mesma pessoa não pode ser professor e monitor.'; const e = adValidaSlot(x); if (e) return e; const s = [+x.dia, x.ini, x.fim], ch = adChoqueTrilha(t.id, s); return ch ? `Este horário bate com ${ch.nome} nesta trilha.` : adChoquePessoa(x.prof, [s]) || adChoquePessoa(x.monitor, [s]); }});
  if (!r) return;
  const c = S.adCatalogo.find(x => x.id === r.cat), n = adCriarOferta(t.id, c, r.prof, r.monitor, [[+r.dia, r.ini, r.fim]], {soFuturas: true});
  adRegistrar('Trilhas', `Adicionou ${c.nome} em ${t.nome} ${t.ano}`, `#/trilha/${t.id}/disciplinas`);
  refazer(); avisar(`${c.nome} adicionada, com ${plural(n, 'aula', 'aulas')}.`);
};
ACOES['ad-tirar-oferta'] = async d => {
  const o = S.ofertas[d.id], t = S.trilhas[o.trilha], nA = aulasDa(o.id).length, avs = avsDa(o.id), nR = unico(avs.flatMap(a => Object.keys(S.respostas[a.id] || {}))).length;
  if (!await confirmarExclusao(`Tirar ${esc(o.nome)} de ${esc(t.nome)}?`, `Somem ${plural(nA, 'aula', 'aulas')}, ${plural(avs.length, 'prova ou lista', 'provas e listas')} e as notas de ${plural(nR, 'aluno', 'alunos')} nesta disciplina.`, {ok: 'Tirar da trilha'})) return;
  adApagarOfertas([o.id]);
  adRegistrar('Trilhas', `Tirou ${o.nome} de ${t.nome} ${t.ano}`, `#/trilha/${t.id}/disciplinas`);
  refazer(); avisar(`${o.nome} saiu de ${t.nome}.`);
};
ACOES['ad-freq'] = async d => {
  const t = S.trilhas[d.id];
  const r = await janela({titulo: `Frequência exigida em ${esc(t.nome)}`, ok: 'Salvar', corpo: campo('Frequência exigida (%)', entrada('f', adCal(t).freq, 'number', 'min="50" max="100" step="1"'), {ajuda: `Abaixo dela, o aluno entra em alerta e a coordenação é avisada. O padrão do ano é ${S.config.freqMin}%.`}), valida: x => +x.f >= 50 && +x.f <= 100 ? '' : 'Use um número de 50 a 100.'});
  if (!r) return;
  t.freqMin = +r.f;
  adRegistrar('Trilhas', `Mudou a frequência exigida de ${t.nome} ${t.ano} para ${r.f}%`, `#/trilha/${t.id}`);
  refazer(); avisar('Frequência exigida salva.');
};
ACOES['ad-calendario'] = async d => {
  const t = S.trilhas[d.id], c = adCal(t);
  const r = await janela({titulo: `Calendário de ${esc(t.nome)}`, ok: 'Salvar', corpo: `<div class="campos">${campo('Primeiro dia', entrada('ini', c.ini, 'date'), {ajuda: 'O ano letivo da trilha vem desta data.'})}${campo('Último dia', entrada('fim', c.fim, 'date'))}${campo('Recesso: começa', entrada('ri', c.rec?.[0] || '', 'date'))}${campo('Recesso: termina', entrada('rf', c.rec?.[1] || '', 'date'))}</div><p class="menor texto-suave">As aulas já criadas não mudam de data. Para mudar um horário, use a aba Disciplinas.</p>`,
    valida: x => !x.ini || !x.fim ? 'Preencha o primeiro e o último dia.' : x.fim <= x.ini ? 'O último dia precisa ser depois do primeiro.' : !!x.ri !== !!x.rf ? 'Preencha o começo e o fim do recesso, ou deixe os dois vazios.' : x.ri && (x.rf < x.ri || x.ri < x.ini || x.rf > x.fim) ? 'O recesso precisa ficar dentro do período da trilha.' : adNomeRepetido(t.nome, adAnoDe(x.ini), t.id) ? `Já existe ${t.nome} em ${adAnoDe(x.ini)}. Mude o nome antes.` : ''});
  if (!r) return;
  Object.assign(t, {inicio: r.ini, fim: r.fim, recesso: r.ri ? [r.ri, r.rf] : null, ano: adAnoDe(r.ini)});
  adRegistrar('Trilhas', `Mudou o calendário de ${t.nome} ${t.ano}`, `#/trilha/${t.id}/calendario`);
  refazer(); avisar('Calendário salvo.');
};
ACOES['ad-editar-trilha'] = async d => {
  const t = S.trilhas[d.id];
  const r = await janela({titulo: 'Editar trilha', ok: 'Salvar', corpo: `<div class="campos">${campo('Nome', entrada('nome', t.nome, 'text', 'autocomplete="off"'), {ajuda: 'Curto: é o que aparece no menu e nas listas.'})}${campo('Modalidade', escolha('modalidade', [['Síncrona', 'Síncrona'], ['Assíncrona', 'Assíncrona']], t.modalidade))}</div><p class="menor texto-suave">O ano (${t.ano}) vem do primeiro dia de aula. Para mudar, use "Editar o calendário".</p>`,
    valida: x => !x.nome.trim() ? 'Escreva o nome da trilha.' : adNomeRepetido(x.nome, t.ano, t.id) ? `Já existe uma trilha ${x.nome.trim()} em ${t.ano}. Escolha outro nome.` : ''});
  if (!r) return;
  const antes = t.nome; Object.assign(t, {nome: r.nome.trim(), modalidade: r.modalidade});
  adRegistrar('Trilhas', `Editou ${antes}${antes !== t.nome ? ` (agora ${t.nome})` : ''}`, `#/trilha/${t.id}`);
  refazer(); avisar('Trilha salva.');
};
ACOES['ad-excluir-trilha'] = async d => {
  const t = S.trilhas[d.id], al = alunosDaTrilha(t.id);
  if (al.length) {
    if (await janela({titulo: `${esc(t.nome)} ainda tem alunos`, ok: 'Mudar os alunos de trilha', cancelar: 'Voltar', corpo: `<p>${plural(al.length, 'aluno está', 'alunos estão')} nesta trilha. Mude ${al.length === 1 ? 'o aluno' : 'todos'} para outra trilha antes de excluir: assim ninguém fica sem aula.</p>`})) ir(`#/migrar/${t.id}`);
    return;
  }
  const ids = adOfertas(t.id).map(o => o.id), nA = Object.values(S.aulas).filter(a => ids.includes(a.of)).length, nP = S.avaliacoes.filter(a => ids.includes(a.of)).length, nC = (S.certificados || []).filter(c => c.trilha === t.id).length;
  if (!await confirmarExclusao(`Excluir ${esc(t.nome)} ${t.ano}?`, `Somem ${plural(ids.length, 'disciplina', 'disciplinas')}, ${plural(nA, 'aula', 'aulas')}, ${plural(nP, 'prova ou lista', 'provas e listas')} com as notas, e ${plural(nC, 'certificado', 'certificados')}.`, {ok: 'Excluir a trilha'})) return;
  adApagarTrilha(t.id);
  adRegistrar('Trilhas', `Excluiu ${t.nome} ${t.ano}`, '#/trilhas');
  salvar(); ir(t.ativa ? '#/trilhas' : '#/trilhas/encerradas'); avisar(`${t.nome} ${t.ano} foi excluída.`);
};

/* ---------- Criar trilha, em três passos, com resumo antes de criar ---------- */
const AD_PASSOS_TRILHA = [['', 'Sobre a trilha'], ['disciplinas', 'Disciplinas'], ['resumo', 'Conferir e criar']];
const adRascunhoVazio = () => ({nome: '', modalidade: 'Síncrona', coord: '', inicio: '', fim: '', recIni: '', recFim: '', freq: S.config.freqMin, discs: {}, erros: {}, errosDisc: {}});
const adRasc = () => S.adRascunho || adRascunhoVazio();
const adFimPadrao = ini => ini && adAnoDe(ini) === adAnoAtual() && ini < S.config.anoFim ? S.config.anoFim : ini ? somaDias(ini, 16 * 7 - 3) : '';
const adIdPorNome = (nome, pap) => adComPapel(pap).find(p => semAcento(p.nome) === semAcento(String(nome || '').trim()))?.id || '';
const adDiscsMarcadas = r => S.adCatalogo.filter(c => r.discs[c.id]?.on).map(c => ({c, ...r.discs[c.id]}));
function adCalRascunho(r) { const fim = r.fim || adFimPadrao(r.inicio); return {ini: r.inicio, fim, rec: r.recIni ? [r.recIni, r.recFim] : null, semanas: r.inicio ? Math.ceil((difDias(r.inicio, fim) + 1) / 7) : 0}; }
function adContaAulas(r, slots) {
  const c = adCalRascunho(r); if (!c.ini) return {n: 0, fer: 0};
  let n = 0, fer = 0;
  for (const s of slots) for (let d = somaDias(segundaDa(c.ini), +s[0] - 1); d <= c.fim; d = somaDias(d, 7)) if (d >= c.ini && !adNoRecesso(c, d)) { n++; if (adFeriado(d)) fer++; }
  return {n, fer};
}
function adFaltasRascunho(r) {
  const f = [], ano = adAnoDe(r.inicio);
  if (!r.nome.trim()) f.push(['Falta o nome da trilha', '']);
  else if (adNomeRepetido(r.nome, ano)) f.push([`Já existe ${r.nome.trim()} em ${ano}`, '']);
  if (!r.inicio) f.push(['Falta o primeiro dia de aula', '']);
  else if (r.inicio <= HOJE) f.push(['O primeiro dia precisa ser depois de hoje', '']);
  const ds = adDiscsMarcadas(r);
  if (!ds.length) f.push(['Escolha pelo menos uma disciplina', 'disciplinas']);
  for (const d of ds) if (r.errosDisc?.[d.c.id] || !d.prof || !d.slots?.length) f.push([`${d.c.nome}: ${r.errosDisc?.[d.c.id] || 'falta o professor ou o horário'}`, 'disciplinas']);
  return f;
}
tela('admin', 'nova-trilha', 'Criar trilha', ([passo = '']) => {
  const r = adRasc();
  const topo = cab('Criar trilha', {caminho: [['#/trilhas', 'Trilhas'], [null, 'Criar trilha']], sub: 'Em três passos. As aulas são criadas sozinhas a partir do calendário e dos horários.', acoes: S.adRascunho ? btn('Começar de novo', {ac: 'ad-rascunho-limpar'}) : ''});
  const corpo = passo === 'disciplinas' ? adNovaDisciplinas(r) : passo === 'resumo' ? adNovaResumo(r) : adNovaSobre(r);
  return `${topo}<div class="pilha-g">${adPassos(AD_PASSOS_TRILHA, AD_PASSOS_TRILHA.some(p => p[0] === passo) ? passo : '', '#/nova-trilha')}${corpo}</div>`;
}, {depois: ([passo = '']) => {
  if (passo) return;
  const i = $('input[name=inicio]'), p = $('#ad-ano-letivo');
  i?.addEventListener('input', () => { p.textContent = i.value ? `Ano letivo: ${adAnoDe(i.value)}.` : ''; });
}});
function adNovaSobre(r) {
  const e = r.erros || {}, ano = r.inicio ? `Ano letivo: ${adAnoDe(r.inicio)}.` : '';
  return `<form class="cartao pilha-g media" data-envia="ad-trilha-1" novalidate>
    <fieldset class="passo"><legend class="subtitulo passo-titulo">Sobre a trilha</legend><div class="campos">
      ${campo('Nome', entrada('nome', r.nome, 'text', 'placeholder="Ex.: PETI 1 Regular" autocomplete="off"'), {ajuda: 'Curto: é o que aparece no menu e nas listas.', erro: e.nome})}
      ${campo('Modalidade', escolha('modalidade', [['Síncrona', 'Síncrona (aula ao vivo)'], ['Assíncrona', 'Assíncrona (no tempo do aluno)']], r.modalidade))}
      ${campo('Coordenação', escolha('coord', [['', 'Escolher depois'], ...adComPapel('coord', 'prof').map(p => [p.id, p.nome])], r.coord), {ajuda: 'Recebe as pendências do dia a dia da trilha.'})}
    </div></fieldset>
    <fieldset class="passo"><legend class="subtitulo passo-titulo">Calendário</legend><div class="campos">
      ${campo('Primeiro dia de aula', entrada('inicio', r.inicio, 'date', `min="${somaDias(HOJE, 1)}"`), {ajuda: 'O ano letivo vem desta data.', erro: e.inicio})}
    </div><p class="menor texto-suave" id="ad-ano-letivo" aria-live="polite">${ano}</p>
    <details class="mais-opcoes"${r.fim || r.recIni || +r.freq !== S.config.freqMin || e.fim || e.rec || e.freq ? ' open' : ''}><summary>Mais opções do calendário</summary><div class="campos">
      ${campo('Último dia de aula', entrada('fim', r.fim, 'date'), {ajuda: `Sem preencher, vai até ${dma(S.config.anoFim)}, o fim do ano letivo (ou 16 semanas, em outro ano).`, erro: e.fim})}
      ${campo('Recesso: começa', entrada('recIni', r.recIni, 'date'), {erro: e.rec})}
      ${campo('Recesso: termina', entrada('recFim', r.recFim, 'date'))}
      ${campo('Frequência exigida (%)', entrada('freq', r.freq, 'number', 'min="50" max="100"'), {ajuda: 'Abaixo dela, o aluno entra em alerta.', erro: e.freq})}
    </div></details></fieldset>
    <div class="rodape-form"><a class="btn btn-secundario" href="#/trilhas">Cancelar</a><button class="btn">Continuar para as disciplinas</button></div>
  </form>`;
}
ENVIA['ad-trilha-1'] = d => {
  const r = {...adRasc(), nome: String(d.nome || '').trim(), modalidade: d.modalidade, coord: d.coord, inicio: d.inicio, fim: d.fim, recIni: d.recIni, recFim: d.recFim, freq: d.freq === '' ? S.config.freqMin : +d.freq};
  const e = {};
  if (!r.nome) e.nome = 'Escreva o nome da trilha.';
  else if (adNomeRepetido(r.nome, adAnoDe(r.inicio))) e.nome = `Já existe uma trilha ${r.nome} em ${adAnoDe(r.inicio)}. Escolha outro nome.`;
  if (!r.inicio) e.inicio = 'Escolha o primeiro dia de aula.';
  else if (r.inicio <= HOJE) e.inicio = 'O primeiro dia precisa ser depois de hoje. Assim nenhuma aula passada vira falta.';
  if (r.fim && r.inicio && r.fim <= r.inicio) e.fim = 'O último dia precisa ser depois do primeiro.';
  if (!!r.recIni !== !!r.recFim) e.rec = 'Preencha o começo e o fim do recesso, ou deixe os dois vazios.';
  else if (r.recIni && r.recFim < r.recIni) e.rec = 'O recesso termina antes de começar.';
  if (!(r.freq >= 50 && r.freq <= 100)) e.freq = 'Use um número de 50 a 100.';
  r.erros = e; S.adRascunho = r;
  if (Object.keys(e).length) { refazer(); avisar('Confira os campos marcados em vermelho.', {tom: 'erro'}); return; }
  salvar(); ir('#/nova-trilha/disciplinas');
};
function adNovaDisciplinas(r) {
  const cartao = c => {
    const d = r.discs[c.id] || {}, s1 = d.slots?.[0] || [], s2 = d.slots?.[1] || [], erro = r.errosDisc?.[c.id];
    return `<section class="cartao-disciplina${d.on ? ' marcada' : ''}" aria-label="${esc(c.nome)}">
      <label class="cartao-disciplina-topo"><input type="checkbox" name="on-${c.id}" ${d.on ? 'checked' : ''} data-muda="ad-disc"><span class="ponto-cor cor-${c.cor}" aria-hidden="true"></span><span>${esc(c.nome)}</span></label>
      <div class="cartao-disciplina-corpo pilha"${d.on ? '' : ' hidden'}>
        <p class="menor texto-suave">${esc(c.ementa)}</p>
        ${erro ? `<p class="campo-erro" role="alert">${esc(erro)}</p>` : ''}
        <div class="campos">
          ${campo('Professor', `<input type="text" name="prof-${c.id}" list="ad-lista-prof" value="${esc(S.pessoas[d.prof]?.nome || d.profTxt || '')}" autocomplete="off" placeholder="Digite para buscar">`, {ajuda: 'Escolha um nome da lista.'})}
          ${campo('Monitor (opcional)', `<input type="text" name="mon-${c.id}" list="ad-lista-mon" value="${esc(S.pessoas[d.monitor]?.nome || d.monTxt || '')}" autocomplete="off" placeholder="Digite para buscar">`)}
        </div>
        <p class="rotulo">Horário</p>${adCamposSlot({dia: s1[0], ini: s1[1], fim: s1[2]}, `-${c.id}`)}
        <details class="mais-opcoes"${s2.length ? ' open' : ''}><summary>Segundo horário na semana</summary>${adCamposSlot({dia: s2[0], ini: s2[1], fim: s2[2]}, `2-${c.id}`)}</details>
      </div></section>`;
  };
  return `<form class="pilha media" data-envia="ad-trilha-2" novalidate>
    <p class="texto">Marque as disciplinas desta trilha. Para cada uma, escolha quem dá a aula e quando.</p>
    <datalist id="ad-lista-prof">${adComPapel('prof').map(p => `<option value="${esc(p.nome)}"></option>`).join('')}</datalist>
    <datalist id="ad-lista-mon">${adComPapel('monitor').map(p => `<option value="${esc(p.nome)}"></option>`).join('')}</datalist>
    ${S.adCatalogo.map(cartao).join('')}
    <p class="menor texto-suave">Falta uma disciplina? Crie no ${link('Catálogo de disciplinas', '#/catalogo')}.</p>
    <div class="rodape-form"><a class="btn btn-secundario" href="#/nova-trilha">Voltar</a><button class="btn">Conferir antes de criar</button></div>
  </form>`;
}
MUDA['ad-disc'] = (v, ds, el) => {
  const c = el.closest('.cartao-disciplina'); c.classList.toggle('marcada', el.checked);
  const corpo = $('.cartao-disciplina-corpo', c); corpo.hidden = !el.checked;
  if (el.checked) $('input[type=text]', corpo)?.focus();
};
ENVIA['ad-trilha-2'] = d => {
  const r = {...adRasc(), discs: {}, errosDisc: {}}, marcados = [];
  for (const c of S.adCatalogo) {
    const slot = suf => [d[`dia${suf}`], d[`ini${suf}`], d[`fim${suf}`]];
    const s1 = slot(`-${c.id}`), s2 = slot(`2-${c.id}`), on = !!d[`on-${c.id}`];
    const profTxt = d[`prof-${c.id}`] || '', monTxt = d[`mon-${c.id}`] || '', prof = adIdPorNome(profTxt, 'prof'), monitor = adIdPorNome(monTxt, 'monitor');
    const slots = [s1, s2].filter(s => s.some(Boolean)).map(s => [s[0] ? +s[0] : '', s[1], s[2]]);
    r.discs[c.id] = {on, prof, monitor, profTxt, monTxt, slots};
    if (!on) continue;
    let e = !profTxt.trim() ? 'Escolha quem dá a aula.' : !prof ? `"${profTxt}" não está cadastrado como professor. Escolha um nome da lista.` : monTxt.trim() && !monitor ? `"${monTxt}" não está cadastrado como monitor.` : monitor && monitor === prof ? 'A mesma pessoa não pode ser professor e monitor.' : !slots.length ? 'Escolha o dia e a hora da aula.' : '';
    if (!e) for (const s of slots) { e = adValidaSlot({dia: s[0], ini: s[1], fim: s[2]}); if (e) break; }
    if (!e && slots.length === 2 && adBate(slots[0], slots[1])) e = 'Os dois horários se cruzam.';
    if (!e) { const outro = marcados.find(m => m.slots.some(a => slots.some(b => adBate(a, b)))); if (outro) e = `O horário bate com ${outro.nome}.`; }
    if (!e) e = adChoquePessoa(prof, slots) || adChoquePessoa(monitor, slots);
    if (e) r.errosDisc[c.id] = e;
    marcados.push({nome: c.nome, slots});
  }
  S.adRascunho = r;
  if (!marcados.length) { refazer(); avisar('Marque pelo menos uma disciplina.', {tom: 'erro'}); return; }
  if (Object.keys(r.errosDisc).length) { refazer(); avisar('Confira as disciplinas marcadas em vermelho.', {tom: 'erro'}); return; }
  salvar(); ir('#/nova-trilha/resumo');
};
function adNovaResumo(r) {
  const f = adFaltasRascunho(r), c = adCalRascunho(r), ds = adDiscsMarcadas(r);
  const contas = ds.map(d => adContaAulas(r, d.slots || [])), total = soma(contas, x => x.n), fer = soma(contas, x => x.fer);
  return `${f.length ? aviso('erro', `<p><strong>Falta pouco.</strong> Corrija antes de criar:</p><ul class="lista-simples">${f.map(([m, p]) => `<li>${esc(m)} · ${link('corrigir', '#/nova-trilha' + (p ? '/' + p : ''))}</li>`).join('')}</ul>`) : aviso('ok', '<strong>Tudo certo.</strong> Confira e crie a trilha. Dá para mudar tudo depois, na página dela.')}
    <div class="duas">
      <section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">Sobre a trilha</h2>${link('Mudar', '#/nova-trilha')}</div>${definicoes([['Nome', r.nome ? `${esc(r.nome)} <span class="texto-suave">(${adAnoDe(r.inicio)} · ${esc(r.modalidade)})</span>` : ''], ['Coordenação', r.coord ? pessoa(r.coord) : 'Escolher depois'], ['Ano letivo', r.inicio ? String(adAnoDe(r.inicio)) : '']])}</section>
      <section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">Calendário</h2>${link('Mudar', '#/nova-trilha')}</div>${definicoes([['Período', c.ini ? `<span class="numero">${dma(c.ini)} a ${dma(c.fim)}</span> (${plural(c.semanas, 'semana', 'semanas')})` : ''], ['Recesso', c.rec ? `<span class="numero">${dma(c.rec[0])} a ${dma(c.rec[1])}</span>` : 'Sem recesso'], ['Frequência exigida', `<span class="numero">${r.freq}%</span>`], ['Aulas', total ? `${plural(total, 'aula', 'aulas')}${fer ? `, ${plural(fer, 'já cancelada', 'já canceladas')} por feriado` : ''}` : '']])}</section>
    </div>
    ${secao('Disciplinas', tabela(['Disciplina', 'Professor', 'Monitor', 'Horários', ['Aulas']], ds.map((d, i) => ({c: [`<span class="linha-p"><span class="ponto-cor cor-${d.c.cor}" aria-hidden="true"></span><strong>${esc(d.c.nome)}</strong></span>`, d.prof ? pessoa(d.prof) : selo('Falta escolher', 'erro'), d.monitor ? pessoa(d.monitor) : '<span class="texto-suave">Sem monitor</span>', `<span class="numero">${(d.slots || []).filter(s => s[0]).map(adSlotTxt).join('<br>') || '—'}</span>`, contas[i].n]})), {vazioTxt: 'Nenhuma disciplina escolhida.'}), {acao: link('Mudar', '#/nova-trilha/disciplinas')})}
    <div class="rodape-form"><a class="btn btn-secundario" href="#/nova-trilha/disciplinas">Voltar</a>${btn('Criar a trilha', {ac: 'ad-criar-trilha', tipo: 'principal', desab: f.length > 0, icone: 'ok'})}</div>`;
}
ACOES['ad-criar-trilha'] = () => {
  const r = adRasc(), f = adFaltasRascunho(r);
  if (f.length) return avisar(f[0][0], {tom: 'erro'});
  const c = adCalRascunho(r), id = novoId('t'), ano = adAnoDe(r.inicio);
  S.trilhas[id] = {id, nome: r.nome.trim(), ano, coord: r.coord || null, ativa: true, modalidade: r.modalidade, inicio: c.ini, fim: c.fim, recesso: c.rec, freqMin: r.freq, criadaPor: euId(), criadaEm: HOJE};
  if (r.coord) { adDarPapel(r.coord, 'coord'); notificar(r.coord, 'Você agora coordena uma trilha', `${r.nome.trim()} ${ano}`, '#/inicio', 'coord'); }
  const ds = adDiscsMarcadas(r), n = soma(ds, d => adCriarOferta(id, d.c, d.prof, d.monitor, d.slots));
  adRegistrar('Trilhas', `Criou ${r.nome.trim()} ${ano}, com ${plural(ds.length, 'disciplina', 'disciplinas')} e ${plural(n, 'aula', 'aulas')}`, `#/trilha/${id}`);
  S.adRascunho = null; salvar(); ir(`#/trilha/${id}`);
  avisar(`${r.nome.trim()} criada, com ${plural(n, 'aula', 'aulas')}.`);
};
ACOES['ad-rascunho-limpar'] = async () => { if (!await confirmar('Começar de novo?', 'O que você preencheu nesta trilha some.', 'Começar de novo')) return; S.adRascunho = null; salvar(); ir('#/nova-trilha'); };

/* ---------- Pessoas ---------- */
const AD_FILTROS = [['', 'Todos'], ['alunos', 'Alunos'], ['equipe', 'Equipe'], ['incompletas', 'Ficha incompleta'], ['sem-acesso', 'Sem primeiro acesso'], ['desativados', 'Desativados']];
function adPessoasDe(f) {
  const v = Object.values(S.pessoas).sort((a, b) => a.nome.localeCompare(b.nome));
  return {'': v.filter(p => p.ativo), alunos: v.filter(p => p.ativo && p.papeis.includes('aluno')), equipe: v.filter(p => p.ativo && p.papeis.some(x => x !== 'aluno')),
    incompletas: fichasIncompletas().sort((a, b) => a.nome.localeCompare(b.nome)), 'sem-acesso': adSemAcesso(), desativados: v.filter(p => !p.ativo)}[f];
}
const adOndeAtua = p => p.trilha && S.trilhas[p.trilha] ? esc(S.trilhas[p.trilha].nome) + (p.papeis.length > 1 ? ` <span class="texto-suave">e ${esc(escopoTxt(p.id, p.papeis.find(x => x !== 'aluno')))}</span>` : '') : esc(p.papeis.map(x => escopoTxt(p.id, x)).filter(x => x !== 'Nenhuma disciplina ainda').join(' · ') || '—');
tela('admin', 'pessoas', 'Pessoas', ([f = '']) => {
  const aba = AD_FILTROS.some(x => x[0] === f) ? f : '', lista = adPessoasDe(aba);
  const ult = {incompletas: 'O que falta', 'sem-acesso': 'Link de acesso', desativados: 'Saiu em'}[aba] || 'E-mail';
  const acao = p => aba === 'sem-acesso' ? btn('Mandar de novo', {ac: 'ad-link', dados: {id: p.id}, peq: true, icone: 'email'}) : aba === 'incompletas' ? '' : p.ativo ? btn('Desativar', {ac: 'ad-ativar', dados: {id: p.id}, peq: true}) : btn('Reativar', {ac: 'ad-ativar', dados: {id: p.id}, peq: true});
  const ultimo = p => aba === 'incompletas' ? camposFaltando(p).join(', ') : aba === 'sem-acesso' ? (S.adLinks?.[p.id] ? `Mandado de novo em ${dma(S.adLinks[p.id])}` : 'Mandado no cadastro') : aba === 'desativados' ? (p.adSaiu ? dma(p.adSaiu) : '—') : esc(p.email || '—');
  return `${cab('Pessoas', {sub: 'Alunos e equipe. Clique na linha para abrir a ficha.', acoes: btn('Importar planilha', {href: '#/importar', icone: 'importar'}) + (aba === 'sem-acesso' && lista.length ? btn('Mandar para todos', {ac: 'ad-link-todos', icone: 'email'}) : '') + btn('Cadastrar pessoa', {href: '#/nova-pessoa', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha">${abas('#/pessoas', AD_FILTROS.map(([id, t]) => [id, t, adPessoasDe(id).length]), aba)}
  ${aba === 'sem-acesso' ? '<p class="menor texto-suave">Quem foi cadastrado e ainda não criou a senha. O link de primeiro acesso vale por 7 dias.</p>' : aba === 'desativados' ? '<p class="menor texto-suave">Conta desativada não entra no site. Nada foi apagado: dá para reativar.</p>' : ''}
  ${buscador('Buscar por nome, e-mail, CPF ou escola', {nome: 'pessoas'})}
  ${tabela(['Nome', 'Papel', 'Trilha ou disciplinas', ult, '<span class="so-leitor">Ações</span>'], lista.map(p => ({ir: `#/pessoa/${p.id}`, busca: `${p.nome} ${p.email} ${p.cpf} ${p.escola || ''}`, c: [adNome(p.id), p.papeis.map(x => PAPEL_CURTO[x]).join(', '), adOndeAtua(p), ultimo(p), acao(p)]})), {vazioTxt: aba === 'desativados' ? 'Nenhuma conta desativada.' : aba === 'sem-acesso' ? 'Todo mundo já entrou pelo menos uma vez.' : aba === 'incompletas' ? 'Todas as fichas estão completas.' : 'Ninguém nesta lista.'})}
  ${semResultado('Ninguém encontrado com essa busca.')}</div>`;
});
ACOES['ad-ativar'] = async d => {
  const p = S.pessoas[d.id];
  if (p.id === euId()) return avisar('Você não pode desativar a sua própria conta.', {tom: 'erro'});
  if (p.ativo) {
    const os = Object.values(S.ofertas).filter(o => !o.encerrada && (o.prof === p.id || o.monitor === p.id)), cs = adAtivas().filter(t => t.coord === p.id);
    const extra = [os.length ? `${primeiroNome(p.id)} está em ${plural(os.length, 'disciplina', 'disciplinas')} (${os.map(o => `${o.nome}, ${S.trilhas[o.trilha].nome}`).join('; ')}), que fica${os.length > 1 ? 'm' : ''} sem essa pessoa até você escolher outra.` : '', cs.length ? `Coordena ${cs.map(t => t.nome).join(' e ')}, que fica sem coordenação.` : ''].filter(Boolean).join(' ');
    if (!await confirmar(`Desativar ${esc(p.nome)}?`, `A pessoa não consegue mais entrar. Nada é apagado, e dá para reativar depois. ${esc(extra)}`, 'Desativar', {perigo: true})) return;
  }
  p.ativo = !p.ativo;
  if (p.ativo) delete p.adSaiu; else p.adSaiu = HOJE;
  adRegistrar('Pessoas', `${p.ativo ? 'Reativou' : 'Desativou'} ${p.nome}`, `#/pessoa/${p.id}`);
  refazer(); avisar(p.ativo ? `${p.nome} pode entrar de novo.` : `${p.nome} foi desativada.`, {desfazer: () => { p.ativo = !p.ativo; refazer(); }});
};
ACOES['ad-link'] = d => {
  const p = S.pessoas[d.id]; (S.adLinks ||= {})[p.id] = HOJE;
  adRegistrar('Pessoas', `Mandou de novo o link de primeiro acesso para ${p.nome}`, `#/pessoa/${p.id}`);
  refazer(); avisar(`Link mandado para ${p.email}. Ele vale por 7 dias.`);
};
ACOES['ad-link-todos'] = async () => {
  const v = adSemAcesso();
  if (!await confirmar(`Mandar o link para ${plural(v.length, 'pessoa', 'pessoas')}?`, `${esc(v.map(p => p.nome).join(', '))} recebem de novo o e-mail para criar a senha.`, 'Mandar o link')) return;
  v.forEach(p => { S.adLinks[p.id] = HOJE; });
  adRegistrar('Pessoas', `Mandou de novo o link de primeiro acesso para ${plural(v.length, 'pessoa', 'pessoas')}`, '#/pessoas/sem-acesso');
  refazer(); avisar(`Link mandado para ${plural(v.length, 'pessoa', 'pessoas')}.`);
};
ACOES['ad-papeis'] = async d => {
  const p = S.pessoas[d.id], ops = ['aluno', 'monitor', 'prof', 'coord', 'admin'].filter(x => x !== 'aluno' || p.trilha);
  const r = await janela({titulo: `Papéis de ${esc(p.nome)}`, ok: 'Salvar', corpo: `<p class="menor texto-suave">Com mais de um papel, a pessoa troca entre eles no botão com o nome, no alto da tela, sem sair do site.</p><div class="pilha-p">${ops.map(x => `<label class="opcao"><input type="checkbox" name="p" value="${x}" ${p.papeis.includes(x) ? 'checked' : ''}><span>${PAPEIS[x]}</span></label>`).join('')}</div>`,
    valida: x => {
      const v = [].concat(x.p || []);
      if (!v.length) return 'A pessoa precisa de pelo menos um papel.';
      if (p.id === euId() && !v.includes('admin')) return 'Você não pode tirar o seu próprio papel de administração.';
      if (!v.includes('coord') && adAtivas().some(t => t.coord === p.id)) return `${primeiroNome(p.id)} coordena uma trilha. Escolha outra coordenação antes.`;
      if (!v.includes('prof') && Object.values(S.ofertas).some(o => !o.encerrada && o.prof === p.id)) return `${primeiroNome(p.id)} dá aula agora. Troque o professor das disciplinas antes.`;
      if (!v.includes('monitor') && Object.values(S.ofertas).some(o => !o.encerrada && o.monitor === p.id)) return `${primeiroNome(p.id)} é monitor agora. Troque o monitor das disciplinas antes.`;
      return '';
    }});
  if (!r) return;
  const antes = [...p.papeis]; p.papeis = ops.filter(x => [].concat(r.p).includes(x));
  if (!p.papeis.includes(S.sessao.papel) && p.id === euId()) S.sessao.papel = p.papeis[0];
  adRegistrar('Pessoas', `Mudou os papéis de ${p.nome}: ${p.papeis.map(x => PAPEL_CURTO[x]).join(', ')}`, `#/pessoa/${p.id}`);
  refazer(); avisar('Papéis salvos.', {desfazer: () => { p.papeis = antes; refazer(); }});
};

tela('admin', 'nova-pessoa', 'Cadastrar pessoa', ([tipo = 'aluno']) => {
  const al = tipo !== 'equipe', ts = adAtivas();
  const formAluno = `<fieldset class="passo"><legend class="subtitulo passo-titulo">Aluno</legend><div class="campos">
      ${campo('Nome completo', entrada('nome', '', 'text', 'autocomplete="off"'))}${campo('E-mail', entrada('email', '', 'email', 'autocomplete="off"'), {ajuda: 'Pode ser o do responsável. É por ele que chega o link de acesso.'})}
      ${campo('Data de nascimento', entrada('nasc', '', 'date'))}${campo('CPF', entrada('cpf', '', 'text', 'inputmode="numeric" placeholder="000.000.000-00"'), {ajuda: 'Pode completar depois; a ficha fica marcada como incompleta.'})}
      ${campo('Trilha', escolha('trilha', ts.map(t => [t.id, adNomeCurto(t)]), ts[0]?.id))}${campo('Escola', entrada('escola'))}${campo('Série', escolha('serie', ['6º ano', '7º ano', '8º ano', '9º ano', '1ª série EM', '2ª série EM', '3ª série EM'].map(x => [x, x]), '9º ano'))}
    </div></fieldset>
    <fieldset class="passo"><legend class="subtitulo passo-titulo">Responsável</legend><p class="menor texto-suave">Obrigatório para menor de idade.</p><div class="campos">
      ${campo('Nome do responsável', entrada('respNome'))}${campo('Parentesco', escolha('respPar', ['Mãe', 'Pai', 'Avó', 'Avô', 'Responsável legal'].map(x => [x, x]), 'Mãe'))}
      ${campo('Telefone (WhatsApp)', entrada('respTel', '', 'tel', 'placeholder="(82) 90000-0000"'))}${campo('E-mail do responsável', entrada('respEmail', '', 'email'))}
    </div></fieldset>
    <fieldset class="passo"><legend class="subtitulo passo-titulo">Autorizações</legend><div class="pilha-p">${marcar('termo', 'Termo de matrícula assinado')}${marcar('imagem', `Autoriza o uso de imagem (${link('ler o termo', '#/privacidade/imagem')})`)}${marcar('sabatista', 'Guarda o sábado (prazos especiais)')}</div></fieldset>`;
  const formEquipe = `<fieldset class="passo"><legend class="subtitulo passo-titulo">Pessoa</legend><div class="campos">
      ${campo('Nome completo', entrada('nome', '', 'text', 'autocomplete="off"'))}${campo('E-mail', entrada('email', '', 'email', 'autocomplete="off"'))}
      ${campo('Telefone (WhatsApp)', entrada('tel', '', 'tel'))}${campo('Formação', entrada('formacao', '', 'text', 'placeholder="Ex.: Licenciatura em Matemática"'))}
    </div></fieldset>
    <fieldset class="passo"><legend class="subtitulo passo-titulo">Papéis</legend><p class="menor texto-suave">Marque um ou mais. ${link('O que cada papel pode fazer', '#/papeis')}.</p>
      <div class="cartoes-escolha">${[['prof', 'Dá aula, monta provas, corrige e responde justificativas das disciplinas dele.'], ['monitor', 'Corrige, lança presença e tira dúvidas das disciplinas em que é monitor.'], ['coord', 'Acompanha uma trilha inteira: frequência, justificativas, notas e mensagens.'], ['admin', 'Cuida de trilhas, pessoas e regras do sistema.']].map(([x, t]) => `<label class="cartao-escolha"><input type="checkbox" name="papel" value="${x}"><strong>${PAPEIS[x]}</strong><small>${t}</small></label>`).join('')}</div>
      ${campo('Coordena a trilha', escolha('coordTrilha', [['', 'Nenhuma por enquanto'], ...ts.filter(adSemCoord).map(t => [t.id, adNomeCurto(t)])], ''), {ajuda: 'Só aparecem as trilhas sem coordenação. Vale só para quem tem o papel de coordenação.'})}
    </fieldset>`;
  return `${cab('Cadastrar pessoa', {caminho: [['#/pessoas', 'Pessoas'], [null, 'Cadastrar pessoa']], sub: 'A pessoa recebe um e-mail com o link de primeiro acesso para criar a senha. Para muitos alunos de uma vez, use a importação da planilha.', acoes: btn('Importar planilha', {href: '#/importar', icone: 'importar'})})}
  <div class="pilha">${abas('#/nova-pessoa', [['aluno', 'Aluno'], ['equipe', 'Equipe']], al ? 'aluno' : 'equipe')}
  <form class="cartao pilha-g media" data-envia="ad-nova-pessoa" data-tipo="${al ? 'aluno' : 'equipe'}" novalidate>${al ? formAluno : formEquipe}
    <div class="rodape-form"><a class="btn btn-secundario" href="#/pessoas">Cancelar</a><button class="btn">Cadastrar e mandar o link</button></div></form></div>`;
});
ENVIA['ad-nova-pessoa'] = (d, f) => {
  const al = f.dataset.tipo === 'aluno', erro = (campoNome, txt) => { avisar(txt, {tom: 'erro'}); $(`[name=${campoNome}]`, f)?.focus(); };
  const nome = String(d.nome || '').trim(), email = String(d.email || '').trim().toLowerCase();
  if (!nome.includes(' ')) return erro('nome', 'Escreva o nome completo, com sobrenome.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return erro('email', 'Escreva um e-mail completo, como nome@exemplo.com.');
  if (Object.values(S.pessoas).some(p => p.email === email)) return erro('email', 'Este e-mail já é de outra pessoa no Olimpo.');
  const id = novoId('p');
  let p;
  if (al) {
    if (!d.nasc) return erro('nasc', 'Preencha a data de nascimento.');
    if (d.cpf && String(d.cpf).replace(/\D/g, '').length !== 11) return erro('cpf', 'O CPF precisa ter 11 números. Se não souber agora, deixe vazio.');
    if (idade(d.nasc) < 18 && (!String(d.respNome || '').trim() || !String(d.respTel || '').trim())) return erro('respNome', 'O aluno é menor de idade: preencha o nome e o telefone do responsável.');
    p = Object.assign(fichaAluno(id, nome, d.trilha), {email, nasc: d.nasc, cpf: d.cpf || '', escola: String(d.escola || '').trim(), serie: d.serie, respNome: d.respNome || '', respPar: d.respPar, respTel: d.respTel || '', respEmail: d.respEmail || '', termo: 'termo' in d, imagem: 'imagem' in d, sabatista: 'sabatista' in d, ingresso: HOJE, rua: '', bairro: '', cidade: ''});
  } else {
    const papeis = [].concat(d.papel || []);
    if (!papeis.length) return avisar('Marque pelo menos um papel.', {tom: 'erro'});
    if (d.coordTrilha && !papeis.includes('coord')) return erro('coordTrilha', 'Para coordenar uma trilha, marque o papel de coordenação.');
    p = {id, nome, papeis, ativo: true, email, tel: d.tel || '', cpf: '', nasc: '', formacao: d.formacao || '', rua: '', bairro: '', cidade: '', cep: '', obs: []};
    if (d.coordTrilha) S.trilhas[d.coordTrilha].coord = id;
  }
  S.pessoas[id] = p; (S.adSemAcesso ||= []).push(id); (S.adLinks ||= {})[id] = HOJE;
  adRegistrar('Pessoas', `Cadastrou ${nome}${al ? ` em ${S.trilhas[d.trilha].nome}` : ` (${p.papeis.map(x => PAPEL_CURTO[x]).join(', ')})`}`, `#/pessoa/${id}`);
  salvar(); ir('#/pessoas/sem-acesso');
  avisar(`${nome} foi cadastrada. O link de primeiro acesso foi para ${email}.`, {link: `#/pessoa/${id}`});
};

/* ---------- Catálogo de disciplinas ---------- */
tela('admin', 'catalogo', 'Catálogo de disciplinas', () => `${cab('Catálogo de disciplinas', {sub: 'As disciplinas-modelo. Ao criar uma trilha, você escolhe daqui e diz quem ensina e quando.', acoes: btn('Nova disciplina', {ac: 'ad-cat-editar', tipo: 'principal', icone: 'mais'})})}
  <div class="grade-2">${S.adCatalogo.map(c => {
    const os = Object.values(S.ofertas).filter(o => o.nome === c.nome && S.trilhas[o.trilha]), at = os.filter(o => !o.encerrada && S.trilhas[o.trilha].ativa), ant = unico(os.filter(o => !at.includes(o)).map(o => o.trilha));
    const q = Object.values(S.questoes).filter(x => x.area === c.nome && !x.excluida).length;
    return `<article class="cartao cartao-cor cor-${c.cor} pilha"><div class="linha-entre"><h2 class="titulo-3">${esc(c.nome)}</h2><div class="acoes">${btn('Editar', {ac: 'ad-cat-editar', dados: {id: c.id}, peq: true, icone: 'caneta'})}${btn('Excluir', {ac: 'ad-cat-excluir', dados: {id: c.id}, peq: true, tipo: 'perigo'})}</div></div>
      <p class="texto">${esc(c.ementa) || '<span class="texto-suave">Sem ementa.</span>'}</p>
      ${definicoes([['Usada agora em', at.length ? at.map(o => `<a class="link" href="#/trilha/${o.trilha}/disciplinas">${esc(adNomeCurto(S.trilhas[o.trilha]))}</a>`).join(', ') : '<span class="texto-suave">nenhuma trilha ativa</span>'], ant.length ? ['Já usada em', ant.map(t => `<a class="link" href="#/trilha/${t}">${esc(S.trilhas[t].nome)} ${S.trilhas[t].ano}</a>`).join(', ')] : null, ['Questões no banco', q ? link(plural(q, 'questão', 'questões'), '#/banco') : '<span class="texto-suave">nenhuma</span>']])}</article>`;
  }).join('')}</div>`);
ACOES['ad-cat-editar'] = async d => {
  const c = S.adCatalogo.find(x => x.id === d.id), novo = !c;
  const r = await janela({titulo: novo ? 'Nova disciplina' : `Editar ${esc(c.nome)}`, ok: novo ? 'Criar' : 'Salvar', largo: true,
    corpo: `${campo('Nome', entrada('nome', c?.nome || '', 'text', 'autocomplete="off"'))}${campo('Ementa', area('ementa', c?.ementa || '', 3), {ajuda: 'Duas ou três linhas: o que o aluno estuda. Aparece para quem monta a trilha.'})}
      <fieldset class="pilha-p" style="border:0;padding:0;margin:0"><legend class="rotulo">Cor</legend><p class="menor texto-suave">A cor só reforça: o nome sempre aparece escrito.</p><div class="linha-p">${AD_CORES.map(([k, t]) => `<label class="opcao"><input type="radio" name="cor" value="${k}" ${(c?.cor || 'alg') === k ? 'checked' : ''}><span class="ponto-cor cor-${k}" aria-hidden="true"></span>${t}</label>`).join('')}</div></fieldset>
      ${novo ? '' : '<p class="menor texto-suave">Mudar o nome muda em todas as trilhas e no banco de questões.</p>'}`,
    valida: x => !x.nome.trim() ? 'Escreva o nome.' : S.adCatalogo.some(o => o !== c && semAcento(o.nome) === semAcento(x.nome.trim())) ? 'Já existe uma disciplina com este nome.' : ''});
  if (!r) return;
  const nome = r.nome.trim();
  if (novo) S.adCatalogo.push({id: novoId('c'), nome, ementa: r.ementa.trim(), cor: r.cor});
  else {
    if (nome !== c.nome) { Object.values(S.ofertas).forEach(o => { if (o.nome === c.nome) o.nome = nome; }); Object.values(S.questoes).forEach(q => { if (q.area === c.nome) q.area = nome; }); }
    Object.assign(c, {nome, ementa: r.ementa.trim(), cor: r.cor});
  }
  adRegistrar('Catálogo', `${novo ? 'Criou' : 'Editou'} a disciplina ${nome}`, '#/catalogo');
  refazer(); avisar(novo ? `${nome} criada. Agora ela pode entrar numa trilha.` : 'Disciplina salva.');
};
ACOES['ad-cat-excluir'] = async d => {
  const c = S.adCatalogo.find(x => x.id === d.id), usada = Object.values(S.ofertas).filter(o => o.nome === c.nome);
  if (usada.length) return janela({titulo: `${esc(c.nome)} não pode ser excluída`, ok: 'Entendi', cancelar: '', corpo: `<p>Ela está em ${plural(unico(usada.map(o => o.trilha)).length, 'trilha', 'trilhas')}, contando as encerradas. Excluir apagaria o histórico dos alunos. Para parar de usar, tire a disciplina de cada trilha.</p>`});
  if (!await confirmar(`Excluir ${esc(c.nome)} do catálogo?`, 'Nenhuma trilha usa esta disciplina, então nenhum dado se perde.', 'Excluir', {perigo: true})) return;
  S.adCatalogo = S.adCatalogo.filter(x => x !== c);
  adRegistrar('Catálogo', `Excluiu a disciplina ${c.nome}`, '#/catalogo');
  refazer(); avisar(`${c.nome} saiu do catálogo.`);
};

/* ---------- Importar alunos da planilha de inscrição ---------- */
const AD_PASSOS_IMPORT = [['', 'Escolher a planilha'], ['conferir', 'Conferir'], ['confirmar', 'Confirmar']];
const AD_PLANILHA = [
  ['Yuri Salgado', 'yuri.salgado@exemplo.com', '2013-03-14', 'imp1', 'Escola Municipal Rio Manso', 'Sandra Salgado'],
  ['Bianca Rezende', 'bianca.rezende@exemplo.com', '2013-07-02', 'imp2', 'Colégio Monte Claro', 'Márcio Rezende'],
  ['Caetano Vidal', 'caetano.vidal@exemplo', '2013-01-20', 'imp3', 'Escola Estadual Aurora Lins', 'Rita Vidal'],
  ['Luana Passos', 'luana.passos@exemplo.com', '2014-05-30', 'imp4', 'Instituto Técnico do Vale', 'Celso Passos'],
  ['Ravi Correia', 'ravi.correia@exemplo.com', '2014-08-09', '', 'Colégio Santa Edith', 'Vera Correia'],
  ['Mirela Fontes', 'mirela.fontes@exemplo.com', '', 'imp6', 'Escola Municipal Rio Manso', 'Teresa Fontes'],
  ['Bianca Rezende', 'bianca.rezende@exemplo.com', '2013-07-02', 'imp2', 'Colégio Monte Claro', 'Márcio Rezende'],
  ['Tomás Aguiar', 'tomas.aguiar@exemplo.com', '2013-11-08', 'imp8', 'Colégio Santa Edith', ''],
  ['Lívia Moraes', 'livia.moraes@exemplo.com', '2013-09-17', 'imp9', 'Escola Estadual Aurora Lins', 'Patrícia Moraes'],
  ['Gael Pinheiro', 'gael.pinheiro@exemplo.com', '2014-02-11', '123.456', 'Instituto Técnico do Vale', 'Fernando Pinheiro'],
  ['Heitor Campos', 'heitor.campos@exemplo.com', '2013-12-03', 'imp11', 'Colégio Monte Claro', 'Simone Campos'],
];
const adImport = () => S.adImport || {trilha: 'pre', arquivo: 'inscricoes-2027.xlsx'};
function adConferirPlanilha() {
  const vistos = {};
  return AD_PLANILHA.map(([nome, email, nasc, cpfK, escola, resp], i) => {
    const linha = i + 2, cpf = cpfK.startsWith('imp') ? cpfFalso(cpfK) : cpfK, respTel = resp ? telFalso(cpfK + 'r') : '';
    const r = {linha, nome, email, nasc, cpf, escola, resp, respTel};
    const existe = Object.values(S.pessoas).find(p => p.email === email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) Object.assign(r, {st: 'erro', motivo: 'E-mail incompleto'});
    else if (!nasc) Object.assign(r, {st: 'erro', motivo: 'Falta a data de nascimento'});
    else if (cpf && cpf.replace(/\D/g, '').length !== 11) Object.assign(r, {st: 'erro', motivo: 'CPF com menos de 11 números'});
    else if (idade(nasc) < 18 && !resp) Object.assign(r, {st: 'erro', motivo: 'Menor de idade sem responsável'});
    else if (vistos[email]) Object.assign(r, {st: 'repetida', motivo: `Repete a linha ${vistos[email]}`});
    else if (existe) Object.assign(r, {st: 'existe', motivo: `Já está no Olimpo${existe.trilha ? ` (${S.trilhas[existe.trilha]?.nome || 'sem trilha'})` : ''}`, id: existe.id});
    else r.st = 'nova';
    vistos[email] ||= linha;
    return r;
  });
}
tela('admin', 'importar', 'Importar alunos', ([passo = '']) => {
  const imp = adImport(), t = S.trilhas[imp.trilha], linhas = adConferirPlanilha(), novas = linhas.filter(l => l.st === 'nova'), erros = linhas.filter(l => l.st === 'erro'), fora = linhas.filter(l => l.st !== 'nova');
  const topo = cab('Importar alunos', {sub: 'Da planilha de inscrição. Você confere tudo antes de gravar.', acoes: btn('Cadastrar um aluno só', {href: '#/nova-pessoa', icone: 'pessoa'})});
  const passos = adPassos(AD_PASSOS_IMPORT, ['conferir', 'confirmar'].includes(passo) ? passo : '', passo ? '#/importar' : '');
  if (passo === 'conferir') {
    const sel = l => l.st === 'nova' ? selo('Entra', 'ok') : l.st === 'erro' ? selo('Com erro', 'erro') : selo(l.st === 'existe' ? 'Já existe' : 'Repetida', 'atencao');
    return `${topo}<div class="pilha-g">${passos}
      <p class="texto"><strong>${esc(imp.arquivo)}</strong> para <strong>${esc(t ? adNomeCurto(t) : 'trilha não encontrada')}</strong>. Nada foi gravado ainda.</p>
      ${numeros([{valor: linhas.length, rotulo: 'Linhas na planilha'}, {valor: novas.length, rotulo: 'Entram'}, {valor: linhas.filter(l => ['existe', 'repetida'].includes(l.st)).length, rotulo: 'Já existem ou repetidas'}, {valor: erros.length, rotulo: 'Com erro'}])}
      ${erros.length ? aviso('erro', `<strong>${plural(erros.length, 'linha tem erro', 'linhas têm erro')} e fica${erros.length > 1 ? 'm' : ''} de fora.</strong> Corrija na planilha e importe de novo depois, ou cadastre à mão.`) : ''}
      ${tabela(['Linha', 'Nome', 'E-mail', 'Responsável', 'Situação'], linhas.map(l => ({id: `linha-${l.linha}`, c: [`<span class="numero">${l.linha}</span>`, l.st === 'existe' ? pessoa(l.id) : esc(l.nome), esc(l.email), esc(l.resp) || '<span class="texto-suave">—</span>', `${sel(l)}${l.motivo ? `<p class="menor ${l.st === 'erro' ? 'texto-erro' : 'texto-suave'}">${esc(l.motivo)}</p>` : ''}`]})))}
      <div class="rodape-form">${erros.length ? btn('Baixar as linhas com erro', {ac: 'ad-baixar-erros', icone: 'download'}) : ''}${btn('Escolher outra planilha', {href: '#/importar'})}${btn(novas.length ? `Continuar com ${plural(novas.length, 'aluno', 'alunos')}` : 'Nada novo para importar', {href: '#/importar/confirmar', tipo: 'principal', desab: !novas.length})}</div></div>`;
  }
  if (passo === 'confirmar') {
    return `${topo}<div class="pilha-g">${passos}
      <section class="cartao pilha media"><h2 class="subtitulo">Confira antes de importar</h2>
        ${definicoes([['Trilha', t ? esc(adNomeCurto(t)) : 'não encontrada'], ['Planilha', esc(imp.arquivo)], ['Entram', novas.length ? `${plural(novas.length, 'aluno', 'alunos')}: ${esc(novas.map(l => l.nome).join(', '))}` : 'ninguém'], ['Ficam de fora', fora.length ? fora.map(l => `${esc(l.nome)} <span class="texto-suave">(linha ${l.linha}: ${esc(l.motivo.toLowerCase())})</span>`).join('<br>') : 'ninguém']])}
        ${aviso('', 'Cada aluno recebe o e-mail de primeiro acesso e aparece em Pessoas › Sem primeiro acesso até criar a senha. A ficha de quem veio sem CPF fica marcada como incompleta.')}
        <div class="rodape-form">${btn('Voltar', {href: '#/importar/conferir'})}${btn(`Importar ${plural(novas.length, 'aluno', 'alunos')}`, {ac: 'ad-importar', tipo: 'principal', desab: !novas.length || !t, icone: 'importar'})}</div></section></div>`;
  }
  return `${topo}<div class="pilha-g">${passos}
    <div class="lado"><form class="cartao pilha" data-envia="ad-importar-1" novalidate>
      ${campo('Trilha', escolha('trilha', adAtivas().map(x => [x.id, adNomeCurto(x)]), S.trilhas[imp.trilha]?.ativa ? imp.trilha : adAtivas()[0]?.id), {ajuda: 'Todos os alunos da planilha entram nesta trilha.'})}
      <div class="campo"><p class="rotulo">Planilha</p>${arquivo('arquivo', 'Escolher a planilha', '.xlsx,.csv')}<p class="campo-ajuda">Neste protótipo, qualquer arquivo vira a planilha de exemplo.</p></div>
      <div class="rodape-form">${btn('Baixar o modelo', {ac: 'ad-modelo', icone: 'download'})}<button class="btn">Conferir a planilha</button></div>
    </form>
    <aside class="cartao pilha"><h2 class="titulo-3">O que a planilha precisa ter</h2><ul class="lista-simples menor"><li>Uma linha por aluno, com o título das colunas na linha 1.</li><li>Nome completo, e-mail e data de nascimento (obrigatórios).</li><li>CPF, escola e série.</li><li>Nome e telefone do responsável (obrigatórios para menor de idade).</li></ul><p class="menor texto-suave">É a mesma planilha que sai do formulário de inscrição.</p></aside></div></div>`;
});
ENVIA['ad-importar-1'] = d => { S.adImport = {trilha: d.trilha, arquivo: d.arquivo || 'inscricoes-2027.xlsx'}; salvar(); ir('#/importar/conferir'); };
ACOES['ad-modelo'] = () => adBaixar('modelo-inscricao.csv', [['Nome completo', 'E-mail', 'Data de nascimento', 'CPF', 'Escola', 'Série', 'Responsável', 'Parentesco', 'Telefone do responsável']]);
ACOES['ad-baixar-erros'] = () => adBaixar('linhas-com-erro.csv', [['Linha', 'Nome', 'E-mail', 'Nascimento', 'CPF', 'Escola', 'Responsável', 'O que corrigir'], ...adConferirPlanilha().filter(l => l.st === 'erro').map(l => [l.linha, l.nome, l.email, l.nasc ? dma(l.nasc) : '', l.cpf, l.escola, l.resp, l.motivo])]);
ACOES['ad-importar'] = () => {
  const imp = adImport(), t = S.trilhas[imp.trilha], v = adConferirPlanilha().filter(l => l.st === 'nova');
  if (!t || !v.length) return avisar('Não há aluno novo para importar.', {tom: 'erro'});
  for (const l of v) {
    const id = novoId('i');
    S.pessoas[id] = Object.assign(fichaAluno(id, l.nome, t.id), {email: l.email, nasc: l.nasc, cpf: l.cpf, escola: l.escola, respNome: l.resp, respTel: l.respTel, ingresso: HOJE, termo: false});
    S.adSemAcesso.push(id); S.adLinks[id] = HOJE;
  }
  adRegistrar('Alunos', `Importou ${plural(v.length, 'aluno', 'alunos')} para ${t.nome} (${imp.arquivo})`, `#/trilha/${t.id}/alunos`);
  S.adImport = null; salvar(); ir(`#/trilha/${t.id}/alunos`);
  avisar(`${plural(v.length, 'aluno importado', 'alunos importados')} para ${t.nome}. O link de primeiro acesso foi enviado.`, {link: '#/pessoas/sem-acesso'});
};

/* ---------- Mudar de trilha: individual, em grupo e no fim do ano ---------- */
tela('admin', 'migrar', 'Mudar de trilha', ([de = '']) => {
  if (de === 'fim-de-ano') return adMigrarLote();
  const ts = adAtivas(), orig = S.trilhas[de]?.ativa ? S.trilhas[de] : ts[0];
  if (!orig) return `${cab('Mudar de trilha')}${vazio('Nenhuma trilha ativa', 'Crie uma trilha antes.', btn('Criar trilha', {href: '#/nova-trilha'}))}`;
  const al = alunosDaTrilha(orig.id), destinos = ts.filter(t => t.id !== orig.id);
  return `${cab('Mudar de trilha', {sub: 'Um aluno ou vários. Notas, faltas e certificados continuam na ficha de cada um.', acoes: btn('Mudança de fim de ano', {href: '#/migrar/fim-de-ano', icone: 'calendario'})})}
  <form class="pilha-g" data-envia="ad-migrar" data-de="${orig.id}" novalidate>
    <div class="campos">${campo('Trilha de hoje', `<select data-muda="ad-migrar-de">${opcoes(ts.map(t => [t.id, `${adNomeCurto(t)} (${plural(alunosDaTrilha(t.id).length, 'aluno', 'alunos')})`]), orig.id)}</select>`)}${campo('Vão para', escolha('para', destinos.map(t => [t.id, adNomeCurto(t)]), destinos[0]?.id))}</div>
    <section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">Quem muda</h2>${al.length ? btn('Marcar todos', {ac: 'ad-marcar-todos', peq: true}) : ''}</div>
      ${al.length ? `${buscador('Buscar aluno', {nome: 'migrar'})}<div class="lista-marcar">${al.map(p => { const m = adMediaAluno(p.id, orig.id); return `<label class="opcao-linha" data-busca="${esc(p.nome)}"><input type="checkbox" name="a" value="${p.id}"><span><strong>${esc(p.nome)}</strong> <span class="menor texto-suave">· média ${nota10(m)} · frequência ${freqGeral(p.id)}%</span></span></label>`; }).join('')}</div>${semResultado('Nenhum aluno com esse nome.')}` : '<p class="menor texto-suave">Nenhum aluno nesta trilha.</p>'}
    </section>
    <div class="rodape-form"><button class="btn"${al.length && destinos.length ? '' : ' disabled'}>Ver a prévia</button></div>
  </form>`;
});
MUDA['ad-migrar-de'] = v => ir(`#/migrar/${v}`);
ACOES['ad-marcar-todos'] = (d, b) => { const cs = $$('input[name=a]', b.closest('form')).filter(c => !c.closest('[hidden]')), todos = cs.every(c => c.checked); cs.forEach(c => { c.checked = !todos; }); };
const adNomesOfertas = tid => adOfertas(tid).filter(o => !o.encerrada).map(o => o.nome).join(', ') || 'nenhuma disciplina';
ENVIA['ad-migrar'] = async (d, f) => {
  const ids = [].concat(d.a || []), de = S.trilhas[f.dataset.de], para = S.trilhas[d.para];
  if (!ids.length) return avisar('Marque pelo menos um aluno.', {tom: 'erro'});
  if (!para) return avisar('Escolha para qual trilha os alunos vão.', {tom: 'erro'});
  const abertas = S.avaliacoes.filter(a => adOfertas(de.id).some(o => o.id === a.of) && situacao(a) === 'aberta').length;
  const ok = await janela({titulo: `Mudar ${plural(ids.length, 'aluno', 'alunos')} de trilha?`, ok: `Mudar ${plural(ids.length, 'aluno', 'alunos')}`, largo: true,
    corpo: `<p>${ids.length === 1 ? 'Sai' : 'Saem'} de <strong>${esc(de.nome)}</strong> e ${ids.length === 1 ? 'entra' : 'entram'} em <strong>${esc(para.nome)}</strong> hoje.</p><p class="menor">${esc(ids.map(nomeDe).join(', '))}</p>${definicoes([['Deixam de ver', esc(adNomesOfertas(de.id))], ['Passam a ver', esc(adNomesOfertas(para.id))], ['Notas e faltas', `Ficam guardadas na ficha e no boletim de ${esc(de.nome)}.`], abertas ? ['Provas abertas', `${plural(abertas, 'prova aberta', 'provas abertas')} de ${esc(de.nome)} deixa${abertas > 1 ? 'm' : ''} de aparecer para eles.`] : null])}`});
  if (!ok) return;
  ids.forEach(i => { S.pessoas[i].trilha = para.id; notificar(i, 'Você mudou de trilha', `Agora você está em ${para.nome}.`, '#/disciplinas', 'aluno'); });
  adRegistrar('Alunos', `Mudou ${plural(ids.length, 'aluno', 'alunos')} de ${de.nome} para ${para.nome}`, `#/trilha/${para.id}/alunos`);
  refazer(); avisar(`${plural(ids.length, 'aluno mudou', 'alunos mudaram')} para ${para.nome}.`, {desfazer: () => { ids.forEach(i => { S.pessoas[i].trilha = de.id; }); refazer(); }});
};
const AD_PASSAGEM = {'Pré-PETI': 'PETI 2 Regular', 'PETI 2 Regular': 'PETI 3 Regular', 'PETI 2 Avançado': 'PETI 3 Avançado'};
function adParaPadrao(t) {
  if (t.nome.startsWith('PETI 3')) return 'conclui';
  const alvo = AD_PASSAGEM[t.nome], v = adAtivas().filter(x => x.nome === alvo && x.id !== t.id).sort((a, b) => b.ano - a.ano);
  return v.find(x => x.ano === t.ano + 1)?.id || v[0]?.id || '';
}
function adMigrarLote() {
  const ts = adAtivas().filter(t => alunosDaTrilha(t.id).length), novo = S.adEncerrar?.anoNovo;
  return `${cab('Mudança de fim de ano', {caminho: [['#/migrar', 'Mudar de trilha'], [null, 'Fim de ano']], sub: 'Todos os alunos de uma trilha passam juntos para a próxima, como PETI 2 Regular para PETI 3 Regular.'})}
  <div class="pilha-g">${novo ? aviso('ok', `O ano de ${novo.ano} já está aberto. As trilhas de ${novo.ano} já aparecem como destino.`) : aviso('atencao', `<div class="linha-entre"><p>Faça isso depois de abrir o ano novo em Encerrar o ano: assim os alunos vão para as trilhas do ano que vem.</p>${btn('Ir para Encerrar o ano', {href: '#/encerrar-ano'})}</div>`)}
  <form class="pilha" data-envia="ad-migrar-lote" novalidate>
    ${tabela(['Trilha de hoje', ['Alunos'], 'Vão para'], ts.map(t => ({c: [`<strong>${esc(adNomeCurto(t))}</strong>`, alunosDaTrilha(t.id).length, `<select name="para-${t.id}" aria-label="Para onde vão os alunos de ${esc(adNomeCurto(t))}">${opcoes([['', 'Ficam onde estão'], ['conclui', 'Concluem o programa (não mudam)'], ...adAtivas().filter(x => x.id !== t.id).map(x => [x.id, adNomeCurto(x)])], adParaPadrao(t))}</select>`]})), {vazioTxt: 'Nenhuma trilha ativa com alunos.'})}
    <p class="menor texto-suave">Quem conclui fica na trilha de hoje, que vai para Encerradas quando você arquivar o ano. Notas e faltas continuam na ficha.</p>
    <div class="rodape-form">${btn('Mudar só alguns alunos', {href: '#/migrar'})}<button class="btn">Ver a prévia</button></div>
  </form></div>`;
}
ENVIA['ad-migrar-lote'] = async d => {
  const mov = adAtivas().map(t => ({de: t, para: S.trilhas[d['para-' + t.id]], al: alunosDaTrilha(t.id).map(p => p.id)})).filter(m => m.para && m.al.length);
  if (!mov.length) return avisar('Escolha para onde vão os alunos de pelo menos uma trilha.', {tom: 'erro'});
  const total = soma(mov, m => m.al.length);
  const ok = await janela({titulo: `Mudar ${plural(total, 'aluno', 'alunos')} de trilha?`, ok: `Mudar ${plural(total, 'aluno', 'alunos')}`, largo: true,
    corpo: `<ul class="lista-linhas">${mov.map(m => `<li class="linha-entre"><span>${esc(adNomeCurto(m.de))} › <strong>${esc(adNomeCurto(m.para))}</strong></span><span class="numero">${plural(m.al.length, 'aluno', 'alunos')}</span></li>`).join('')}</ul><p class="menor texto-suave">Cada aluno recebe um aviso. Notas e faltas ficam na ficha. Dá para desfazer logo depois.</p>`});
  if (!ok) return;
  mov.forEach(m => m.al.forEach(i => { S.pessoas[i].trilha = m.para.id; notificar(i, 'Você mudou de trilha', `Agora você está em ${m.para.nome} ${m.para.ano}.`, '#/disciplinas', 'aluno'); }));
  adRegistrar('Alunos', `Fez a mudança de fim de ano: ${plural(total, 'aluno', 'alunos')} em ${plural(mov.length, 'trilha', 'trilhas')}`, '#/trilhas');
  refazer(); avisar(`${plural(total, 'aluno mudou', 'alunos mudaram')} de trilha.`, {desfazer: () => { mov.forEach(m => m.al.forEach(i => { S.pessoas[i].trilha = m.de.id; })); refazer(); }});
};

/* ---------- Encerrar o ano ---------- */
tela('admin', 'encerrar-ano', 'Encerrar o ano', () => {
  const ano = adAnoAtual(), E = S.adEncerrar, ts = adAtivas().filter(t => t.ano === ano), ofs = ts.flatMap(t => adOfertas(t.id)).filter(o => !o.encerrada), ids = ofs.map(o => o.id);
  const semNota = S.avaliacoes.filter(a => ids.includes(a.of) && situacao(a) === 'correcao'), futuras = S.avaliacoes.filter(a => ids.includes(a.of) && ['rascunho', 'agendada', 'aberta'].includes(situacao(a)));
  const justs = justsPendentes(ofs), semC = ts.filter(adSemCoord), falta = difDias(HOJE, S.config.anoFim);
  const aptos = adAptosCertificado(ts), ultimo = (n, t) => `<h2 class="subtitulo passo-titulo"><span>${n}.</span> ${t}</h2>`;
  const novas = E.anoNovo ? E.anoNovo.ids.map(i => S.trilhas[i]).filter(Boolean) : [];
  return `${cab('Encerrar o ano', {sub: `O fechamento de ${ano}: o que falta, certificados, o ano novo e o arquivo das trilhas. Faça na ordem.`})}
  <div class="pilha-g">${falta > 0 ? aviso('atencao', `O ano letivo termina em <strong>${dma(S.config.anoFim)}</strong> (faltam ${plural(Math.ceil(falta / 7), 'semana', 'semanas')}). Dá para preparar tudo agora, mas arquive só depois da última aula.`) : ''}
  <section class="cartao pilha">${ultimo(1, 'O que falta antes de encerrar')}<ul class="confere">
    ${adConfere(!semNota.length, semNota.length ? `${plural(semNota.length, 'prova ou lista com nota não liberada', 'provas e listas com nota não liberada')}: ${semNota.slice(0, 6).map(a => `<a class="link" href="#/respostas/${a.id}">${esc(a.titulo)}</a> <span class="texto-suave">(${esc(ofNome(a.of))})</span>`).join(', ')}` : 'Todas as notas foram liberadas.')}
    ${adConfere(!justs.length, justs.length ? `${plural(justs.length, 'justificativa de falta esperando resposta', 'justificativas de falta esperando resposta')}. ${link('Ver as justificativas', '#/justificativas')}` : 'Nenhuma justificativa esperando resposta.')}
    ${adConfere(!futuras.length, futuras.length ? `${plural(futuras.length, 'prova ou lista ainda vai acontecer', 'provas e listas ainda vão acontecer')} ou está aberta. ${link('Ver provas e listas', '#/avaliacoes')}` : 'Nenhuma prova por acontecer.')}
    ${adConfere(!semC.length, semC.length ? `Sem coordenação: ${semC.map(t => `<a class="link" href="#/trilha/${t.id}">${esc(t.nome)}</a>`).join(', ')}. A coordenação assina os certificados.` : 'Todas as trilhas têm coordenação.')}
  </ul></section>
  <section class="cartao pilha">${ultimo(2, 'Gerar os certificados')}
    <p class="texto">${plural(aptos.sim.length, 'aluno chega', 'alunos chegam')} à frequência exigida e ${aptos.sim.length === 1 ? 'recebe' : 'recebem'} o certificado de ${ano}. ${aptos.nao.length ? `${plural(aptos.nao.length, 'aluno fica', 'alunos ficam')} sem: ${aptos.nao.map(x => pessoa(x.id)).join(', ')}.` : ''}</p>
    <p class="menor texto-suave">Gerar agora usa a frequência de hoje. O certo é gerar depois da última aula.</p>
    <div class="linha">${E.certificados ? `${selo(`Gerados em ${dma(E.certificados)}`, 'ok')}${link('Ver os certificados', '#/certificados')}` : btn(`Gerar ${plural(aptos.sim.length, 'certificado', 'certificados')}`, {ac: 'ad-certificados', icone: 'certificado', desab: !aptos.sim.length})}</div></section>
  <section class="cartao pilha">${ultimo(3, `Abrir o ano de ${ano + 1}`)}
    <p class="texto">Cria uma cópia de cada trilha de ${ano} para ${ano + 1}, com as mesmas disciplinas, professores, monitores e horários. Os alunos continuam onde estão até você mudar.</p>
    <div class="linha">${E.anoNovo ? `${selo(`Aberto em ${dma(E.anoNovo.em)}`, 'ok')}${novas.map(t => `<a class="link" href="#/trilha/${t.id}">${esc(t.nome)} ${t.ano}</a>`).join(', ')}` : btn(`Abrir o ano de ${ano + 1}`, {ac: 'ad-ano-novo', icone: 'calendario'})}</div></section>
  <section class="cartao pilha">${ultimo(4, 'Mudar os alunos de trilha')}
    <p class="texto">Pré-PETI para PETI 2, PETI 2 para PETI 3. Quem está no PETI 3 conclui o programa.</p><div>${btn('Fazer a mudança de fim de ano', {href: '#/migrar/fim-de-ano', icone: 'mudar'})}</div></section>
  <section class="cartao pilha">${ultimo(5, `Arquivar as trilhas de ${ano}`)}
    <p class="texto">As trilhas vão para Encerradas. Ninguém consegue mais mandar resposta nem lançar presença nelas. Notas, frequência e certificados ficam guardados.</p>
    <div class="linha">${E.arquivadas ? `${selo(`Arquivadas em ${dma(E.arquivadas)}`, 'ok')}${link('Ver as encerradas', '#/trilhas/encerradas')}` : btn(`Arquivar ${plural(ts.length, 'trilha', 'trilhas')}`, {ac: 'ad-arquivar', tipo: 'perigo', desab: !ts.length})}</div></section>
  </div>`;
});
function adAptosCertificado(ts) {
  const sim = [], nao = [];
  for (const t of ts) for (const p of alunosDaTrilha(t.id)) { const f = freqGeral(p.id); (f >= adCal(t).freq ? sim : nao).push({id: p.id, t, f}); }
  return {sim, nao};
}
ACOES['ad-certificados'] = async () => {
  const ano = adAnoAtual(), {sim} = adAptosCertificado(adAtivas().filter(t => t.ano === ano)), novos = sim.filter(x => !S.certificados.some(c => c.aluno === x.id && c.trilha === x.t.id));
  if (!await confirmar(`Gerar ${plural(novos.length, 'certificado', 'certificados')}?`, 'Cada aluno vê o certificado na área dele, com um código para conferir.', 'Gerar')) return;
  novos.forEach((x, i) => { const horas = Math.round(soma(adOfertas(x.t.id), o => aulasDa(o.id).filter(a => !a.cancelada).length) * 1.5); S.certificados.push({id: novoId('ct'), aluno: x.id, trilha: x.t.id, em: HOJE, horas, freq: x.f, codigo: `NES-${x.t.id.toUpperCase()}${String(ano).slice(2)}-${String(200 + i).padStart(4, '0')}`}); notificar(x.id, 'Seu certificado está pronto', `${x.t.nome} ${ano}`, '#/inicio', 'aluno'); });
  S.adEncerrar.certificados = HOJE;
  adRegistrar('Certificados', `Gerou ${plural(novos.length, 'certificado', 'certificados')} de ${ano}`, '#/certificados');
  refazer(); avisar(`${plural(novos.length, 'certificado gerado', 'certificados gerados')}.`);
};
ACOES['ad-ano-novo'] = async () => {
  const ano = adAnoAtual() + 1, ts = adAtivas().filter(t => t.ano === ano - 1);
  const r = await janela({titulo: `Abrir o ano de ${ano}`, ok: `Abrir ${ano}`, largo: true,
    corpo: `<div class="campos">${campo('Primeiro dia de aula', entrada('ini', `${ano}-02-14`, 'date'))}${campo('Último dia de aula', entrada('fim', `${ano}-10-20`, 'date'))}${campo('Recesso: começa', entrada('ri', `${ano}-07-03`, 'date'))}${campo('Recesso: termina', entrada('rf', `${ano}-07-28`, 'date'))}</div>
      <fieldset class="pilha-p" style="border:0;padding:0;margin:0"><legend class="rotulo">Trilhas que continuam</legend>${ts.map(t => marcar('t', `${esc(t.nome)} <span class="texto-suave">(${plural(adOfertas(t.id).length, 'disciplina', 'disciplinas')})</span>`, true, `value="${t.id}"`)).join('')}</fieldset>`,
    valida: x => !x.ini || !x.fim ? 'Preencha o primeiro e o último dia.' : x.fim <= x.ini ? 'O último dia precisa ser depois do primeiro.' : adAnoDe(x.ini) !== ano ? `O primeiro dia precisa ser em ${ano}.` : !x.t ? 'Marque pelo menos uma trilha.' : ''});
  if (!r) return;
  const novas = [];
  for (const tid of [].concat(r.t)) {
    const t = S.trilhas[tid]; if (adNomeRepetido(t.nome, ano)) continue;
    const id = novoId('t');
    S.trilhas[id] = {id, nome: t.nome, ano, coord: t.coord, ativa: true, modalidade: t.modalidade, inicio: r.ini, fim: r.fim, recesso: r.ri && r.rf ? [r.ri, r.rf] : null, freqMin: adCal(t).freq, criadaPor: euId(), criadaEm: HOJE};
    adOfertas(tid).filter(o => !o.encerrada).forEach(o => { const m = S.adCatalogo.find(c => c.nome === o.nome) || {nome: o.nome, cor: o.cor}; adCriarOferta(id, m, o.prof, o.monitor, o.slots); });
    novas.push(id);
  }
  S.adEncerrar.anoNovo = {ano, ini: r.ini, fim: r.fim, rec: r.ri && r.rf ? [r.ri, r.rf] : null, em: HOJE, ids: novas};
  adRegistrar('Trilhas', `Abriu o ano de ${ano}, com ${plural(novas.length, 'trilha', 'trilhas')}`, '#/trilhas');
  refazer(); avisar(`Ano de ${ano} aberto, com ${plural(novas.length, 'trilha nova', 'trilhas novas')}.`, {link: '#/trilhas'});
};
ACOES['ad-arquivar'] = async () => {
  const ano = adAnoAtual(), ts = adAtivas().filter(t => t.ano === ano), al = soma(ts, t => alunosDaTrilha(t.id).length), E = S.adEncerrar;
  if (!await confirmar(`Arquivar ${plural(ts.length, 'trilha', 'trilhas')} de ${ano}?`, `Elas vão para Encerradas e saem do menu de alunos e equipe. ${al ? `${plural(al, 'aluno ainda está', 'alunos ainda estão')} nelas (quem conclui o programa fica assim mesmo). ` : ''}${E.anoNovo ? `O ano letivo passa a ser ${E.anoNovo.ano}.` : 'O ano novo ainda não foi aberto.'}`, 'Arquivar', {perigo: true})) return;
  ts.forEach(t => { const c = adCal(t); t.ativa = false; t.fimTxt = dma(c.fim); adOfertas(t.id).forEach(o => Object.assign(o, {encerrada: true, final: dma(c.fim)})); });
  if (E.anoNovo) Object.assign(S.config, {anoIni: E.anoNovo.ini, anoFim: E.anoNovo.fim, recesso: E.anoNovo.rec, programa: `PETI ${E.anoNovo.ano}`});
  E.arquivadas = HOJE;
  adRegistrar('Trilhas', `Arquivou ${plural(ts.length, 'trilha', 'trilhas')} de ${ano}`, '#/trilhas/encerradas');
  salvar(); ir('#/trilhas/encerradas'); avisar(`${plural(ts.length, 'trilha arquivada', 'trilhas arquivadas')}.`);
};

/* ---------- Ano letivo: datas, recesso, feriados e frequência mínima ---------- */
tela('admin', 'ano-letivo', 'Ano letivo', () => {
  const C = S.config, fs = [...S.feriados].sort((a, b) => a.data.localeCompare(b.data));
  const nAulas = d => Object.values(S.aulas).filter(a => a.data === d && a.cancelada).length;
  return `${cab('Ano letivo', {sub: `As datas de ${adAnoAtual()} e as regras que valem para todas as trilhas. Cada trilha pode ter o calendário próprio, na página dela.`})}
  <div class="pilha-g"><form class="cartao pilha" data-envia="ad-ano" novalidate><h2 class="subtitulo">Datas e regras</h2>
    <div class="campos">${campo('Início das aulas', entrada('anoIni', C.anoIni, 'date'))}${campo('Fim das aulas', entrada('anoFim', C.anoFim, 'date'))}${campo('Recesso: começa', entrada('ri', C.recesso?.[0] || '', 'date'))}${campo('Recesso: termina', entrada('rf', C.recesso?.[1] || '', 'date'))}</div>
    <div class="campos">${campo('Frequência mínima (%)', entrada('freqMin', C.freqMin, 'number', 'min="50" max="100"'), {ajuda: 'Abaixo dela, o aluno entra em alerta e a coordenação é avisada.'})}${campo('Prazo para justificar falta (dias)', entrada('prazo', C.prazoJustificarDias, 'number', 'min="1" max="30"'), {ajuda: 'Contados a partir do dia da aula.'})}</div>
    <div class="rodape-form"><button class="btn">Salvar o ano letivo</button></div></form>
  ${secao('Feriados', `<p class="menor texto-suave">As aulas do dia do feriado ficam canceladas sozinhas, e alunos e equipe recebem um aviso.</p>
    ${tabela(['Data', 'Feriado', ['Aulas canceladas'], '<span class="so-leitor">Ações</span>'], fs.map(f => ({c: [`<span class="numero">${dma(f.data)}</span> <span class="texto-suave">${SEMANA_LONGA[diaDe(f.data)].toLowerCase()}</span>`, esc(f.nome), nAulas(f.data), f.data > HOJE ? btn('Tirar', {ac: 'ad-tirar-feriado', dados: {data: f.data}, peq: true}) : '<span class="menor texto-suave">já passou</span>']})), {vazioTxt: 'Nenhum feriado cadastrado.'})}
    <form class="cartao pilha" data-envia="ad-feriado" novalidate><h3 class="titulo-3">Acrescentar feriado</h3><div class="campos">${campo('Data', entrada('data', '', 'date', `min="${somaDias(HOJE, 1)}"`))}${campo('Nome', entrada('nome', '', 'text', 'placeholder="Ex.: Dia do Professor"'))}</div><div class="rodape-form"><button class="btn btn-secundario">Acrescentar feriado</button></div></form>`)}
  </div>`;
});
ENVIA['ad-ano'] = d => {
  const e = !d.anoIni || !d.anoFim ? 'Preencha o início e o fim das aulas.' : d.anoFim <= d.anoIni ? 'O fim precisa ser depois do início.' : !!d.ri !== !!d.rf ? 'Preencha o começo e o fim do recesso, ou deixe os dois vazios.' : d.ri && (d.rf < d.ri || d.ri < d.anoIni || d.rf > d.anoFim) ? 'O recesso precisa ficar dentro do ano letivo.' : !(+d.freqMin >= 50 && +d.freqMin <= 100) ? 'A frequência mínima vai de 50 a 100.' : !(+d.prazo >= 1 && +d.prazo <= 30) ? 'O prazo para justificar vai de 1 a 30 dias.' : '';
  if (e) return avisar(e, {tom: 'erro'});
  Object.assign(S.config, {anoIni: d.anoIni, anoFim: d.anoFim, recesso: d.ri ? [d.ri, d.rf] : null, freqMin: +d.freqMin, prazoJustificarDias: +d.prazo});
  adRegistrar('Ano letivo', `Salvou o ano letivo: ${dma(d.anoIni)} a ${dma(d.anoFim)}, frequência mínima de ${d.freqMin}%`, '#/ano-letivo');
  refazer(); avisar('Ano letivo salvo.');
};
ENVIA['ad-feriado'] = async (d, f) => {
  const nome = String(d.nome || '').trim();
  if (!d.data) { $('[name=data]', f)?.focus(); return avisar('Escolha a data do feriado.', {tom: 'erro'}); }
  if (d.data <= HOJE) return avisar('Escolha um dia depois de hoje: aula que já aconteceu não pode ser cancelada.', {tom: 'erro'});
  if (!nome) { $('[name=nome]', f)?.focus(); return avisar('Escreva o nome do feriado.', {tom: 'erro'}); }
  if (adFeriado(d.data)) return avisar(`Já existe um feriado em ${dma(d.data)}.`, {tom: 'erro'});
  const aulas = Object.values(S.aulas).filter(a => a.data === d.data && !a.cancelada), ts = unico(aulas.map(a => S.ofertas[a.of]?.trilha).filter(Boolean));
  if (!await confirmar(`Acrescentar ${esc(nome)} (${dma(d.data)})?`, aulas.length ? `${plural(aulas.length, 'aula deste dia fica cancelada', 'aulas deste dia ficam canceladas')}, em ${plural(ts.length, 'trilha', 'trilhas')}. Alunos e equipe recebem um aviso.` : 'Não há aula neste dia.', 'Acrescentar')) return;
  aulas.forEach(a => { a.cancelada = `Feriado: ${nome}`; });
  S.feriados.push({data: d.data, nome});
  const avisados = unico([...ts.flatMap(t => alunosDaTrilha(t).map(p => p.id)), ...aulas.flatMap(a => [S.ofertas[a.of].prof, S.ofertas[a.of].monitor]).filter(Boolean)]);
  avisados.forEach(p => notificar(p, `Não tem aula em ${dm(d.data)}`, `${nome}: as aulas do dia foram canceladas.`, '#/agenda'));
  adRegistrar('Ano letivo', `Acrescentou o feriado ${nome} (${dma(d.data)}) e cancelou ${plural(aulas.length, 'aula', 'aulas')}`, '#/ano-letivo');
  refazer(); avisar(`${nome} acrescentado. ${plural(aulas.length, 'aula cancelada', 'aulas canceladas')}.`);
};
ACOES['ad-tirar-feriado'] = async d => {
  const f = adFeriado(d.data), aulas = Object.values(S.aulas).filter(a => a.data === d.data && String(a.cancelada).startsWith('Feriado'));
  if (!f) return;
  if (!await confirmar(`Tirar o feriado ${esc(f.nome)}?`, aulas.length ? `${plural(aulas.length, 'aula deste dia volta', 'aulas deste dia voltam')} a valer. Avise as turmas.` : 'Não há aula marcada neste dia.', 'Tirar o feriado')) return;
  aulas.forEach(a => { a.cancelada = ''; if (a.tema === 'Feriado') a.tema = ''; });
  S.feriados = S.feriados.filter(x => x !== f);
  adRegistrar('Ano letivo', `Tirou o feriado ${f.nome} (${dma(f.data)})`, '#/ano-letivo');
  refazer(); avisar(`${f.nome} saiu da lista.`, {desfazer: () => { S.feriados.push(f); aulas.forEach(a => { a.cancelada = `Feriado: ${f.nome}`; }); refazer(); }});
};

/* ---------- Papéis e permissões (só leitura) ---------- */
const AD_QUEM = {coord: 'Coordenação', prof: 'Professor', monitor: 'Monitor'};
tela('admin', 'papeis', 'Papéis e permissões', () => {
  const sim = (t = 'Sim') => selo(t, 'ok'), qv = S.adPrivacidade.quemVe;
  const dado = k => ['monitor', 'prof', 'coord'].map(x => qv[k]?.includes(x) ? sim(x === 'coord' ? 'Da trilha' : 'Dos seus alunos') : adNao);
  const linhas = [
    ['Assistir às aulas e responder provas', [sim(), adNao, adNao, adNao, adNao]],
    ['Ver o mural e o material da disciplina', [sim('Das suas'), sim('Das suas'), sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    ['Lançar presença na chamada', [adNao, sim('Das suas'), sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    ['Criar provas e listas', [adNao, adNao, sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    ['Corrigir respostas', [adNao, sim('Das suas'), sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    ['Liberar notas', [adNao, adNao, sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    ['Responder justificativa de falta', [adNao, adNao, sim('Das suas'), sim('Da trilha'), sim('Todas')]],
    [`Ver o CPF do aluno (${link('mudar', '#/privacidade')})`, [sim('O próprio'), ...dado('cpf'), sim('Todos')]],
    ['Ver saúde e necessidades especiais', [sim('O próprio'), ...dado('saude'), sim('Todos')]],
    ['Ver o endereço', [sim('O próprio'), ...dado('endereco'), sim('Todos')]],
    ['Ver o telefone do responsável', [sim('O próprio'), ...dado('responsavel'), sim('Todos')]],
    ['Acompanhamento e apoio psicológico', [adNao, adNao, adNao, sim('Da trilha'), sim('Todos')]],
    ['Mandar mensagem para a trilha', [adNao, adNao, adNao, sim('Da trilha'), sim('Todas')]],
    ['Criar trilhas, cadastrar e importar pessoas', [adNao, adNao, adNao, adNao, sim()]],
    ['Aceitar pedido de mudar questão do banco', [adNao, adNao, adNao, adNao, sim()]],
    ['Visualizar como outra pessoa e ver o Registro de ações', [adNao, adNao, adNao, adNao, sim()]],
  ];
  const varios = Object.values(S.pessoas).filter(p => p.ativo && p.papeis.length > 1).sort((a, b) => a.nome.localeCompare(b.nome));
  return `${cab('Papéis e permissões', {sub: 'Quem pode fazer o quê. Cada pessoa só vê o que é das trilhas e disciplinas dela.'})}
  <div class="pilha-g">${aviso('', 'Esta tabela só mostra as regras: elas vêm da especificação do sistema. As linhas de dados pessoais mudam em Privacidade e dados.')}
  ${tabela(['O que', 'Aluno', 'Monitor', 'Professor', 'Coordenação', 'Administração'], linhas.map(([t, v]) => ({c: [t, ...v]})))}
  ${secao('Quem tem mais de um papel', `<p class="menor texto-suave">Troca de papel no botão com o nome, no alto da tela, sem sair do site.</p>${tabela(['Pessoa', 'Papéis', 'Onde atua', '<span class="so-leitor">Ações</span>'], varios.map(p => ({ir: `#/pessoa/${p.id}`, c: [adNome(p.id), p.papeis.map(x => PAPEL_CURTO[x]).join(', '), p.papeis.map(x => `<span class="menor">${PAPEL_CURTO[x]}: ${esc(escopoTxt(p.id, x))}</span>`).join('<br>'), btn('Mudar papéis', {ac: 'ad-papeis', dados: {id: p.id}, peq: true})]})))}`)}
  ${secao('Mudar o papel de outra pessoa', `<p class="menor texto-suave">Em ${link('Pessoas', '#/pessoas/equipe')}, abra a pessoa e use "Mudar papéis".</p>${listaItens(adComPapel('prof', 'monitor', 'coord', 'admin').filter(p => p.papeis.length === 1).map(p => ({titulo: esc(p.nome), txt: PAPEL_CURTO[p.papeis[0]], ir: `#/pessoa/${p.id}`, lado: btn('Mudar papéis', {ac: 'ad-papeis', dados: {id: p.id}, peq: true})})))}`)}
  </div>`;
});

/* ---------- Privacidade e dados (LGPD) ---------- */
tela('admin', 'privacidade', 'Privacidade e dados', ([aba = '']) => {
  const P = S.adPrivacidade, ab = adPedidosAbertos();
  const corpo = {'': adPrivQuemVe, pedidos: adPrivPedidos, imagem: adPrivImagem, guarda: adPrivGuarda}[aba] || adPrivQuemVe;
  return `${cab('Privacidade e dados', {sub: 'Os alunos são menores de idade. Aqui ficam as regras da LGPD: quem vê cada dado, os pedidos das famílias, o termo de imagem e por quanto tempo guardamos.'})}
  <div class="pilha-g">${abas('#/privacidade', [['', 'Quem vê o quê'], ['pedidos', 'Pedidos', ab.length || ''], ['imagem', 'Uso de imagem'], ['guarda', 'Por quanto tempo']], aba)}${corpo(P)}</div>`;
});
function adPrivQuemVe(P) {
  const dados = [['cpf', 'CPF'], ['saude', 'Saúde e necessidades especiais'], ['endereco', 'Endereço'], ['responsavel', 'Telefone e e-mail do responsável']];
  return `${aviso('atencao', 'Mostre um dado sensível só a quem precisa dele para cuidar do aluno. Toda vez que alguém abre uma ficha, fica no Registro de ações.')}
  <form class="pilha" data-envia="ad-quem-ve">${tabela(['Dado', 'Coordenação da trilha', 'Professor', 'Monitor', 'Administração'], dados.map(([k, t]) => ({c: [`<strong>${t}</strong>`, ...['coord', 'prof', 'monitor'].map(x => `<label class="marcar-linha"><input type="checkbox" name="${k}" value="${x}" ${P.quemVe[k]?.includes(x) ? 'checked' : ''}><span class="so-leitor">${AD_QUEM[x]} vê ${t}</span></label>`), selo('Sempre', 'ok')]})))}
  <p class="menor texto-suave">Professor e monitor só veem os alunos das disciplinas deles; a coordenação, os da trilha dela. O aluno sempre vê os próprios dados.</p>
  <div class="rodape-form"><button class="btn">Salvar quem vê</button></div></form>`;
}
ENVIA['ad-quem-ve'] = d => {
  for (const k of ['cpf', 'saude', 'endereco', 'responsavel']) S.adPrivacidade.quemVe[k] = [].concat(d[k] || []);
  adRegistrar('Privacidade', 'Mudou quem vê CPF, saúde, endereço e responsável', '#/privacidade');
  refazer(); avisar('Salvo. Vale na hora para todo mundo.');
};
function adPrivPedidos(P) {
  const v = [...P.pedidos].sort((a, b) => (a.status === 'aberto' ? 0 : 1) - (b.status === 'aberto' ? 0 : 1) || a.em.localeCompare(b.em));
  const cartao = p => {
    const pz = adPrazoLgpd(p), aberto = p.status === 'aberto';
    return `<article class="cartao pilha" id="${p.id}"><div class="linha-entre"><div class="linha-p">${selo(AD_LGPD[p.tipo], p.tipo === 'exclusao' ? 'erro' : '')}<strong>${pessoa(p.pessoa)}</strong><span class="menor texto-suave">${esc(p.quem)} · ${dma(p.em)}</span></div>
      ${aberto ? selo(pz < 0 ? 'Prazo vencido' : pz === 0 ? 'Vence hoje' : `Responder até ${dm(somaDias(p.em, 15))}`, pz <= 3 ? 'erro' : 'atencao') : selo(p.status === 'atendido' ? 'Atendido' : 'Recusado', p.status === 'atendido' ? 'ok' : '')}</div>
      <p class="texto">${esc(p.txt)}</p>
      ${aberto ? `<div class="acoes">${btn(p.tipo === 'exclusao' ? 'Apagar os dados' : 'Atender', {ac: 'ad-lgpd-atender', dados: {id: p.id}, tipo: p.tipo === 'exclusao' ? 'perigo' : 'sec'})}${btn('Recusar', {ac: 'ad-lgpd-recusar', dados: {id: p.id}})}${link('Abrir a ficha', `#/pessoa/${p.pessoa}`)}</div>` : `<p class="menor texto-suave">${esc(p.resp || '')} · ${dma(p.respEm)}</p>`}</article>`;
  };
  return `<div class="linha-entre"><p class="menor texto-suave">A família ou o próprio aluno pode pedir para ver, corrigir ou apagar os dados. A lei dá 15 dias para responder.</p>${btn('Registrar um pedido', {ac: 'ad-lgpd-novo', icone: 'mais'})}</div>
  ${v.length ? `<div class="pilha">${v.map(cartao).join('')}</div>` : vazio('Nenhum pedido', 'Quando chegar um pedido por e-mail ou telefone, registre aqui para não perder o prazo.')}`;
}
ACOES['ad-lgpd-novo'] = async () => {
  const ps = Object.values(S.pessoas).sort((a, b) => a.nome.localeCompare(b.nome));
  const r = await janela({titulo: 'Registrar um pedido sobre dados', ok: 'Registrar', largo: true, corpo: `<div class="campos">${campo('De quem são os dados', escolha('pessoa', [['', 'Escolha'], ...ps.map(p => [p.id, `${p.nome}${p.ativo ? '' : ' (desativada)'}`])], ''))}${campo('Quem pediu', entrada('quem', '', 'text', 'placeholder="Ex.: Responsável (mãe)"'))}${campo('O que pede', escolha('tipo', Object.entries(AD_LGPD), 'correcao'))}</div>${campo('Pedido', area('txt', '', 3), {ajuda: 'Escreva como chegou: o que a pessoa quer.'})}`,
    valida: x => !x.pessoa ? 'Escolha de quem são os dados.' : !x.txt.trim() ? 'Escreva o pedido.' : ''});
  if (!r) return;
  S.adPrivacidade.pedidos.push({id: novoId('lg'), pessoa: r.pessoa, quem: r.quem.trim() || 'Não informado', tipo: r.tipo, txt: r.txt.trim(), em: HOJE, status: 'aberto'});
  adRegistrar('Privacidade', `Registrou um pedido de ${AD_LGPD[r.tipo].toLowerCase()} de ${nomeDe(r.pessoa)}`, '#/privacidade/pedidos');
  refazer(); avisar(`Pedido registrado. Responda até ${dma(somaDias(HOJE, 15))}.`);
};
ACOES['ad-lgpd-atender'] = async d => {
  const p = S.adPrivacidade.pedidos.find(x => x.id === d.id), pe = S.pessoas[p.pessoa];
  let resp;
  if (p.tipo === 'exclusao') {
    if (!await confirmarExclusao(`Apagar os dados pessoais de ${esc(pe.nome)}?`, 'Somem CPF, endereço, telefones, e-mail, saúde e necessidades especiais. Ficam só o nome e o histórico de notas e frequência, que guardamos pelo prazo da aba "Por quanto tempo".', {ok: 'Apagar os dados'})) return;
    Object.assign(pe, {cpf: '', rua: '', bairro: '', cep: '', tel: '', email: '', saude: '', especial: '', respTel: '', respEmail: '', emergTel: '', ativo: false});
    resp = 'Dados pessoais apagados. Ficaram o nome e o histórico escolar.';
  } else {
    const r = await janela({titulo: `Atender o pedido de ${esc(pe.nome)}`, ok: 'Marcar como atendido', corpo: `<p class="menor texto-suave">${p.tipo === 'correcao' ? `Corrija o dado na ${link('ficha', `#/pessoa/${pe.id}`)} antes.` : 'Mande a cópia dos dados para o e-mail de quem pediu.'}</p>${campo('O que foi feito', area('resp', p.tipo === 'correcao' ? 'Dado corrigido na ficha.' : 'Cópia dos dados enviada por e-mail.', 2), {ajuda: 'Quem pediu recebe esta resposta.'})}`, valida: x => x.resp.trim() ? '' : 'Escreva o que foi feito.'});
    if (!r) return; resp = r.resp.trim();
  }
  Object.assign(p, {status: 'atendido', resp, respEm: HOJE});
  adRegistrar('Privacidade', `Atendeu o pedido de ${AD_LGPD[p.tipo].toLowerCase()} de ${pe.nome}`, '#/privacidade/pedidos');
  refazer(); avisar('Pedido atendido.');
};
ACOES['ad-lgpd-recusar'] = async d => {
  const p = S.adPrivacidade.pedidos.find(x => x.id === d.id);
  const r = await janela({titulo: 'Recusar o pedido?', ok: 'Recusar', perigoBotao: true, corpo: campo('Motivo', area('resp', '', 3), {ajuda: 'Quem pediu vai ler. Ex.: a lei obriga a guardar as notas por 5 anos.'}), valida: x => x.resp.trim() ? '' : 'Escreva o motivo.'});
  if (!r) return;
  Object.assign(p, {status: 'recusado', resp: r.resp.trim(), respEm: HOJE});
  adRegistrar('Privacidade', `Recusou o pedido de ${AD_LGPD[p.tipo].toLowerCase()} de ${nomeDe(p.pessoa)}`, '#/privacidade/pedidos');
  refazer(); avisar('Pedido recusado. A resposta foi enviada.');
};
function adPrivImagem(P) {
  const al = Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('aluno')), nao = al.filter(p => !p.imagem), semTermo = al.filter(p => !p.termo);
  return `${numeros([{valor: al.length - nao.length, rotulo: 'Autorizam o uso de imagem'}, {valor: nao.length, rotulo: 'Não autorizam'}, {valor: semTermo.length, rotulo: 'Sem termo assinado', href: '#/pessoas/incompletas'}])}
  <div class="lado"><form class="cartao pilha" data-envia="ad-termo">${campo('Texto do termo de uso de imagem', area('termo', P.termo, 7), {ajuda: 'É o texto que a família assina na matrícula. Mudar o texto não muda quem já assinou.'})}<div class="rodape-form"><button class="btn">Salvar o termo</button></div></form>
  <aside class="cartao pilha"><h2 class="titulo-3">Não aparecem em foto nem vídeo</h2>${nao.length ? `<ul class="lista-linhas">${nao.map(p => `<li class="linha-entre">${pessoa(p.id)}<span class="menor texto-suave">${esc(S.trilhas[p.trilha]?.nome || '')}</span></li>`).join('')}</ul>` : '<p class="menor texto-suave">Todos os alunos autorizam.</p>'}<p class="menor texto-suave">Antes de postar foto de aula ou evento, confira esta lista.</p></aside></div>`;
}
ENVIA['ad-termo'] = d => {
  if (!String(d.termo || '').trim()) return avisar('O termo não pode ficar vazio.', {tom: 'erro'});
  S.adPrivacidade.termo = d.termo.trim();
  adRegistrar('Privacidade', 'Mudou o texto do termo de uso de imagem', '#/privacidade/imagem');
  refazer(); avisar('Termo salvo. Vale para as próximas matrículas.');
};
function adPrivGuarda(P) {
  const G = P.guarda, anos = n => [['1', '1 ano'], ['2', '2 anos'], ['5', '5 anos'], ['10', '10 anos']].filter(x => n.includes(x[0]));
  const des = Object.values(S.pessoas).filter(p => !p.ativo && p.adSaiu && (p.cpf || p.rua || p.tel)).map(p => ({p, vence: somaDias(p.adSaiu, +G.saiu * 365)})).sort((a, b) => a.vence.localeCompare(b.vence));
  const vencidos = des.filter(x => x.vence <= HOJE);
  return `<div class="lado"><form class="cartao pilha" data-envia="ad-guarda"><h2 class="subtitulo">Por quanto tempo guardamos</h2>
    ${campo('Dados pessoais de quem saiu do programa', escolha('saiu', anos(['1', '2', '5']), G.saiu), {ajuda: 'CPF, endereço, telefones e saúde. Depois disso, o sistema avisa para apagar.'})}
    ${campo('Notas, frequência e certificados', escolha('notas', [...anos(['5', '10']), ['sempre', 'Para sempre']], G.notas), {ajuda: 'O histórico escolar. Serve para a declaração e o certificado.'})}
    ${campo('Registro de ações', escolha('log', anos(['1', '2', '5']), G.log))}
    ${campo('Fotos e vídeos com alunos', escolha('imagem', [['ano', 'Até o fim do ano letivo'], ['1', '1 ano'], ['termo', 'Enquanto o termo valer']], G.imagem))}
    <div class="rodape-form"><button class="btn">Salvar os prazos</button></div></form>
  <aside class="cartao pilha"><h2 class="titulo-3">O que vence</h2>${vencidos.length ? `<p class="texto">${plural(vencidos.length, 'pessoa passou', 'pessoas passaram')} do prazo: ${vencidos.map(x => pessoa(x.p.id)).join(', ')}.</p>${btn('Apagar os dados vencidos', {ac: 'ad-apagar-vencidos', tipo: 'perigo'})}` : `<p class="texto">Nada vence agora.</p>${des.length ? `<p class="menor texto-suave">O próximo: ${pessoa(des[0].p.id)}, em ${dma(des[0].vence)}.</p>` : ''}`}</aside></div>`;
}
ENVIA['ad-guarda'] = d => {
  Object.assign(S.adPrivacidade.guarda, {saiu: d.saiu, notas: d.notas, log: d.log, imagem: d.imagem});
  adRegistrar('Privacidade', 'Mudou por quanto tempo os dados ficam guardados', '#/privacidade/guarda');
  refazer(); avisar('Prazos salvos.');
};
ACOES['ad-apagar-vencidos'] = async () => {
  const G = S.adPrivacidade.guarda, v = Object.values(S.pessoas).filter(p => !p.ativo && p.adSaiu && somaDias(p.adSaiu, +G.saiu * 365) <= HOJE);
  if (!await confirmarExclusao(`Apagar os dados de ${plural(v.length, 'pessoa', 'pessoas')}?`, 'Somem CPF, endereço, telefones e saúde. Ficam o nome e o histórico escolar.', {ok: 'Apagar'})) return;
  v.forEach(p => Object.assign(p, {cpf: '', rua: '', bairro: '', cep: '', tel: '', saude: '', respTel: '', emergTel: ''}));
  adRegistrar('Privacidade', `Apagou os dados vencidos de ${plural(v.length, 'pessoa', 'pessoas')}`, '#/privacidade/guarda');
  refazer(); avisar('Dados apagados.');
};

/* ---------- Configurações: programa, marca e avisos por e-mail ---------- */
const AD_MARCA = [['principal', 'Cor principal', 'Botões, links e foco'], ['principal_texto', 'Texto no botão principal', ''], ['principal_no_escuro', 'Cor principal no tema escuro', 'Precisa ser clara'], ['destaque', 'Destaque', 'O novo, o que pede olho'], ['destaque_texto', 'Texto sobre o destaque', ''], ['aviso', 'Aviso', 'Chamadas de atenção'], ['aviso_texto', 'Texto sobre o aviso', ''], ['barra_inicio', 'Barra lateral: começo', ''], ['barra_fim', 'Barra lateral: fim', ''], ['barra_texto', 'Texto da barra lateral', '']];
const AD_PARES = [['Botão principal', 'principal', 'principal_texto'], ['Destaque', 'destaque', 'destaque_texto'], ['Aviso', 'aviso', 'aviso_texto'], ['Barra lateral (começo)', 'barra_inicio', 'barra_texto'], ['Barra lateral (fim)', 'barra_fim', 'barra_texto']];
tela('admin', 'configuracoes', 'Configurações', ([aba = '']) => {
  const C = S.config, av = C.avisosEmail || {};
  const corpo = aba === 'marca' ? `<form class="pilha-g" data-envia="ad-marca" novalidate><div class="lado"><div class="cartao pilha"><h2 class="subtitulo">Cores da marca</h2><p class="menor texto-suave">Cada cor tem um papel. O sistema não aceita um par de texto e fundo com contraste menor que 4,5 para 1.</p>
      <div class="campos">${AD_MARCA.map(([k, t, a]) => campo(t, `<input type="color" name="${k}" data-var="--marca-${k.replace(/_/g, '-')}">`, {ajuda: a})).join('')}</div>
      <div class="campo"><p class="rotulo">Logo</p><div class="linha"><img src="tema/logo-nes.svg" alt="Logo atual" width="48" height="48">${arquivo('logo', 'Trocar o logo', '.svg,.png')}</div><p class="campo-ajuda">SVG de preferência, quadrado.</p></div>
      <div class="rodape-form">${btn('Voltar às cores do tema', {ac: 'ad-marca-padrao'})}<button class="btn">Salvar a marca</button></div></div>
    <aside class="pilha"><div class="amostra pilha" id="ad-previa"><p class="rotulo">Prévia</p><div class="bloco-destaque pilha"><p class="subtitulo">${esc(C.programa)}</p><p class="menor">Próxima aula em 8 minutos</p><div>${btn('Entrar na aula', {tipo: 'destaque', ac: 'ad-previa'})}</div></div>
      <div class="linha">${btn('Botão principal', {tipo: 'principal', ac: 'ad-previa'})}${btn('Secundário', {ac: 'ad-previa'})}</div><div class="linha">${link('Um link', '#/configuracoes/marca')}${selo('Nova', 'destaque')}${selo('2 para fazer', 'aviso')}</div></div>
      <section class="cartao pilha"><h2 class="titulo-3">Contraste</h2><ul class="confere" id="ad-contraste" aria-live="polite"></ul></section></aside></div></form>`
    : aba === 'avisos' ? `<form class="cartao pilha media" data-envia="ad-avisos"><p class="texto">No site, tudo chega pelo sininho. Escolha o que também vai por e-mail. Cada pessoa ainda pode desligar os dela em Minha conta.</p>
      <fieldset class="pilha-p" style="border:0;padding:0;margin:0"><legend class="rotulo">Para alunos e responsáveis</legend>${marcar('nota', 'Nota liberada', av.nota ?? true)}${marcar('prova', 'Prova ou lista aberta', av.prova ?? true)}${marcar('falta', 'Falta numa aula', av.falta ?? true)}${marcar('mensagem', 'Mensagem da coordenação', av.mensagem ?? true)}</fieldset>
      <fieldset class="pilha-p" style="border:0;padding:0;margin:0"><legend class="rotulo">Para a equipe</legend>${marcar('correcao', 'Respostas para corrigir', av.correcao ?? true)}${marcar('justificativa', 'Justificativa de falta esperando resposta', av.justificativa ?? true)}${marcar('duvida', 'Dúvida de aluno', av.duvida ?? false)}</fieldset>
      <fieldset class="pilha-p" style="border:0;padding:0;margin:0"><legend class="rotulo">Resumo semanal</legend>${marcar('resumoSemanal', 'Mandar à coordenação de cada trilha um resumo da semana: frequência, alunos em alerta, correção atrasada e aulas sem tema', !!C.resumoSemanal)}${campo('Dia do resumo', escolha('resumoDia', [['5', 'Sexta, às 17h'], ['1', 'Segunda, às 7h']], String(C.adResumoDia || '5')))}</fieldset>
      <div class="rodape-form"><button class="btn">Salvar os avisos</button></div></form>`
    : `<form class="cartao pilha media" data-envia="ad-config" novalidate>${campo('Nome do programa', entrada('programa', C.programa), {ajuda: 'Aparece no topo do menu, nos e-mails e nos certificados.'})}${campo('Instituição', entrada('instituicao', C.instituicao))}${campo('E-mail de contato', entrada('email', C.email, 'email'), {ajuda: 'Para onde as famílias escrevem. Aparece nos e-mails e na página de ajuda.'})}<div class="rodape-form"><button class="btn">Salvar</button></div></form>`;
  return `${cab('Configurações', {sub: 'O nome do programa, a marca e os avisos por e-mail.'})}<div class="pilha-g">${abas('#/configuracoes', [['', 'Programa'], ['marca', 'Marca'], ['avisos', 'Avisos por e-mail']], aba)}${corpo}</div>`;
}, {depois: ([aba = '']) => { if (aba === 'marca') adLigarMarca(); }});
const adHex = v => /^#[0-9a-f]{6}$/i.test(String(v).trim()) ? String(v).trim() : '';
function adLuz(hex) { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const adContraste = (a, b) => { const [x, y] = [adLuz(a), adLuz(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
function adCoresDaTela() { const v = {}; for (const i of $$('#app input[type=color]')) v[i.name] = i.value; return v; }
function adPrevia() {
  const v = adCoresDaTela(), p = $('#ad-previa'), escuro = temaAtual() === 'escuro';
  if (!p) return;
  const acao = escuro ? v.principal_no_escuro : v.principal;
  const vars = {'--acao': acao, '--acao-como-texto': acao, '--acao-suave': `color-mix(in oklab, ${acao} 9%, var(--superficie))`, '--destaque': v.destaque, '--destaque-texto': v.destaque_texto, '--aviso': v.aviso, '--aviso-texto': v.aviso_texto, '--marca-barra-inicio': v.barra_inicio, '--marca-barra-fim': v.barra_fim, '--marca-barra-texto': v.barra_texto};
  if (!escuro) vars['--acao-texto'] = v.principal_texto;
  for (const [k, x] of Object.entries(vars)) p.style.setProperty(k, x);
  const lista = $('#ad-contraste');
  if (lista) lista.innerHTML = AD_PARES.map(([t, a, b]) => { const c = adContraste(v[a], v[b]); return adConfere(c >= 4.5, `${t}: <span class="numero">${num(c, 1)}</span> para 1${c >= 4.5 ? '' : ' (o mínimo é 4,5)'}`); }).join('');
}
function adLigarMarca() {
  const raiz = getComputedStyle(document.documentElement), salvo = S.config.adMarca || {};
  for (const i of $$('#app input[type=color]')) {
    i.value = adHex(salvo[i.name]) || adHex(raiz.getPropertyValue(i.dataset.var)) || i.value;
    i.addEventListener('input', adPrevia);
  }
  adPrevia();
}
ACOES['ad-marca-padrao'] = () => { const raiz = getComputedStyle(document.documentElement); for (const i of $$('#app input[type=color]')) i.value = adHex(raiz.getPropertyValue(i.dataset.var)) || i.value; adPrevia(); avisar('Voltaram as cores do tema. Salve para guardar.'); };
ACOES['ad-previa'] = () => avisar('Isto é só a prévia: os botões de verdade ficam nas telas.');
ENVIA['ad-marca'] = d => {
  const ruins = AD_PARES.filter(([, a, b]) => adContraste(d[a], d[b]) < 4.5).map(([t]) => t);
  if (ruins.length) return avisar(`Contraste baixo em: ${ruins.join(', ')}. Escureça o fundo ou troque a cor do texto.`, {tom: 'erro'});
  S.config.adMarca = Object.fromEntries(AD_MARCA.map(([k]) => [k, d[k]]));
  adRegistrar('Configurações', `Mudou as cores da marca${d.logo ? ' e o logo' : ''}`, '#/configuracoes/marca');
  salvar(); avisar('Marca salva. No site, ela vai para o tema.json e vale depois de reiniciar o servidor.');
};
ENVIA['ad-config'] = d => {
  if (!String(d.programa || '').trim()) return avisar('Escreva o nome do programa.', {tom: 'erro'});
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(d.email || '').trim())) return avisar('Escreva um e-mail de contato completo.', {tom: 'erro'});
  Object.assign(S.config, {programa: d.programa.trim(), instituicao: String(d.instituicao || '').trim(), email: d.email.trim()});
  adRegistrar('Configurações', `Mudou os dados do programa (${S.config.programa})`, '#/configuracoes');
  refazer(); avisar('Configurações salvas.');
};
ENVIA['ad-avisos'] = (d, f) => {
  const av = S.config.avisosEmail ||= {};
  for (const c of $$('fieldset input[type=checkbox]', f)) if (c.name !== 'resumoSemanal') av[c.name] = c.checked;
  S.config.resumoSemanal = 'resumoSemanal' in d; S.config.adResumoDia = d.resumoDia;
  adRegistrar('Configurações', 'Mudou os avisos por e-mail', '#/configuracoes/avisos');
  refazer(); avisar('Avisos salvos.');
};

/* ---------- Visualizar como ---------- */
tela('admin', 'ver-como', 'Visualizar como', ([pap = 'aluno']) => {
  const p = ['aluno', 'monitor', 'prof', 'coord'].includes(pap) ? pap : 'aluno', ps = adComPapel(p).filter(x => x.id !== euId());
  const ult = S.log.filter(l => l.cat === 'Visualizar como').slice(0, 5);
  return `${cab('Visualizar como', {sub: 'Veja o site do jeito que outra pessoa vê, para tirar uma dúvida ou conferir um problema que ela contou.'})}
  <div class="pilha-g">${aviso('atencao', '<strong>Tudo fica registrado.</strong> A entrada, a saída e o que você fizer vão para o Registro de ações, no seu nome. Nada é feito no nome da outra pessoa. Para voltar, use a faixa no alto da tela.')}
  <div class="pilha">${abas('#/ver-como', ['aluno', 'monitor', 'prof', 'coord'].map(x => [x, PAPEL_CURTO[x], adComPapel(x).filter(y => y.id !== euId()).length]), p)}
  ${buscador('Buscar pelo nome', {nome: 'ver-como'})}
  ${tabela(['Nome', 'Onde atua', '<span class="so-leitor">Ações</span>'], ps.map(x => ({busca: x.nome, c: [pessoa(x.id, {foto: true}), esc(escopoTxt(x.id, p)), btn('Ver como', {ac: 'ad-ver-como', dados: {id: x.id, papel: p}, peq: true, icone: 'olho'})]})), {vazioTxt: 'Ninguém com este papel.'})}
  ${semResultado('Ninguém com esse nome.')}</div>
  ${secao('Últimas visualizações', listaItens(ult.map(l => ({titulo: esc(l.txt), txt: `${esc(nomeDe(l.por))} · ${quando(l.em, l.hora).toLowerCase()}`, ir: `#/log/${encodeURIComponent('Visualizar como')}`})), {vazioTxt: 'Ninguém usou ainda.'}), {acao: link('Ver no registro', `#/log/${encodeURIComponent('Visualizar como')}`)})}
  </div>`;
});
ACOES['ad-ver-como'] = d => {
  const p = S.pessoas[d.id];
  adRegistrar('Visualizar como', `Começou a ver o site como ${p.nome} (${PAPEL_CURTO[d.papel]})`, `#/pessoa/${p.id}`);
  S.sessao = {pessoa: d.id, papel: d.papel, verComo: {pessoa: euId(), papel: 'admin', volta: `#/ver-como/${d.papel}`}};
  S.ui = {trilha: ''}; salvar(); ultimaRota = ''; ir('#/inicio');
  avisar(`Você está vendo o site como ${p.nome}.`);
};

/* ---------- Registro de ações ---------- */
tela('admin', 'log', 'Registro de ações', ([cat = '-', quem = '-', de = '-', ate = '-']) => {
  const cats = unico(S.log.map(l => l.cat)).sort(), pessoas = unico(S.log.map(l => l.por)).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b)));
  const c = cat === '-' || cat === 'todas' ? '' : cat, q = quem === '-' ? '' : quem, d1 = de === '-' ? '' : de, d2 = ate === '-' ? '' : ate;
  const v = S.log.filter(l => (!c || l.cat === c) && (!q || l.por === q) && (!d1 || l.em >= d1) && (!d2 || l.em <= d2));
  const filtrado = c || q || d1 || d2;
  return `${cab('Registro de ações', {sub: 'Quem fez o quê e quando. Ninguém consegue apagar. Clique na linha para ver o que foi mexido.', acoes: btn('Baixar planilha', {ac: 'ad-log-csv', icone: 'download', dados: {cat: c, quem: q, de: d1, ate: d2}})})}
  <div class="pilha"><form class="filtros-linha" data-envia="ad-log-filtro" novalidate>
    ${campo('Categoria', escolha('cat', [['', 'Todas'], ...cats.map(x => [x, x])], c))}${campo('Pessoa', escolha('quem', [['', 'Todas'], ...pessoas.map(x => [x, nomeDe(x)])], q))}
    ${campo('De', entrada('de', d1, 'date'))}${campo('Até', entrada('ate', d2, 'date'))}
    <div class="acoes"><button class="btn btn-secundario">Filtrar</button>${filtrado ? link('Limpar', '#/log') : ''}</div></form>
  ${buscador('Buscar no texto', {nome: 'log'})}
  <p class="menor texto-suave">${plural(v.length, 'ação', 'ações')}${filtrado ? ' com este filtro' : ''}.</p>
  ${tabela(['Quando', 'Quem', 'Categoria', 'O que fez'], v.map(l => { const dest = adDestinoLog(l); return {ir: dest, alvo: 3, busca: `${nomeDe(l.por)} ${l.txt} ${l.cat}`, c: [`<span class="numero">${quando(l.em, l.hora)}</span>`, pessoa(l.por), selo(esc(l.cat)), esc(l.txt)]}; }), {vazioTxt: 'Nenhuma ação com este filtro.'})}
  ${semResultado('Nada encontrado.')}</div>`;
});
ENVIA['ad-log-filtro'] = d => {
  if (d.de && d.ate && d.ate < d.de) return avisar('A data final precisa ser depois da inicial.', {tom: 'erro'});
  const p = [d.cat, d.quem, d.de, d.ate].map(x => x ? encodeURIComponent(x) : '-');
  while (p.length && p[p.length - 1] === '-') p.pop();
  ir(`#/log${p.length ? '/' + p.join('/') : ''}`);
};
ACOES['ad-log-csv'] = d => {
  const v = S.log.filter(l => (!d.cat || l.cat === d.cat) && (!d.quem || l.por === d.quem) && (!d.de || l.em >= d.de) && (!d.ate || l.em <= d.ate));
  adBaixar('registro-de-acoes.csv', [['Data', 'Hora', 'Quem', 'Categoria', 'O que fez'], ...v.map(l => [dma(l.em), l.hora, nomeDe(l.por), l.cat, l.txt])]);
};

/* ---------- Menu, busca e mapa ---------- */
Object.assign(PAI, {trilha: 'trilhas', 'nova-trilha': 'trilhas', 'nova-pessoa': 'pessoas'});
BUSCA_FONTES.push(() => papel() !== 'admin' ? [] : [
  ...Object.values(S.trilhas).map(t => ({t: t.nome, sub: `${t.ano} · ${t.ativa ? 'ativa' : 'encerrada'}`, ir: `#/trilha/${t.id}`, tipo: 'Trilha'})),
  ...S.adCatalogo.map(c => ({t: c.nome, sub: 'Catálogo de disciplinas', ir: '#/catalogo', tipo: 'Disciplina'})),
  ...[['Criar trilha', '#/nova-trilha'], ['Cadastrar pessoa', '#/nova-pessoa'], ['Mudança de fim de ano', '#/migrar/fim-de-ano'], ['Pedidos sobre dados (LGPD)', '#/privacidade/pedidos'], ['Feriados', '#/ano-letivo'], ['Marca e cores', '#/configuracoes/marca']].map(([t, ir]) => ({t, sub: 'Administração', ir, tipo: 'Página'})),
]);

MAPA.push({grupo: 'Administração (Sônia)', quem: ['sonia', 'admin'], telas: [
  ['inicio', 'Início com pendências'], ['trilhas', 'Trilhas ativas'], ['trilhas/encerradas', 'Trilhas encerradas'],
  ['trilha/p3r', 'PETI 3 Regular: visão geral'], ['trilha/p3r/disciplinas', 'PETI 3 Regular: disciplinas'], ['trilha/p3r/alunos', 'PETI 3 Regular: alunos'], ['trilha/p3r/calendario', 'PETI 3 Regular: calendário'], ['trilha/p3r/calendario/2027-06', 'PETI 3 Regular: junho, com feriados'],
  ['trilha/p3a/disciplinas', 'PETI 3 Avançado: disciplina sem monitor'],
  ['nova-trilha', 'Criar trilha: sobre a trilha'], ['nova-trilha/disciplinas', 'Criar trilha: disciplinas'], ['nova-trilha/resumo', 'Criar trilha: conferir (com o que falta)'],
  ['pessoas', 'Pessoas: todos'], ['pessoas/alunos', 'Pessoas: alunos'], ['pessoas/equipe', 'Pessoas: equipe'], ['pessoas/incompletas', 'Pessoas: ficha incompleta'], ['pessoas/sem-acesso', 'Pessoas: sem primeiro acesso'], ['pessoas/desativados', 'Pessoas: desativados'],
  ['nova-pessoa', 'Cadastrar aluno'], ['nova-pessoa/equipe', 'Cadastrar alguém da equipe'], ['catalogo', 'Catálogo de disciplinas'],
  ['importar', 'Importar: escolher a planilha'], ['importar/conferir', 'Importar: conferir (erros e repetidos)'], ['importar/confirmar', 'Importar: confirmar'],
  ['migrar', 'Mudar de trilha: individual'], ['migrar/p2r', 'Mudar de trilha: PETI 2 Regular'], ['migrar/fim-de-ano', 'Mudança de fim de ano (P2 › P3)'],
  ['encerrar-ano', 'Encerrar o ano'], ['ano-letivo', 'Ano letivo e feriados'], ['papeis', 'Papéis e permissões'],
  ['privacidade', 'Privacidade: quem vê o quê'], ['privacidade/pedidos', 'Privacidade: pedidos (LGPD)'], ['privacidade/imagem', 'Privacidade: uso de imagem'], ['privacidade/guarda', 'Privacidade: por quanto tempo'],
  ['configuracoes', 'Configurações: programa'], ['configuracoes/marca', 'Configurações: marca com prévia'], ['configuracoes/avisos', 'Configurações: avisos por e-mail'],
  ['ver-como', 'Visualizar como: alunos'], ['ver-como/prof', 'Visualizar como: professores'],
  ['log', 'Registro de ações'], ['log/Visualizar como', 'Registro: só Visualizar como'],
]});
MAPA.push({grupo: 'Administração: trilha sem coordenação e encerrada', quem: ['sonia', 'admin'], telas: [
  ['trilha/p2a', 'PETI 2 Avançado: sem coordenação'], ['trilha/p2a/disciplinas', 'PETI 2 Avançado: disciplinas'], ['trilha/p2a/alunos', 'PETI 2 Avançado: alunos (ficha incompleta)'], ['trilha/p2a/calendario', 'PETI 2 Avançado: calendário'],
  ['trilha/ver', 'Curso de Verão: encerrada'], ['trilha/ver/disciplinas', 'Curso de Verão: disciplinas'], ['trilha/ver/alunos', 'Curso de Verão: certificados'], ['trilha/ver/calendario', 'Curso de Verão: calendário'],
]});
