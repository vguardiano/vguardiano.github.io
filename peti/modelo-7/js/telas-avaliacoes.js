/* Olimpo · protótipo 7 · área Avaliações: provas e listas, criar e montar a prova, prévia, respostas,
   correção, estatísticas, banco de questões e pedidos de mudança em questões.
   Segue o que o site já fez (specs 141, 142, 146 e 147) e porta as funções do protótipo 6.
   Todo nome de topo leva o prefixo "av" (CONVENCOES.md). */

/* ---------- Dados que só esta área usa ---------- */
EXTRAS.push(s => {
  /* Quem escreveu cada questão: o dono edita direto; os outros pedem mudança à administração. */
  const dono = {A: 'helena', G: 'paulo', C: 'helena', T: 'renato'};
  for (const [id, q] of Object.entries(s.questoes)) if (!q.por) q.por = dono[id[0]] || 'helena';
  /* Um simulado agendado para amanhã que ficou sem questões, e uma lista em PDF ainda em preparação. */
  s.avaliacoes.push(
    {id: 'com-s1', of: 'com', tipo: 'simulado', titulo: 'Simulado 1 · Combinatória', modo: 'pagina', ini: '2027-05-12T14:00', fim: '2027-05-12T17:00', itens: [], gabarito: false},
    {id: 'geo-l3', of: 'geo', tipo: 'lista', titulo: 'Lista 3 · Áreas', modo: 'pdf', ini: '2027-05-17T08:00', fim: '2027-05-24T23:59', itens: [], gabarito: false, rascunho: true},
  );
  s.respostas['com-s1'] = {}; s.respostas['geo-l3'] = {};
  /* Pedidos da professora Helena que a administração já decidiu. */
  s.pedidos.push(
    {id: 'pd3', q: 'G4', tipo: 'Edição', por: 'helena', papel: 'prof', em: '2027-04-30', antes: 'Qual é a área de um triângulo equilátero de lado 4?', depois: 'Qual é a área de um triângulo equilátero cujo lado mede 4 cm?', motivo: 'Faltava a unidade de medida.', status: 'aceito', decididoPor: 'sonia', decididoEm: '2027-05-02', resp: ''},
    {id: 'pd4', q: 'T2', tipo: 'Edição', por: 'helena', papel: 'prof', em: '2027-05-03', antes: 'Qual é o MDC de 84 e 126?', depois: 'Qual é o máximo divisor comum de 84 e 126?', motivo: 'Escrever a sigla por extenso.', status: 'recusado', decididoPor: 'sonia', decididoEm: '2027-05-04', resp: 'A sigla MDC já é usada nas aulas desde a semana 6. Mantive como está.'},
  );
});

/* ---------- Contas e peças desta área ---------- */
const avSlug = t => semAcento(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const avCurto = (t, n = 110) => { const s = String(t || ''); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const avNum = v => v == null ? '—' : String(Math.round(v * 100) / 100).replace('.', ',');
const avLetra = i => 'ABCDE'[i] || '?';
const avPreparando = a => ['rascunho', 'agendada'].includes(situacao(a));
/* Turma da prova: a da disciplina; numa disciplina encerrada, quem entregou. */
const avTurma = av => of(av.of)?.encerrada ? Object.keys(S.respostas[av.id] || {}).map(id => S.pessoas[id]).filter(Boolean).sort((a, b) => a.nome.localeCompare(b.nome)) : alunosDa(av.of);
const avPode = av => !!av && (minhasOfertasIds({todas: true}).includes(av.of) || (ehGestao() && !!of(av.of)?.encerrada));
const avPodeEditar = av => avPode(av) && papel() !== 'monitor';
const avDestino = a => avPreparando(a) ? (papel() === 'monitor' ? `#/previa/${a.id}` : `#/montar/${a.id}`) : `#/respostas/${a.id}`;
/* Nota de 0 a 10 de quem já foi corrigido (a equipe vê antes de liberar). */
const avNota = (av, r) => r && corrigida(av, r) && pontosMax(av) ? pontos(av, r) / pontosMax(av) * 10 : null;
const avPendentes = av => porCorrigir(av).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b)));
const avFaltamItens = (av, r) => av.modo === 'pdf' ? (r.nota == null ? 1 : 0) : Object.values(r.itens).filter(i => i.nota == null).length;
/* O que falta para publicar: as datas são escolhidas no Publicar ou no Agendar. */
const avFalta = av => faltaNaProva(av).filter(f => !/datas|fim precisa/i.test(f));
const avMonitorTxt = ofId => { const m = of(ofId)?.monitor; return m ? `Quem corrige: ${esc(nomeDe(m))}, monitor da disciplina, junto com o professor.` : 'Esta disciplina não tem monitor: a correção fica com o professor.'; };
const avDoisDig = n => String(n).padStart(2, '0');
function avFimSugerido(ini, tipo) {          // lista: 7 dias depois, às 23h59; simulado: 3 horas depois
  const d = ini.slice(0, 10), h = ini.slice(11, 16);
  if (tipo === 'lista') return `${somaDias(d, 7)}T23:59`;
  const m = Math.min(+h.slice(0, 2) * 60 + +h.slice(3, 5) + 180, 23 * 60 + 59);
  return `${d}T${avDoisDig(Math.floor(m / 60))}:${avDoisDig(m % 60)}`;
}
const avMinutoAntes = () => { const m = +AGORA.slice(0, 2) * 60 + +AGORA.slice(3) - 1; return `${HOJE}T${avDoisDig(Math.floor(m / 60))}:${avDoisDig(m % 60)}`; };
const avAdmins = () => Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('admin')).map(p => p.id);
const avAvisarTurma = (av, titulo, txt, link, so = null) => (so || avTurma(av).map(p => p.id)).forEach(p => notificar(p, titulo, txt, link, 'aluno'));
/* Barra com o texto que a gente quiser (acerto, distribuição). Só a largura vai no style. */
const avBarra = (pct, txt = `${pct}%`, tom = '') => `<div class="progresso${tom ? ' progresso-' + tom : ''}"><div class="progresso-trilho" role="img" aria-label="${esc(txt)}"><span style="width:${Math.max(0, Math.min(100, Math.round(pct)))}%"></span></div><span class="numero">${txt}</span></div>`;
const avTomAcerto = p => p >= 70 ? 'ok' : p < 50 ? 'ruim' : '';
const avNaoAchou = () => `<div class="estreita pilha-g">${cab('Prova não encontrada', {sub: 'Ela pode ter sido excluída, ou é de uma disciplina que não está com você.'})}<div class="acoes">${btn('Ver as provas e listas', {href: '#/avaliacoes', tipo: 'principal'})}</div></div>`;
const avCaminho = (av, ...resto) => [['#/avaliacoes', 'Provas e listas'], ...resto];
const avDesenho = modo => modo === 'questao' ? '<span class="desenho" aria-hidden="true"><i class="cheio"></i><i></i><i></i></span>' : modo === 'pagina' ? '<span class="desenho desenho-pilha" aria-hidden="true"><i class="cheio"></i><i></i><i class="cheio"></i><i></i><i class="cheio"></i></span>' : '<span class="desenho" aria-hidden="true"><b>PDF</b></span>';
const AV_TIPO_TXT = {lista: 'Para fazer em casa, com alguns dias de prazo. Peso 1 na média.', simulado: 'Com hora marcada, como uma prova. Peso 2 na média.'};
const AV_MODO_TXT = {questao: 'Uma questão por tela, com Anterior e Próxima.', pagina: 'Todas as questões na mesma página.', pdf: 'Você envia a prova em PDF e o aluno manda a foto da resolução.'};
/* Cartões de escolha do site (tipo e modo). */
const avCartaoEscolha = (nome, valor, atual, titulo, txt, {muda = '', id = '', desab = false, desenho = ''} = {}) => `<label class="cartao-escolha"><input type="radio" name="${nome}" value="${valor}" ${valor === atual ? 'checked' : ''} ${muda ? `data-muda="${muda}" data-id="${id}"` : ''} ${desab ? 'disabled' : ''} required>${desenho}<span><strong>${titulo}</strong><small>${txt}</small></span></label>`;
const avEscolhaTipo = (atual, op = {}) => `<fieldset class="campo"><legend class="campo-rotulo">Tipo</legend><div class="cartoes-escolha cartoes-2">${['lista', 'simulado'].map(t => avCartaoEscolha('tipo', t, atual, TIPO[t], AV_TIPO_TXT[t], op)).join('')}</div></fieldset>`;
const avEscolhaModo = (atual, op = {}) => `<fieldset class="campo"><legend class="campo-rotulo">Como o aluno responde</legend><div class="cartoes-escolha cartoes-3">${['questao', 'pagina', 'pdf'].map(m => avCartaoEscolha('modo', m, atual, MODO[m], AV_MODO_TXT[m], {...op, desenho: avDesenho(m)})).join('')}</div></fieldset>`;
const avPassos = atual => `<ol class="passos-fluxo">${['O que é', 'Como o aluno responde', 'Questões', 'Publicar'].map((t, i) => `<li${i + 1 < atual ? ' class="feito"' : ''}${i + 1 === atual ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol>`;
const avQuestaoTipo = q => q.tipo === 'objetiva' ? 'Objetiva: corrigida sozinha' : 'Dissertativa: alguém corrige';

/* Seletor de trilha: o admin usa o do núcleo; quem tem mais de uma trilha usa este. */
function avSeletorTrilha() {
  if (papel() === 'admin') return seletorTrilha();
  const ts = minhasTrilhas(); if (ts.length < 2) return '';
  return `<div class="campo"><label for="av-trilha">Trilha</label><select id="av-trilha" data-muda="av-trilha"><option value="">Todas as trilhas</option>${ts.map(t => `<option value="${t}" ${S.ui.avTrilha === t ? 'selected' : ''}>${esc(S.trilhas[t].nome)}</option>`).join('')}</select></div>`;
}
MUDA['av-trilha'] = v => { S.ui.avTrilha = v; refazer(); };
const avNaTrilha = ofId => papel() === 'admin' || !S.ui.avTrilha || of(ofId)?.trilha === S.ui.avTrilha;

/* ---------- Provas e listas: uma página, com abas pela situação ---------- */
const AV_ORDEM = {aberta: 0, correcao: 1, agendada: 2, rascunho: 3, liberada: 4};
const AV_ABAS = [['', 'Todas'], ['preparar', 'Em preparação'], ['abertas', 'Abertas'], ['correcao', 'Em correção'], ['encerradas', 'Encerradas']];
const AV_FILTRO = {preparar: a => avPreparando(a), abertas: a => situacao(a) === 'aberta', correcao: a => situacao(a) === 'correcao', encerradas: a => situacao(a) === 'liberada'};
const AV_VAZIO = {'': ['Nenhuma prova ou lista ainda', 'Crie a primeira: ela fica em preparação até você publicar.'], preparar: ['Nada em preparação', 'Provas que você cria ficam aqui até abrirem para os alunos.'], abertas: ['Nenhuma prova aberta agora', 'Quando uma prova abrir, ela aparece aqui com o prazo.'], correcao: ['Nada em correção', 'Quando uma prova fecha, ela vem para cá até as notas serem liberadas.'], encerradas: ['Nenhuma prova com nota liberada', 'Depois de liberar as notas, a prova aparece aqui.']};
function avMinhas() {
  return S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && avNaTrilha(a.of)).sort((a, b) => {
    const sa = situacao(a), sb = situacao(b);
    if (sa !== sb) return AV_ORDEM[sa] - AV_ORDEM[sb];
    return sa === 'liberada' ? b.fim.localeCompare(a.fim) : sa === 'aberta' || sa === 'correcao' ? a.fim.localeCompare(b.fim) : a.ini.localeCompare(b.ini);
  });
}
function avLinhaLista(a) {
  const s = situacao(a), n = Object.keys(S.respostas[a.id] || {}).length, pd = porCorrigir(a).length, tot = avTurma(a).length, o = of(a.of);
  const prazo = s === 'rascunho' ? '<span class="texto-suave">ainda sem data</span>' : s === 'agendada' ? `abre ${quandoDT(a.ini).toLowerCase()}` : s === 'aberta' ? `fecha ${quandoDT(a.fim).toLowerCase()}` : `fechou ${quandoDT(a.fim).toLowerCase()}`;
  const falta = s === 'rascunho' && avFalta(a).length ? `<br><span class="menor texto-suave">${esc(avFalta(a)[0])}</span>` : '';
  return {ir: avDestino(a), busca: `${a.titulo} ${o.nome} ${S.trilhas[o.trilha]?.nome || ''} ${TIPO[a.tipo]}`,
    c: [`<strong>${esc(a.titulo) || 'Sem título'}</strong><br><span class="menor texto-suave">${esc(o.nome)}${papel() === 'admin' || minhasTrilhas().length > 1 ? ' · ' + esc(S.trilhas[o.trilha]?.nome || '') : ''}</span>`,
      `${TIPO[a.tipo]}<br><span class="menor texto-suave">${MODO[a.modo]}</span>`, `${prazo}${falta}`, seloSit(a),
      avPreparando(a) ? '—' : `${n} de ${tot}${s === 'correcao' && pd ? `<br><span class="menor texto-suave">${pd} para corrigir</span>` : ''}`]};
}
tela('prof monitor coord admin', 'avaliacoes', 'Provas e listas', ([aba = '']) => {
  const v = avMinhas(), f = AV_FILTRO[aba], lista = f ? v.filter(f) : S.avaliacoes.filter(a => v.includes(a));   // Todas: na ordem em que foram cadastradas
  const cont = id => id ? v.filter(AV_FILTRO[id]).length : v.length;
  const criar = papel() === 'monitor' ? '' : btn('Criar prova ou lista', {href: '#/nova-prova', tipo: 'principal', icone: 'mais'});
  const sub = papel() === 'monitor' ? 'As provas das suas disciplinas. A linha leva às respostas; as que ainda não abriram, à prévia.' : 'A linha leva ao lugar certo: em preparação, para montar a prova; depois que abre, para as respostas.';
  const [vt, vx] = AV_VAZIO[aba] || AV_VAZIO[''];
  return `${cab('Provas e listas', {sub, acoes: criar})}
  <div class="filtros-linha">${buscador('Buscar por título ou disciplina')}${avSeletorTrilha()}</div>
  ${abas('#/avaliacoes', AV_ABAS.map(([id, t]) => [id, t, cont(id)]), aba)}
  ${lista.length ? tabela(['Prova ou lista', 'Tipo', 'Prazo', 'Situação', ['Entregas']], lista.map(avLinhaLista)) : vazio(vt, vx, aba === '' && criar ? btn('Criar prova ou lista', {href: '#/nova-prova'}) : '')}
  ${semResultado('Nenhuma prova com esse nome nesta aba.')}`;
});

/* ---------- Nova prova, em passos (spec 141) ---------- */
function avOfertasParaCriar() {
  const ids = minhasOfertasIds({todas: true});
  return ids.map(id => of(id)).filter(o => o && !o.encerrada && S.trilhas[o.trilha]?.ativa);
}
tela('prof coord admin', 'nova-prova', 'Nova prova ou lista', ([ofPedida = '']) => {
  const os = avOfertasParaCriar();
  if (!os.length) return `${cab('Nova prova ou lista', {caminho: avCaminho(null, [null, 'Nova'])})}${vazio('Você não tem disciplina ativa', 'Para criar uma prova, a disciplina precisa estar numa trilha ativa. Fale com a coordenação.', btn('Voltar para Provas e listas', {href: '#/avaliacoes'}))}`;
  const atual = os.some(o => o.id === ofPedida) ? ofPedida : os[0].id;
  const trilhas = unico(os.map(o => o.trilha));
  const disc = os.length === 1
    ? `<div class="campo"><input type="hidden" name="of" value="${os[0].id}"><p><span class="texto-suave">Disciplina:</span> <strong>${esc(ofNome(os[0].id))}</strong></p></div>`
    : `<div class="campo"><label for="av-nova-of">Disciplina</label><select id="av-nova-of" name="of" data-muda="av-nova-of" required>${trilhas.map(t => `<optgroup label="${esc(S.trilhas[t].nome)}">${os.filter(o => o.trilha === t).map(o => `<option value="${o.id}" ${o.id === atual ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</optgroup>`).join('')}</select><p class="campo-ajuda">Só aparecem as disciplinas ativas que estão com você.</p></div>`;
  return `${cab('Nova prova ou lista', {sub: 'Primeiro o básico. Depois você escolhe as questões e publica, ou agenda para abrir sozinha.', caminho: avCaminho(null, [null, 'Nova'])})}
  <div class="media pilha-g">${avPassos(1)}
  <form class="cartao pilha-g" data-envia="av-nova" novalidate>
    <section class="passo pilha"><h2 class="subtitulo passo-titulo"><span>1.</span> O que é</h2>
      ${campo('Título', entrada('titulo', '', 'text', 'maxlength="200" placeholder="Ex.: Lista 4 · Desigualdades" autocomplete="off" required'), {ajuda: 'É o nome que o aluno vê na agenda e no boletim.'})}
      ${disc}<p class="menor texto-suave" id="av-nova-monitor">${avMonitorTxt(atual)}</p>
      ${avEscolhaTipo('lista')}</section>
    <section class="passo pilha"><h2 class="subtitulo passo-titulo"><span>2.</span> Como o aluno responde</h2>${avEscolhaModo('questao')}
      <p class="menor texto-suave">A prova vale <strong>100 pontos</strong>. No boletim, a nota vai de 0 a 10.</p></section>
    <div class="acoes"><button class="btn">Criar e escolher as questões</button>${btn('Cancelar', {href: '#/avaliacoes'})}</div>
  </form></div>`;
});
MUDA['av-nova-of'] = v => { const p = $('#av-nova-monitor'); if (p) p.innerHTML = avMonitorTxt(v); };
ENVIA['av-nova'] = (d, f) => {
  const titulo = String(d.titulo || '').trim();
  if (!titulo) { avisar('Escreva o título da prova.', {tom: 'erro'}); $('[name=titulo]', f)?.focus(); return; }
  if (!d.of || !avOfertasParaCriar().some(o => o.id === d.of)) return avisar('Escolha uma disciplina ativa.', {tom: 'erro'});
  if (S.avaliacoes.some(a => a.of === d.of && semAcento(a.titulo) === semAcento(titulo))) { avisar('Já existe uma prova com esse título nesta disciplina. Mude o título.', {tom: 'erro'}); $('[name=titulo]', f)?.focus(); return; }
  const id = novoId('av'), ini = `${somaDias(HOJE, 3)}T08:00`;
  S.avaliacoes.push({id, of: d.of, tipo: d.tipo || 'lista', titulo, modo: d.modo || 'questao', ini, fim: avFimSugerido(ini, d.tipo || 'lista'), itens: [], gabarito: false, rascunho: true, por: euId()});
  S.respostas[id] = {};
  registrar('Avaliações', `Criou "${titulo}" (${of(d.of).nome})`);
  salvar(); ir(`#/montar/${id}`); avisar(d.modo === 'pdf' ? 'Prova criada. Agora envie o PDF.' : 'Prova criada. Agora escolha as questões.');
};

/* ---------- Montar a prova (spec 142): passos, questões e a caixa "Antes de publicar" ---------- */
function avItensHTML(av, edita) {
  if (!av.itens.length) return vazio('A prova ainda não tem questões', 'Puxe do banco ou crie uma questão nova.', edita ? `<div class="acoes" style="justify-content:center">${btn('Puxar do banco', {ac: 'av-puxar', dados: {id: av.id}})}${btn('Criar questão nova', {href: `#/nova-questao/${av.id}`})}</div>` : '');
  return `<ol class="lista-questoes-prova">${av.itens.map((it, i) => {
    const q = S.questoes[it.q], ult = av.itens.length - 1;
    const setas = edita ? `<button type="button" class="btn btn-secundario btn-pequeno btn-quadrado" data-ac="av-mover" data-id="${av.id}" data-i="${i}" data-d="-1" data-q="${it.q}" aria-label="Subir a questão ${i + 1}" title="Subir" ${i ? '' : 'disabled'}>${ico('cima', 18)}</button><button type="button" class="btn btn-secundario btn-pequeno btn-quadrado" data-ac="av-mover" data-id="${av.id}" data-i="${i}" data-d="1" data-q="${it.q}" aria-label="Descer a questão ${i + 1}" title="Descer" ${i < ult ? '' : 'disabled'}>${ico('baixo', 18)}</button>` : '';
    const pts = edita ? `<label class="questao-valor">Pontos <input type="number" min="0.5" max="100" step="0.5" inputmode="decimal" value="${it.valor}" data-muda="av-pontos" data-id="${av.id}" data-i="${i}" aria-label="Pontos da questão ${i + 1}"></label>` : `<span class="questao-valor">${avNum(+it.valor)} pontos</span>`;
    const tirar = edita ? btn('Tirar', {ac: 'av-tirar', dados: {id: av.id, i}, peq: true, icone: 'x'}) : papel() !== 'monitor' && situacao(av) !== 'rascunho' ? btn(it.anulada ? 'Desfazer anulação' : 'Anular', {ac: 'av-anular', dados: {id: av.id, i}, peq: true}) : '';
    return `<li class="questao-na-prova" data-q="${it.q}"><span class="questao-ordem">${i + 1}</span><div class="questao-na-prova-corpo"><p class="texto questao-enunciado">${esc(q?.txt || 'Questão removida')}</p><p class="questao-etiquetas">${selo(q?.tipo === 'objetiva' ? 'Objetiva' : 'Dissertativa')}${selo(esc(q?.assunto || ''))}${it.anulada ? selo('Anulada', 'erro') : ''}</p></div>
      <div class="questao-na-prova-acoes">${setas}${pts}${btn('Ver resposta', {ac: 'av-ver-questao', dados: {id: it.q}, peq: true})}${tirar}</div></li>`;
  }).join('')}</ol>`;
}
function avSomaHTML(av) {
  const t = pontosMax(av), ok = t === 100;
  return `<p id="av-soma" class="soma-das-questoes ${ok ? 'soma-ok' : 'soma-atencao'}" aria-live="polite">Soma: <strong class="numero">${avNum(t)}</strong> de 100 pontos. ${ok ? 'Certo.' : t < 100 ? `Faltam ${avNum(100 - t)}.` : `Passou ${avNum(t - 100)}.`}</p>`;
}
function avConfereHTML(av) {
  const it = [['Título', !!av.titulo.trim()], ['Disciplina', !!of(av.of)], av.modo === 'pdf' ? ['PDF da prova', !!av.pdf] : ['Pelo menos uma questão', av.itens.length > 0], ...(av.modo === 'pdf' ? [] : [[`Soma de 100 pontos (agora: ${avNum(pontosMax(av))})`, pontosMax(av) === 100]])];
  return `<ul class="confere">${it.map(([t, ok]) => `<li class="${ok ? 'confere-ok' : 'confere-falta'}"><span aria-hidden="true">${ok ? '✓' : '!'}</span> ${t}<span class="so-leitor">: ${ok ? 'pronto' : 'falta'}</span></li>`).join('')}</ul>`;
}
function avLadoHTML(av) {
  const s = situacao(av), f = avFalta(av), id = av.id, n = Object.keys(S.respostas[id] || {}).length;
  const comum = `${btn('Ver como o aluno vê', {href: `#/previa/${id}`, icone: 'olho'})}${btn('Usar como modelo', {ac: 'av-modelo', dados: {id}, icone: 'copiar'})}${btn('Excluir', {ac: 'av-excluir', dados: {id}, tipo: 'perigo', icone: 'lixo'})}`;
  if (s === 'rascunho') return `<h2 class="subtitulo">Antes de publicar</h2>${avConfereHTML(av)}<p class="menor ${f.length ? 'texto-atencao' : 'texto-suave'}">${f.length ? esc(f[0]) + '.' : 'Tudo pronto. Publique agora ou agende para abrir sozinha.'}</p>
    <div class="pilha-p">${btn('Publicar agora', {ac: 'av-publicar', dados: {id}, tipo: 'principal', desab: !!f.length})}${btn('Agendar', {ac: 'av-agendar', dados: {id}, icone: 'calendario', desab: !!f.length})}${comum}</div><p class="menor texto-suave">Tudo é salvo sozinho enquanto você edita.</p>`;
  if (s === 'agendada') return `<h2 class="subtitulo">Agendada</h2><p class="menor">Abre <strong>${quandoDT(av.ini).toLowerCase()}</strong> e fecha ${quandoDT(av.fim).toLowerCase()}. Até abrir, dá para mudar tudo.</p>${avConfereHTML(av)}${f.length ? aviso('atencao', `${esc(f[0])}. Os alunos vão abrir a prova assim.`) : ''}
    <div class="pilha-p">${btn('Abrir agora', {ac: 'av-publicar', dados: {id}, desab: !!f.length})}${btn('Voltar para preparação', {ac: 'av-voltar-rascunho', dados: {id}})}${comum}</div>`;
  return `<h2 class="subtitulo">Aberta</h2><p class="menor">Fecha <strong>${quandoDT(av.fim).toLowerCase()}</strong> (${faltaTxt(av.fim)}). ${plural(n, 'aluno entregou', 'alunos entregaram')} de ${avTurma(av).length}.</p>
    <div class="pilha-p">${btn('Ver as respostas', {href: `#/respostas/${id}`, tipo: 'principal'})}${btn('Estender prazo', {ac: 'av-estender', dados: {id}, icone: 'calendario'})}${btn('Encerrar envios', {ac: 'av-encerrar', dados: {id}})}${comum}</div>`;
}
function avEspeciaisHTML(av) {
  const turma = avTurma(av), pz = S.prazos.filter(p => p.av === av.id);
  const ids = unico([...turma.filter(p => p.especial || p.sabatista).map(p => p.id), ...pz.map(p => p.aluno)]);
  const motivo = p => p.sabatista ? 'Guarda o sábado.' : p.especial ? (ehGestao() ? esc(p.especial) : 'Tem uma condição especial. Os detalhes ficam com a coordenação.') : '';
  const linhas = ids.map(a => {
    const p = S.pessoas[a], e = pz.find(x => x.aluno === a);
    return {titulo: pessoa(a, {foto: true}), txt: `${motivo(p)}${e ? ` <strong>Horário próprio: ${quandoDT(e.ini).toLowerCase()} até ${quandoDT(e.fim).toLowerCase()}.</strong>` : ' Sem horário próprio nesta prova.'}`,
      lado: `${btn(e ? 'Alterar' : 'Definir horário', {ac: 'av-prazo', dados: {id: av.id, al: a}, peq: true})}${e ? btn('Tirar', {ac: 'av-tirar-prazo', dados: {pz: e.id}, peq: true}) : ''}`};
  });
  return `<div class="pilha"><div class="linha-entre"><h3 class="titulo-3">Horários especiais</h3>${btn('Dar horário a outro aluno', {ac: 'av-prazo-outro', dados: {id: av.id}, peq: true, icone: 'mais'})}</div>
    <p class="menor texto-suave">Sabatistas e alunos com tempo extra podem ter um horário só deles (horário de Brasília). Cada um recebe o aviso.</p>${listaItens(linhas, {vazioTxt: 'Nenhum aluno desta turma precisa de horário especial.'})}</div>`;
}
tela('prof coord admin', 'montar', 'Montar a prova', ([id]) => {
  const av = aval(id); if (!avPodeEditar(av)) return avNaoAchou();
  const s = situacao(av), edita = avPreparando(av), n = Object.keys(S.respostas[id] || {}).length, o = of(av.of);
  const sub = `${esc(ofNome(av.of))} · ${TIPO[av.tipo]} · ${MODO[av.modo]} ${seloSit(av)}`;
  if (['correcao', 'liberada'].includes(s)) return `${cab(esc(av.titulo), {sub, caminho: avCaminho(av, [null, av.titulo])})}
    <div class="pilha-g">${aviso('', `Esta prova já fechou (${quandoDT(av.fim).toLowerCase()}), então não dá mais para mudar as questões nem o prazo. Para tirar uma questão da conta, anule nas respostas.`)}
    <div class="acoes">${btn('Ver as respostas', {href: `#/respostas/${id}`, tipo: 'principal'})}${btn('Estatísticas', {href: `#/estatisticas/${id}`, icone: 'relatorio'})}${btn('Ver como o aluno vê', {href: `#/previa/${id}`, icone: 'olho'})}${btn('Usar como modelo', {ac: 'av-modelo', dados: {id}, icone: 'copiar'})}</div>
    ${av.modo === 'pdf' ? '' : secao('Questões', `<div class="cartao">${avItensHTML(av, false)}</div>`)}</div>`;
  const ofs = avOfertasParaCriar();
  const disc = !edita || n || ofs.length < 2 || av.of === 'ger'
    ? `<p><span class="texto-suave">Disciplina:</span> <strong>${esc(ofNome(av.of))}</strong></p>${n ? '<p class="campo-ajuda">Não pode ser trocada: a prova já tem respostas.</p>' : ''}`
    : campo('Disciplina', `<select name="of" data-muda="av-of" data-id="${id}">${unico(ofs.map(x => x.trilha)).map(t => `<optgroup label="${esc(S.trilhas[t].nome)}">${ofs.filter(x => x.trilha === t).map(x => `<option value="${x.id}" ${x.id === av.of ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</optgroup>`).join('')}</select>`);
  const quandoHTML = s === 'rascunho' ? `<p class="texto texto-suave">Você escolhe o dia e a hora ao publicar ou ao agendar. O fim vem sugerido: lista, 7 dias depois; simulado, 3 horas depois.</p>`
    : s === 'agendada' ? `<div class="campos">${campo('Abre', `<input type="datetime-local" value="${av.ini}" data-muda="av-quando" data-c="ini" data-id="${id}">`)}${campo('Fecha', `<input type="datetime-local" value="${av.fim}" data-muda="av-quando" data-c="fim" data-id="${id}">`)}</div>`
    : `<p class="texto">Abriu ${quandoDT(av.ini).toLowerCase()} e fecha <strong>${quandoDT(av.fim).toLowerCase()}</strong> (${faltaTxt(av.fim)}).</p><div class="acoes">${btn('Estender prazo', {ac: 'av-estender', dados: {id}, icone: 'calendario'})}${btn('Encerrar envios', {ac: 'av-encerrar', dados: {id}})}</div>`;
  const pdfHTML = `${av.pdf ? `${visorPdf({nome: av.pdf, titulo: av.titulo || 'Prova', paginas: 2, linhas: ['Questão 1. …', 'Questão 2. …'], altura: 320})}` : aviso('atencao', 'Falta enviar o arquivo da prova.')}
    ${edita ? `<span class="arquivo-campo"><input type="file" name="pdf" accept=".pdf" data-muda="av-pdf" data-id="${id}" aria-label="${av.pdf ? 'Trocar o PDF da prova' : 'Escolher o PDF da prova'}"><span class="btn btn-secundario btn-pequeno">${ico('clipe', 16)}${av.pdf ? 'Trocar o PDF' : 'Escolher o PDF'}</span><span class="nome-arquivo">${av.pdf ? esc(av.pdf) : 'Nenhum arquivo escolhido'}</span></span>` : ''}
    <p class="menor texto-suave">Na correção, cada aluno recebe uma nota de 0 a 100 pela resolução que mandar.</p>`;
  const questoesHTML = `${edita ? `<div class="acoes">${btn('Puxar do banco', {ac: 'av-puxar', dados: {id}, icone: 'banco'})}${btn('Criar questão nova', {href: `#/nova-questao/${id}`, icone: 'mais'})}${av.itens.length > 1 ? btn('Dividir 100 pontos por igual', {ac: 'av-dividir', dados: {id}}) : ''}</div>` : aviso('', 'A prova já abriu: não dá mais para trocar as questões. Para tirar uma questão da conta, anule.')}
    <div id="av-itens">${avItensHTML(av, edita)}</div>${av.itens.length ? avSomaHTML(av) : ''}`;
  const passoAtual = s === 'rascunho' ? (avFalta(av).length ? 3 : 4) : 5;
  return `${cab(`<span id="av-titulo-h">${esc(av.titulo) || 'Sem título'}</span>`, {sub, caminho: avCaminho(av, [null, av.titulo || 'Sem título'])})}
  <div class="montar"><div class="pilha-g">${s === 'aberta' ? '' : avPassos(passoAtual)}
    <section class="cartao pilha"><div class="passo pilha"><h2 class="subtitulo passo-titulo"><span>1.</span> O que é</h2>
      ${campo('Título', `<input type="text" value="${esc(av.titulo)}" maxlength="200" data-muda="av-titulo" data-id="${id}" placeholder="Ex.: Lista 4 · Desigualdades" autocomplete="off">`)}
      ${disc}<p class="menor texto-suave">${avMonitorTxt(av.of)}</p>${avEscolhaTipo(av.tipo, {muda: 'av-tipo', id, desab: !edita})}</div>
    <div class="passo pilha"><h2 class="subtitulo passo-titulo"><span>2.</span> Como o aluno responde</h2>${avEscolhaModo(av.modo, {muda: 'av-modo', id, desab: !edita})}</div>
    <div class="passo pilha"><h2 class="subtitulo passo-titulo"><span>3.</span> ${s === 'aberta' ? 'Prazo' : 'Quando'}</h2>${quandoHTML}${avEspeciaisHTML(av)}</div></section>
    <section class="cartao pilha" aria-labelledby="av-passo-4"><h2 class="subtitulo passo-titulo" id="av-passo-4"><span>4.</span> ${av.modo === 'pdf' ? 'Arquivo da prova' : `Questões <span class="contagem">${av.itens.length}</span>`}</h2>${av.modo === 'pdf' ? pdfHTML : questoesHTML}</section>
  </div><aside class="montar-lado"><section class="cartao pilha" id="av-lado" aria-label="Publicar">${avLadoHTML(av)}</section></aside></div>`;
}, {depois: () => { const q = sessionStorage.getItem('av-foco'); if (q) { sessionStorage.removeItem('av-foco'); $(q)?.focus(); } }});
/* Atualiza só a caixa do lado e a soma, sem redesenhar a tela (o foco fica onde está). */
function avAtualizaLado(av) {
  salvar();
  const l = $('#av-lado'); if (l) l.innerHTML = avLadoHTML(av);
  const s = $('#av-soma'); if (s) s.outerHTML = avSomaHTML(av);
}
const avFocarDepois = sel => { try { sessionStorage.setItem('av-foco', sel); } catch (e) { console.warn('Não deu para guardar o foco.', e); } };
MUDA['av-titulo'] = (v, d) => {
  const av = aval(d.id), t = v.trim();
  if (!t) { avisar('O título não pode ficar vazio.', {tom: 'erro'}); }
  av.titulo = t; const h = $('#av-titulo-h'); if (h) h.textContent = t || 'Sem título';
  avAtualizaLado(av); if (t) avisar('Título salvo.', {tempo: 2500});
};
MUDA['av-of'] = (v, d) => { const av = aval(d.id); av.of = v; refazer(); avisar(`Disciplina trocada para ${of(v).nome}.`); };
MUDA['av-tipo'] = (v, d) => { aval(d.id).tipo = v; avFocarDepois(`[data-muda="av-tipo"][value="${v}"]`); refazer(); avisar(`Agora é ${TIPO[v].toLowerCase()} (peso ${PESO[v]}).`, {tempo: 2500}); };
MUDA['av-modo'] = (v, d) => {
  const av = aval(d.id); av.modo = v; avFocarDepois(`[data-muda="av-modo"][value="${v}"]`); refazer();
  avisar(v === 'pdf' && av.itens.length ? 'Agora a prova é o PDF. As questões ficam guardadas, caso você volte.' : `Agora: ${MODO[v].toLowerCase()}.`, {tempo: 3500});
};
MUDA['av-quando'] = (v, d, el) => {
  const av = aval(d.id), novo = {ini: av.ini, fim: av.fim, [d.c]: v};
  if (!v) { el.value = av[d.c]; return avisar('Preencha o dia e a hora.', {tom: 'erro'}); }
  if (novo.ini <= agoraDT()) { el.value = av[d.c]; return avisar('Para abrir agora, use "Abrir agora". Agendada, a prova precisa abrir no futuro.', {tom: 'erro'}); }
  if (novo.fim <= novo.ini) { el.value = av[d.c]; return avisar('O fim precisa ser depois do início.', {tom: 'erro'}); }
  av[d.c] = v; refazer(); avisar('Datas salvas.', {tempo: 2500});
};
MUDA['av-pdf'] = (v, d, el) => { if (!el.files?.length) return; const av = aval(d.id); av.pdf = el.files[0].name; refazer(); avisar('PDF da prova enviado.'); };
MUDA['av-pontos'] = (v, d, el) => {
  const av = aval(d.id), n = +String(v).replace(',', '.');
  if (!(n >= 0.5 && n <= 100)) { el.value = av.itens[+d.i].valor; return avisar('Os pontos de uma questão vão de 0,5 a 100.', {tom: 'erro'}); }
  av.itens[+d.i].valor = n; avAtualizaLado(av);
};
ACOES['av-mover'] = d => {
  const av = aval(d.id), i = +d.i, j = i + +d.d; if (j < 0 || j >= av.itens.length) return;
  [av.itens[i], av.itens[j]] = [av.itens[j], av.itens[i]];
  avFocarDepois(`[data-ac="av-mover"][data-q="${d.q}"][data-d="${d.d}"]:not([disabled]), [data-ac="av-mover"][data-q="${d.q}"]:not([disabled])`);
  refazer(); avisar(`Questão movida para a posição ${j + 1}.`, {tempo: 2000});
};
ACOES['av-tirar'] = async d => {
  const av = aval(d.id), i = +d.i, it = av.itens[i];
  if (!await confirmar('Tirar esta questão da prova?', 'Ela continua no banco de questões, e você pode puxar de novo.', 'Tirar da prova', {perigo: true})) return;
  av.itens.splice(i, 1); refazer(); avisar('Questão retirada da prova.', {desfazer: () => { av.itens.splice(i, 0, it); refazer(); }});
};
ACOES['av-dividir'] = d => {
  const av = aval(d.id), n = av.itens.length, b = Math.floor(100 / n), antes = av.itens.map(i => i.valor);
  av.itens.forEach((it, i) => { it.valor = b + (i < 100 - b * n ? 1 : 0); });
  refazer(); avisar('100 pontos divididos entre as questões.', {desfazer: () => { av.itens.forEach((it, i) => { it.valor = antes[i]; }); refazer(); }});
};
ACOES['av-puxar'] = async d => {
  const av = aval(d.id), area = av.of === 'ger' ? '' : of(av.of).nome;
  const todas = Object.entries(S.questoes).filter(([id, q]) => !q.excluida && !av.itens.some(i => i.q === id));
  const daArea = todas.filter(([, q]) => !area || q.area === area), v = daArea.length ? daArea : todas;
  const r = await janela({titulo: 'Puxar do banco de questões', maisLargo: true, ok: 'Pôr na prova',
    corpo: `${area && !daArea.length ? aviso('', `Ainda não há questões de ${esc(area)} no banco. Mostrando todas.`) : ''}${buscador(`Buscar ${area && daArea.length ? 'em ' + esc(area) : 'no banco'}`, {nome: 'puxar'})}
      <div class="lista-marcar lista-rolavel">${v.map(([id, q]) => `<div data-busca="${esc(`${q.txt} ${q.assunto} ${q.area} ${q.tipo}`)}">${marcar('q', `${esc(avCurto(q.txt, 140))} <span class="menor texto-suave">· ${esc(q.assunto)} · ${q.tipo === 'objetiva' ? 'objetiva' : 'dissertativa'}</span>`, false, `value="${id}"`)}</div>`).join('') || '<p class="menor texto-suave">Todas as questões do banco já estão nesta prova.</p>'}</div>${semResultado('Nenhuma questão com esse texto.')}`,
    valida: x => x.q ? '' : 'Marque pelo menos uma questão.'});
  if (!r) return;
  const ids = [].concat(r.q); ids.forEach(q => av.itens.push({q, valor: 10}));
  refazer(); avisar(`${plural(ids.length, 'questão posta', 'questões postas')} na prova, com 10 pontos cada. Confira a soma.`);
};
ACOES['av-ver-questao'] = d => {
  const q = S.questoes[d.id]; if (!q) return avisar('Questão não encontrada.', {tom: 'erro'});
  janela({titulo: `Questão de ${esc(q.area)}`, largo: true, ok: 'Fechar', cancelar: '', corpo: `<p class="menor texto-suave">${esc(q.assunto)} · ${avQuestaoTipo(q)}</p>${avEnunciadoHTML(q, true)}${existeRota(`#/questao/${d.id}`) ? `<p class="menor">${link('Abrir a questão no banco', `#/questao/${d.id}`)}</p>` : ''}`});
};
/* Enunciado, alternativas (com a certa marcada) e resolução: o banco, a montagem e a correção usam. */
function avEnunciadoHTML(q, comResposta = true) {
  const alts = q.alts ? `<ul class="alternativas">${q.alts.map((a, i) => `<li class="alternativa${comResposta && i === q.certa ? ' certa' : ''}"><span class="letra">${avLetra(i)})</span><span>${esc(a)}</span>${comResposta && i === q.certa ? ` ${selo('certa', 'ok')}` : ''}</li>`).join('')}</ul>` : '';
  return `<p class="texto questao-enunciado">${esc(q.txt)}</p>${alts}${comResposta ? `<div class="resolucao"><p class="rotulo">Resolução</p><p>${esc(q.exp)}</p></div>` : ''}`;
}

/* Horários especiais (S.prazos): um horário só do aluno, com aviso para ele. */
async function avPedirHorario(av, al) {
  const e = S.prazos.find(p => p.av === av.id && p.aluno === al), base = e || av, p = S.pessoas[al];
  const r = await janela({titulo: `Horário especial de ${esc(primeiroNome(al))}`, ok: 'Salvar horário',
    corpo: `<p class="menor texto-suave">${esc(av.titulo)}. A turma: ${quandoDT(av.ini).toLowerCase()} até ${quandoDT(av.fim).toLowerCase()}.</p><div class="campos">${campo('Abre', entrada('ini', base.ini, 'datetime-local'))}${campo('Fecha', entrada('fim', base.fim, 'datetime-local'))}</div>${campo('Motivo', entrada('motivo', e?.motivo || (p.sabatista ? 'Sabatista' : p.especial ? 'Tempo extra' : '')), {ajuda: 'Fica com a equipe. O aluno só vê o horário.'})}`,
    valida: x => !x.ini || !x.fim ? 'Preencha o início e o fim.' : x.fim <= x.ini ? 'O fim precisa ser depois do início.' : x.fim <= agoraDT() ? 'O fim precisa ser no futuro.' : ''});
  if (!r) return;
  if (e) Object.assign(e, {ini: r.ini, fim: r.fim, motivo: r.motivo.trim(), por: euId()});
  else S.prazos.push({id: novoId('pz'), aluno: al, av: av.id, motivo: r.motivo.trim(), ini: r.ini, fim: r.fim, por: euId()});
  notificar(al, 'Você tem um horário especial', `${av.titulo}: ${quandoDT(r.ini).toLowerCase()} até ${quandoDT(r.fim).toLowerCase()}`, '#/avaliacoes', 'aluno');
  registrar('Avaliações', `Deu horário especial a ${nomeDe(al)} em "${av.titulo}"`);
  refazer(); avisar(`Horário de ${primeiroNome(al)} salvo. ${primeiroNome(al)} recebeu o aviso.`);
}
ACOES['av-prazo'] = d => avPedirHorario(aval(d.id), d.al);
ACOES['av-tirar-prazo'] = async d => {
  const i = S.prazos.findIndex(p => p.id === d.pz), e = S.prazos[i]; if (!e) return;
  if (!await confirmar(`Tirar o horário de ${esc(primeiroNome(e.aluno))}?`, `${esc(primeiroNome(e.aluno))} volta a ter o mesmo prazo da turma.`, 'Tirar o horário', {perigo: true})) return;
  S.prazos.splice(i, 1); refazer(); avisar('Horário especial retirado.', {desfazer: () => { S.prazos.splice(i, 0, e); refazer(); }});
};
ACOES['av-prazo-outro'] = async d => {
  const av = aval(d.id), turma = avTurma(av);
  const r = await janela({titulo: 'Dar horário especial a um aluno', ok: 'Continuar', corpo: campo('Aluno', escolha('al', turma.map(p => [p.id, p.nome]), turma[0]?.id)), valida: x => x.al ? '' : 'Escolha o aluno.'});
  if (r) avPedirHorario(av, r.al);
};

/* Publicar, agendar, voltar, prazo e exclusão */
function avPodePublicar(av) { const f = avFalta(av); if (f.length) { avisar(`${f[0]}.`, {tom: 'erro'}); return false; } return true; }
const avQtosAlunos = av => plural(avTurma(av).length, 'aluno', 'alunos');
function avLigarFimSugerido(f, tipo) {
  const ini = $('[name=ini]', f), fim = $('[name=fim]', f); let sug = fim.value;
  ini?.addEventListener('change', () => { if (!ini.value) return; if (!fim.value || fim.value === sug) { sug = avFimSugerido(ini.value, tipo); fim.value = sug; } });
}
ACOES['av-publicar'] = async d => {
  const av = aval(d.id); if (!avPodePublicar(av)) return;
  const agora = agoraDT(), sug = av.fim > agora && av.rascunho === false ? av.fim : avFimSugerido(agora, av.tipo);
  const r = await janela({titulo: `Publicar "${esc(av.titulo)}" agora?`, ok: 'Publicar',
    corpo: `<p>Abre agora (${quando(HOJE, AGORA).toLowerCase()}) para ${avQtosAlunos(av)} de ${esc(of(av.of).nome)}, e cada um recebe o aviso.</p>${campo('Fecha', entrada('fim', sug, 'datetime-local'), {ajuda: av.tipo === 'lista' ? 'Sugerido: 7 dias depois, às 23h59.' : 'Sugerido: 3 horas depois.'})}`,
    valida: x => !x.fim ? 'Escolha quando a prova fecha.' : x.fim <= agora ? 'O fim precisa ser depois de agora.' : ''});
  if (!r) return;
  Object.assign(av, {rascunho: false, ini: agora, fim: r.fim});
  avAvisarTurma(av, `${TIPO[av.tipo]} aberta: ${av.titulo}`, `${of(av.of).nome} · fecha ${quandoDT(av.fim).toLowerCase()}`, '#/avaliacoes');
  registrar('Avaliações', `Publicou "${av.titulo}" (${of(av.of).nome})`);
  refazer(); avisar('Publicada. A turma já pode responder e recebeu o aviso.');
};
ACOES['av-agendar'] = async d => {
  const av = aval(d.id); if (!avPodePublicar(av)) return;
  const ini0 = av.ini > agoraDT() ? av.ini : `${somaDias(HOJE, 1)}T08:00`;
  const r = await janela({titulo: `Agendar "${esc(av.titulo)}"`, ok: 'Agendar',
    corpo: `<p>A prova abre sozinha no dia e na hora escolhidos. A turma recebe o aviso agora, com a data.</p><div class="campos">${campo('Abre', entrada('ini', ini0, 'datetime-local'))}${campo('Fecha', entrada('fim', av.fim > ini0 ? av.fim : avFimSugerido(ini0, av.tipo), 'datetime-local'), {ajuda: av.tipo === 'lista' ? 'Muda sozinho com o início: 7 dias depois, às 23h59.' : 'Muda sozinho com o início: 3 horas depois.'})}</div>`,
    aoAbrir: f => avLigarFimSugerido(f, av.tipo),
    valida: x => !x.ini || !x.fim ? 'Preencha o início e o fim.' : x.ini <= agoraDT() ? 'Para abrir agora, use "Publicar agora".' : x.fim <= x.ini ? 'O fim precisa ser depois do início.' : ''});
  if (!r) return;
  Object.assign(av, {rascunho: false, ini: r.ini, fim: r.fim});
  avAvisarTurma(av, `${TIPO[av.tipo]} marcada: ${av.titulo}`, `${of(av.of).nome} · abre ${quandoDT(av.ini).toLowerCase()}`, '#/avaliacoes');
  registrar('Avaliações', `Agendou "${av.titulo}" para ${dm(r.ini)}`);
  refazer(); avisar(`Agendada para ${quandoDT(r.ini).toLowerCase()}. A turma recebeu o aviso.`);
};
ACOES['av-voltar-rascunho'] = async d => {
  const av = aval(d.id);
  if (!await confirmar('Voltar para preparação?', 'Os alunos deixam de ver a data desta prova até você publicar ou agendar de novo.', 'Voltar para preparação')) return;
  av.rascunho = true; registrar('Avaliações', `Tirou "${av.titulo}" da agenda`); refazer(); avisar('A prova voltou para preparação.');
};
ACOES['av-estender'] = async d => {
  const av = aval(d.id), falta = avTurma(av).filter(p => !resp(av, p.id));
  const r = await janela({titulo: 'Estender o prazo', ok: 'Estender',
    corpo: `<p>Hoje fecha ${quandoDT(av.fim).toLowerCase()}. ${falta.length ? `${plural(falta.length, 'aluno ainda não entregou e recebe', 'alunos ainda não entregaram e recebem')} o aviso do prazo novo.` : 'Todos já entregaram.'}</p>${campo('Novo fim', entrada('fim', avFimSugerido(av.fim, 'lista').slice(0, 10) + 'T23:59', 'datetime-local'))}`,
    valida: x => !x.fim ? 'Escolha o novo fim.' : x.fim <= av.fim ? 'O novo fim precisa ser depois do atual.' : ''});
  if (!r) return;
  av.fim = r.fim; av.estendida = true;
  avAvisarTurma(av, 'Prazo estendido', `${av.titulo}: agora fecha ${quandoDT(r.fim).toLowerCase()}`, '#/avaliacoes', falta.map(p => p.id));
  registrar('Avaliações', `Estendeu o prazo de "${av.titulo}" até ${dm(r.fim)}`);
  refazer(); avisar(`Prazo estendido até ${quandoDT(r.fim).toLowerCase()}.`);
};
ACOES['av-encerrar'] = async d => {
  const av = aval(d.id), falta = avTurma(av).filter(p => !resp(av, p.id)).length;
  if (!await confirmar('Encerrar os envios agora?', `${falta ? `${plural(falta, 'aluno ainda não entregou e não vai', 'alunos ainda não entregaram e não vão')} conseguir mandar. ` : ''}A prova vai para a correção.`, 'Encerrar envios', {perigo: true})) return;
  av.fim = avMinutoAntes(); registrar('Avaliações', `Encerrou os envios de "${av.titulo}"`);
  salvar(); ir(`#/respostas/${av.id}`); avisar('Envios encerrados. A prova está na fila de correção.');
};
ACOES['av-excluir'] = async d => {
  const i = S.avaliacoes.findIndex(a => a.id === d.id), av = S.avaliacoes[i]; if (!av) return;
  const n = Object.keys(S.respostas[av.id] || {}).length;
  if (!await confirmarExclusao(`Excluir "${esc(av.titulo || 'Sem título')}"?`, `${n ? `${plural(n, 'resposta de aluno some', 'respostas de alunos somem')} junto, e as notas saem do boletim.` : 'Ela sai da agenda dos alunos.'} As questões continuam no banco.`)) return;
  S.avaliacoes.splice(i, 1); delete S.respostas[av.id]; S.prazos = S.prazos.filter(p => p.av !== av.id);
  registrar('Avaliações', `Excluiu "${av.titulo || 'Sem título'}" (${of(av.of)?.nome || ''})`);
  salvar(); ir('#/avaliacoes'); avisar('Prova excluída.');
};
ACOES['av-modelo'] = d => {
  const av = aval(d.id), id = novoId('av'), ini = `${somaDias(HOJE, 3)}T08:00`;
  S.avaliacoes.push({id, of: av.of, tipo: av.tipo, titulo: `Cópia de ${av.titulo}`, modo: av.modo, pdf: av.pdf, ini, fim: avFimSugerido(ini, av.tipo), itens: av.itens.map(i => ({q: i.q, valor: i.valor})), gabarito: false, rascunho: true, por: euId()});
  S.respostas[id] = {};
  salvar(); ir(`#/montar/${id}`); avisar('Cópia criada em preparação. Mude o título e publique quando quiser.');
};
ACOES['av-abrir-arquivo'] = d => janela({titulo: esc(d.nome || 'Arquivo'), largo: true, ok: 'Fechar', cancelar: '', corpo: `<div class="cartao pilha"><p class="texto">No site, o arquivo abre aqui, ao lado da correção.</p><p class="menor texto-suave">${esc(d.nome || '')}</p></div>`});

/* ---------- Prévia: a prova como o aluno vê ---------- */
function avQuestaoAluno(av, it, n) {
  const q = S.questoes[it.q]; if (!q) return '';
  const corpo = q.tipo === 'objetiva'
    ? `<ul class="alternativas">${q.alts.map((a, i) => `<li><label class="alternativa"><input type="radio" name="prev-${it.q}" value="${i}"><span class="letra">${avLetra(i)})</span><span>${esc(a)}</span></label></li>`).join('')}</ul>`
    : `<div class="campo"><label for="prev-${it.q}">Sua resposta</label><textarea id="prev-${it.q}" rows="5" placeholder="Escreva o raciocínio, passo a passo."></textarea><p class="campo-ajuda">Ou mande a foto da folha:</p>${arquivo(`prev-foto-${it.q}`, 'Escolher a foto')}</div>`;
  return `<section class="cartao pilha questao"><header class="questao-cabeca"><h2 class="titulo-3">Questão ${n} de ${av.itens.length}</h2><span class="menor texto-suave numero">${avNum(+it.valor)} pontos</span></header><p class="texto questao-enunciado">${esc(q.txt)}</p>${corpo}</section>`;
}
tela('prof monitor coord admin', 'previa', 'Como o aluno vê', ([id, nq = '1']) => {
  const av = aval(id); if (!avPode(av)) return avNaoAchou();
  const volta = papel() === 'monitor' ? (avPreparando(av) ? ['#/avaliacoes', 'Voltar para Provas e listas'] : [`#/respostas/${id}`, 'Voltar para as respostas']) : [`#/montar/${id}`, 'Voltar a montar a prova'];
  const tempo = av.tipo === 'simulado' ? `termina às ${hr(av.fim.slice(11))}` : `entregue até ${quandoDT(av.fim).toLowerCase()}`;
  const topo = `${aviso('', `<strong>Esta é a visão do aluno.</strong> Nada do que você marcar aqui fica guardado. ${link(volta[1], volta[0])}`)}${cab(esc(av.titulo) || 'Sem título', {rotulo: 'Prévia', sub: `${esc(of(av.of).nome)} · ${TIPO[av.tipo]} · ${tempo}`, caminho: avCaminho(av, [volta[0], av.titulo || 'Sem título'], [null, 'Prévia'])})}`;
  const fim = btn('Terminar e entregar', {ac: 'av-fim-previa', dados: {id}, tipo: 'principal'});
  if (av.modo === 'pdf') return `${topo}<div class="grade-2"><section class="cartao pilha"><h2 class="subtitulo">1. Baixe a prova</h2>${av.pdf ? btn(esc(av.pdf), {ac: 'av-abrir-arquivo', dados: {nome: av.pdf}, icone: 'download'}) : aviso('atencao', 'O PDF da prova ainda não foi enviado. O aluno veria este aviso no lugar do arquivo.')}</section>
    <section class="cartao pilha"><h2 class="subtitulo">2. Mande a sua resolução</h2><p class="texto">Resolva no papel, tire fotos legíveis e junte num arquivo só. Dá para trocar o arquivo até o fim do prazo.</p>${arquivo('prev-resolucao', 'Escolher PDF ou foto')}<div>${fim}</div></section></div>`;
  if (!av.itens.length) return `${topo}${vazio('A prova ainda não tem questões', 'O aluno veria a prova vazia. Volte e escolha as questões.', papel() === 'monitor' ? '' : btn('Escolher as questões', {href: `#/montar/${id}`}))}`;
  if (av.modo === 'pagina') return `${topo}<div class="pilha-g">${av.itens.map((it, i) => avQuestaoAluno(av, it, i + 1)).join('')}<div class="acoes">${fim}</div></div>`;
  const tot = av.itens.length, i = Math.min(Math.max(1, +nq || 1), tot);
  return `${topo}<div class="pilha-g"><nav class="chips" aria-label="Ir para a questão">${av.itens.map((it, k) => `<a class="chip" href="#/previa/${id}/${k + 1}" ${k + 1 === i ? 'aria-current="step"' : ''}>Questão ${k + 1}</a>`).join('')}</nav>
    ${avQuestaoAluno(av, av.itens[i - 1], i)}
    <div class="linha-entre">${i > 1 ? btn('Anterior', {href: `#/previa/${id}/${i - 1}`, icone: 'volta'}) : '<span></span>'}${i < tot ? btn('Próxima', {href: `#/previa/${id}/${i + 1}`, icone: 'seta'}) : fim}</div></div>`;
});
ACOES['av-fim-previa'] = d => { const av = aval(d.id); ir(papel() === 'monitor' ? (avPreparando(av) ? '#/avaliacoes' : `#/respostas/${d.id}`) : `#/montar/${d.id}`); avisar('Fim da prévia. Nada foi enviado.'); };

/* ---------- Respostas da prova: números, o que fazer e uma linha por aluno ---------- */
function avSituacaoAluno(av, al) {
  const s = situacao(av), r = resp(av, al);
  if (!r) return s === 'aberta' ? {selo: selo('Ainda não entregou'), faz: '', grupo: 'faltou'} : {selo: selo('Não entregou', 'erro'), faz: 'Ver opções', grupo: 'faltou'};
  if (s === 'aberta') return {selo: selo('Entregue', 'ok'), faz: 'Ver o que mandou', grupo: 'entregue'};
  const f = avFaltamItens(av, r);
  return f ? {selo: selo(av.modo === 'pdf' ? 'Sem nota' : `Falta corrigir ${f}`, 'atencao'), faz: 'Corrigir', grupo: 'corrigir'} : {selo: selo('Corrigida', 'ok'), faz: 'Ver correção', grupo: 'corrigida'};
}
function avBotaoNotas(av) {
  const s = situacao(av), pd = avPendentes(av);
  if (s === 'liberada') return btn('Ocultar notas', {ac: 'av-ocultar', dados: {id: av.id}});
  if (s !== 'correcao' || !Object.keys(S.respostas[av.id] || {}).length) return '';
  return pd.length ? btn(`Corrigir ${pd.length}`, {href: `#/corrigir/${av.id}/${pd[0]}`, tipo: 'principal', icone: 'caneta'}) : btn('Liberar notas', {ac: 'av-liberar', dados: {id: av.id}, tipo: 'principal'});
}
tela('prof monitor coord admin', 'respostas', 'Respostas', ([id, filtro = '']) => {
  const av = aval(id); if (!avPode(av)) return avNaoAchou();
  const s = situacao(av), rs = S.respostas[id] || {}, turma = avTurma(av), pd = avPendentes(av), m = mediaTurma(av) ?? (() => { const v = Object.values(rs).map(r => avNota(av, r)).filter(x => x != null); return v.length ? soma(v, x => x) / v.length : null; })();
  const sub = `${esc(ofNome(av.of))} · ${TIPO[av.tipo]} · ${MODO[av.modo]} ${seloSit(av)}`;
  const acoes = `${avBotaoNotas(av)}${Object.keys(rs).length && av.modo !== 'pdf' ? btn('Estatísticas', {href: `#/estatisticas/${id}`, icone: 'relatorio'}) : ''}${papel() !== 'monitor' && s === 'aberta' ? btn('Prazo e horários', {href: `#/montar/${id}`, icone: 'calendario'}) : ''}${btn('Ver a prova', {href: `#/previa/${id}`, icone: 'olho'})}`;
  const caminho = avCaminho(av, [null, av.titulo]);
  if (avPreparando(av)) return `${cab(esc(av.titulo) || 'Sem título', {sub, caminho})}${vazio(s === 'agendada' ? `A prova abre ${quandoDT(av.ini).toLowerCase()}` : 'A prova ainda está em preparação', 'As respostas aparecem aqui quando os alunos começarem a entregar.', papel() === 'monitor' ? btn('Ver a prova', {href: `#/previa/${id}`}) : btn('Montar a prova', {href: `#/montar/${id}`}))}`;
  const faixa = s === 'aberta' ? aviso('', `<strong>Aberta.</strong> Fecha ${quandoDT(av.fim).toLowerCase()} (${faltaTxt(av.fim)}). A correção começa depois que fechar.`)
    : s === 'correcao' ? (pd.length ? aviso('atencao', `${plural(pd.length, 'aluno ainda precisa', 'alunos ainda precisam')} de correção. As notas podem ser liberadas quando todos estiverem corrigidos.`) : Object.keys(rs).length ? aviso('ok', '<strong>Tudo corrigido.</strong> Os alunos só veem a nota depois que você liberar.') : aviso('', 'Ninguém entregou esta prova.'))
    : aviso('ok', '<strong>Notas liberadas.</strong> Os alunos já veem a nota, a correção e as resoluções.');
  const linhas = turma.map(p => ({p, ...avSituacaoAluno(av, p.id)}));
  const grupos = {corrigir: linhas.filter(l => l.grupo === 'corrigir'), corrigida: linhas.filter(l => l.grupo === 'corrigida' || l.grupo === 'entregue'), faltou: linhas.filter(l => l.grupo === 'faltou')};
  const v = grupos[filtro] || linhas;
  const nEnt = Object.keys(rs).length;
  const tab = tabela(['Aluno', 'Situação', 'Entregou', ['Nota'], 'Abrir'], v.map(l => {
    const r = rs[l.p.id], n = avNota(av, r), ir_ = l.faz ? `#/corrigir/${id}/${l.p.id}` : '';
    return {ir: ir_, alvo: 4, busca: l.p.nome, c: [pessoa(l.p.id, {foto: true}), l.selo, r ? quando(r.em, r.hora) : '—', n == null || s === 'aberta' ? '—' : `<strong>${nota10(n)}</strong>`, l.faz || '<span class="texto-suave">—</span>']};
  }), {vazioTxt: filtro === 'corrigir' ? 'Ninguém esperando correção.' : filtro === 'faltou' ? 'Todos entregaram.' : 'Ninguém nesta turma.'});
  const questoes = av.itens.length && ['correcao', 'liberada'].includes(s) && nEnt ? secao('Questões', tabela(['Nº', 'Questão', ['Acerto médio'], ''], av.itens.map((it, i) => {
    const vs = Object.values(rs).map(r => r.itens[it.q]?.nota).filter(x => x != null), pct = vs.length ? Math.round(soma(vs, x => x) / vs.length / it.valor * 100) : 0;
    return {ir: `#/questao/${it.q}`, alvo: 1, c: [i + 1, `${esc(avCurto(S.questoes[it.q]?.txt, 90))} ${it.anulada ? selo('Anulada', 'erro') : ''}`, `${pct}%`, papel() === 'monitor' ? '' : btn(it.anulada ? 'Desfazer anulação' : 'Anular', {ac: 'av-anular', dados: {id, i}, peq: true})]};
  })), {acao: link('Ver as estatísticas', `#/estatisticas/${id}`)}) : '';
  return `${cab(esc(av.titulo), {sub, acoes, caminho})}<div class="pilha-g">${faixa}
    ${numeros([{valor: `${nEnt} de ${turma.length}`, rotulo: 'Entregaram'}, {valor: s === 'aberta' ? '—' : pd.length, rotulo: 'Para corrigir', href: s === 'aberta' ? '' : `#/respostas/${id}/corrigir`}, {valor: turma.length - nEnt, rotulo: s === 'aberta' ? 'Ainda não entregaram' : 'Não entregaram', href: `#/respostas/${id}/faltou`}, {valor: s === 'aberta' ? '—' : nota10(m), rotulo: 'Média da turma (0 a 10)'}])}
    <div class="pilha">${abas(`#/respostas/${id}`, [['', 'Todos', turma.length], ['corrigir', 'Para corrigir', grupos.corrigir.length], ['corrigida', s === 'aberta' ? 'Entregaram' : 'Corrigidas', grupos.corrigida.length], ['faltou', 'Não entregaram', grupos.faltou.length]], filtro)}
    ${buscador('Buscar aluno')}${tab}${semResultado('Nenhum aluno com esse nome.')}</div>${questoes}</div>`;
});
ACOES['av-liberar'] = async d => {
  const av = aval(d.id), quem = Object.keys(S.respostas[av.id] || {});
  if (avPendentes(av).length) return avisar('Ainda há respostas para corrigir.', {tom: 'erro'});
  if (!await confirmar('Liberar as notas?', `${plural(quem.length, 'aluno recebe', 'alunos recebem')} o aviso e passa${quem.length === 1 ? '' : 'm'} a ver a nota, a correção e as resoluções.`, 'Liberar notas')) return;
  av.gabarito = true;
  quem.forEach(p => notificar(p, 'Nota liberada', av.titulo, `#/resultado/${av.id}`, 'aluno'));
  S.avisos.unshift({id: novoId('a'), of: av.of, auto: true, titulo: `Notas liberadas: ${av.titulo}`, txt: 'Abra a prova para ver a sua correção.', por: euId(), data: HOJE, hora: AGORA, link: av.id});
  registrar('Avaliações', `Liberou as notas de "${av.titulo}"`);
  refazer(); avisar(`Notas liberadas. ${plural(quem.length, 'aluno foi avisado', 'alunos foram avisados')}.`);
};
ACOES['av-ocultar'] = async d => {
  const av = aval(d.id);
  if (!await confirmar('Ocultar as notas?', 'Os alunos deixam de ver a nota e a correção até você liberar de novo.', 'Ocultar notas', {perigo: true})) return;
  av.gabarito = false; registrar('Avaliações', `Ocultou as notas de "${av.titulo}"`); refazer(); avisar('Notas ocultadas.');
};
ACOES['av-anular'] = async d => {
  const av = aval(d.id), it = av.itens[+d.i];
  if (!await confirmar(it.anulada ? 'Desfazer a anulação?' : `Anular a questão ${+d.i + 1}?`, it.anulada ? 'A questão volta a contar na nota de todos nesta prova.' : 'Ela deixa de contar na nota de todos os alunos, só nesta prova. As notas são recalculadas na hora.', it.anulada ? 'Desfazer' : 'Anular', {perigo: !it.anulada})) return;
  it.anulada = !it.anulada; registrar('Avaliações', `${it.anulada ? 'Anulou' : 'Desfez a anulação de'} a questão ${+d.i + 1} de "${av.titulo}"`);
  refazer(); avisar(it.anulada ? 'Questão anulada. As notas foram recalculadas.' : 'Anulação desfeita. As notas foram recalculadas.');
};

/* ---------- Correção: a fila, uma linha por prova (spec 147) ---------- */
tela('prof monitor coord admin', 'correcao', 'Correção', () => {
  const v = filaCorrecao(minhasOfertasIds()).filter(f => avNaTrilha(f.av.of) && f.total);
  const abertas = S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && avNaTrilha(a.of) && situacao(a) === 'aberta').sort((a, b) => a.fim.localeCompare(b.fim));
  const linha = f => {
    const feitos = f.total - f.faltam.length, dias = difDias(f.av.fim.slice(0, 10), HOJE), o = of(f.av.of);
    return `<li class="clicavel"><div class="fila-correcao-texto"><p class="texto"><strong>${esc(f.av.titulo)}</strong> ${f.faltam.length && dias > 7 ? selo('Atrasada', 'erro') : ''}</p><p class="menor texto-suave">${esc(o.nome)} · ${esc(S.trilhas[o.trilha]?.nome || '')} · encerrou ${quandoDT(f.av.fim).toLowerCase()}${ehGestao() ? ` · monitor: ${esc(o.monitor ? nomeDe(o.monitor) : 'sem monitor')}` : ''}</p></div>
      <div class="fila-correcao-barra">${avBarra(Math.round(feitos / f.total * 100), `${feitos} de ${f.total}`, f.faltam.length ? '' : 'ok')}<p class="menor texto-suave">corrigid${f.total === 1 ? 'a' : 'as'}</p></div>
      <a class="btn btn-secundario clicavel-alvo" href="#/respostas/${f.av.id}">${f.faltam.length ? `Corrigir ${f.faltam.length}` : 'Liberar notas'}<span class="so-leitor">: ${esc(f.av.titulo)}</span></a></li>`;
  };
  return `${cab('Correção', {sub: 'Uma linha por prova que já fechou. As mais antigas vêm primeiro. Questões objetivas são corrigidas sozinhas.'})}
  <div class="pilha-g">${avSeletorTrilha() ? `<div class="filtros-linha">${avSeletorTrilha()}</div>` : ''}
  ${v.length ? `<ul class="cartao fila-correcao">${v.map(linha).join('')}</ul>` : aviso('ok', '<strong>Nada para corrigir agora.</strong> Quando uma prova fechar, ela aparece aqui.')}
  ${abertas.length ? secao('Ainda abertas', listaItens(abertas.map(a => ({titulo: esc(a.titulo), txt: `${esc(of(a.of).nome)} · fecha ${quandoDT(a.fim).toLowerCase()} · ${plural(Object.keys(S.respostas[a.id] || {}).length, 'entrega', 'entregas')} até agora`, ir: `#/respostas/${a.id}`, lado: seloSit(a)})))) + '<p class="menor texto-suave">Elas entram na fila quando fecharem.</p>' : ''}</div>`;
});

/* ---------- Corrigir o aluno inteiro, com a lista de alunos ao lado ---------- */
function avListaAlunosHTML(av, atual) {
  const rs = S.respostas[av.id] || {}, turma = avTurma(av), ent = turma.filter(p => rs[p.id]), sem = turma.filter(p => !rs[p.id]);
  const item = p => { const r = rs[p.id], f = r ? avFaltamItens(av, r) : 0; return `<li><a href="#/corrigir/${av.id}/${p.id}" ${p.id === atual ? 'aria-current="page"' : ''}><span>${esc(p.nome)}</span>${!r ? selo('não entregou') : f ? selo(av.modo === 'pdf' ? 'falta' : `falta ${f}`, 'atencao') : selo('ok', 'ok')}</a></li>`; };
  return `<nav class="corrigir-alunos" aria-label="Alunos da prova"><details open><summary class="titulo-3">Alunos (${ent.length})</summary><ul>${ent.map(item).join('')}</ul></details>${sem.length ? `<details ${rs[atual] ? '' : 'open'}><summary class="menor">Não entregaram (${sem.length})</summary><ul>${sem.map(item).join('')}</ul></details>` : ''}</nav>`;
}
const avCampoNota = (q, valor, max) => `<div class="campo"><label for="av-nota-${q}">Pontos</label><div class="nota-rapida"><input type="text" inputmode="decimal" id="av-nota-${q}" name="nota-${q}" value="${valor == null ? '' : String(valor).replace('.', ',')}" autocomplete="off">${[0, max / 2, max].map(x => `<button type="button" class="btn btn-secundario btn-pequeno" data-ac="av-nota-rapida" data-alvo="av-nota-${q}" data-v="${avNum(x)}">${avNum(x)}</button>`).join('')}<span class="menor texto-suave">de ${avNum(max)}</span></div></div>`;
const avCampoComent = (q, txt) => `<div class="campo"><label for="av-com-${q}">Comentário para o aluno</label><textarea id="av-com-${q}" name="com-${q}" rows="3">${esc(txt || '')}</textarea><p class="campo-ajuda">Opcional. O aluno lê junto da nota, quando as notas forem liberadas.</p></div>`;
function avQuestaoCorrigir(av, it, n, r, edita) {
  const q = S.questoes[it.q], x = r.itens[it.q];
  const cab_ = `<header class="linha-entre"><h2 class="titulo-3">Questão ${n}${q.tipo === 'objetiva' && x && !it.anulada ? ': corrigida sozinha' : ''}</h2><span class="menor texto-suave numero">${avNum(+it.valor)} pontos</span></header><p class="texto questao-enunciado">${esc(q.txt)}</p>`;
  if (it.anulada) return `<section class="cartao pilha">${cab_}${aviso('', 'Questão anulada: não conta na nota.')}</section>`;
  if (!x) return `<section class="cartao pilha">${cab_}${aviso('', 'Em branco: o aluno não respondeu esta questão.')}</section>`;
  if (q.tipo === 'objetiva') {
    const certa = x.alt === q.certa;
    return `<section class="cartao pilha">${cab_}<p class="menor">Marcou: <strong>${x.alt == null ? 'em branco' : `${avLetra(x.alt)}) ${esc(q.alts[x.alt])}`}</strong> · Certa: <strong>${avLetra(q.certa)}) ${esc(q.alts[q.certa])}</strong> · <span class="numero">${avNum(x.nota ?? 0)} de ${avNum(+it.valor)}</span> ${selo(certa ? 'Certa' : 'Errada', certa ? 'ok' : 'erro')}</p>
      ${edita ? `<details><summary class="link menor">Mudar a nota</summary><div class="pilha">${avCampoNota(it.q, x.nota, +it.valor)}${avCampoComent(it.q, x.coment)}</div></details>` : ''}</section>`;
  }
  return `<section class="cartao pilha">${cab_}<p class="rotulo">Resposta</p><div class="resposta-escrita texto-do-aluno">${esc(x.txt) || '<em>Em branco</em>'}</div>
    <details><summary class="link menor">Ver a resolução esperada</summary><div class="resolucao">${esc(q.exp)}</div></details>
    ${edita ? `${avCampoNota(it.q, x.nota, +it.valor)}${avCampoComent(it.q, x.coment)}` : x.nota != null ? `<p class="menor">Pontos: <strong class="numero">${avNum(x.nota)} de ${avNum(+it.valor)}</strong>${x.coment ? ` · ${esc(x.coment)}` : ''}</p>` : ''}</section>`;
}
tela('prof monitor coord admin', 'corrigir', 'Corrigir', ([id, al]) => {
  const av = aval(id); if (!avPode(av)) return avNaoAchou();
  const p = S.pessoas[al], s = situacao(av), caminho = avCaminho(av, [`#/respostas/${id}`, av.titulo], [null, p ? p.nome : 'Aluno']);
  if (!p || !avTurma(av).some(x => x.id === al)) return `${cab('Aluno não encontrado', {sub: 'Este aluno não faz parte da turma desta prova.', caminho})}${btn('Voltar para as respostas', {href: `#/respostas/${id}`, tipo: 'principal'})}`;
  if (avPreparando(av)) return `${cab(`Corrigir: ${pessoa(al)}`, {caminho})}${vazio('A prova ainda não abriu', 'Não há o que corrigir antes de os alunos entregarem.', btn('Voltar para as respostas', {href: `#/respostas/${id}`}))}`;
  const r = resp(av, al), lista = avListaAlunosHTML(av, al), pd = avPendentes(av).filter(x => x !== al);
  const prox = pd.find(x => nomeDe(x).localeCompare(p.nome) > 0) || pd[0];
  const fala = !r ? 'não entregou' : s === 'aberta' ? `entregou ${quando(r.em, r.hora).toLowerCase()}` : avFaltamItens(av, r) ? `falta corrigir ${av.modo === 'pdf' ? 'a nota' : avFaltamItens(av, r)}` : 'já corrigida';
  const topo = cab(`Corrigir: ${pessoa(al)}`, {sub: `${esc(av.titulo)} · ${fala}${r?.corrPor ? ` · corrigida por ${esc(nomeDe(r.corrPor))}` : ''}`, caminho});
  let corpo;
  if (!r) {
    const fechou = s !== 'aberta', podeEnviar = fechou && av.modo === 'pdf' && papel() !== 'monitor';
    corpo = vazio(`${esc(p.nome)} não entregou`, fechou ? `O prazo terminou ${quandoDT(av.fim).toLowerCase()} sem entrega, e a nota fica zero nesta prova. Se houve um motivo (doença, sábado), dá para abrir um horário só para ${esc(primeiroNome(al))}.` : `A prova ainda está aberta até ${quandoDT(av.fim).toLowerCase()}.`,
      `<div class="acoes" style="justify-content:center">${papel() !== 'monitor' ? btn('Dar horário especial', {ac: 'av-prazo', dados: {id, al}, icone: 'calendario'}) : ''}${podeEnviar ? btn('Enviar pelo aluno', {ac: 'av-enviar-pelo-aluno', dados: {id, al}, icone: 'clipe'}) : ''}${prox ? btn('Ir para o próximo a corrigir', {href: `#/corrigir/${id}/${prox}`}) : ''}</div>`);
  } else {
    const edita = s !== 'aberta';
    const conteudo = av.modo === 'pdf'
      ? `<div class="correcao-pdf"><section class="cartao pilha" aria-label="Resolução enviada"><h2 class="titulo-3">Resolução de ${esc(primeiroNome(al))}</h2>${visorPdf({nome: r.arquivo || 'resolucao.pdf', titulo: `Resolução · ${av.titulo}`, paginas: 2, linhas: ['1) 6 · 8 = 10 · h, logo h = 4,8.', '2) (6 − 2) · 180° = 720°.', '3) Os triângulos são semelhantes, então os lados são proporcionais…'], altura: 460, marcas: r.nota != null ? [{t: `${r.nota} pts`, x: 62, y: 8, tom: r.nota >= 60 ? 'ok' : 'atencao'}] : []})}<p class="menor texto-suave">Enviada ${quando(r.em, r.hora).toLowerCase()}. Confira a resolução inteira e dê a nota ao lado.</p></section>
        <section class="cartao pilha"><h2 class="titulo-3">Nota da prova</h2>${edita ? `${avCampoNota('pdf', r.nota, 100)}${avCampoComent('pdf', r.coment)}` : `<p class="menor texto-suave">A nota é dada depois que a prova fechar.</p>`}</section></div>`
      : av.itens.map((it, i) => avQuestaoCorrigir(av, it, i + 1, r, edita)).join('');
    const botoes = !edita ? '' : prox
      ? `<div class="acoes"><button class="btn">Salvar e ir para o próximo</button>${btn('Salvar', {ac: 'av-salvar-correcao', dados: {id, al}})}${btn('Pular por agora', {href: `#/corrigir/${id}/${prox}`})}</div>`
      : `<div class="acoes"><button class="btn">Salvar correção</button>${btn('Voltar para as respostas', {href: `#/respostas/${id}`})}</div>`;
    corpo = edita ? `<form class="pilha" data-envia="av-corrigir" data-id="${id}" data-al="${al}" novalidate>${conteudo}${botoes}</form>` : `<div class="pilha">${aviso('', `A prova ainda está aberta (fecha ${quandoDT(av.fim).toLowerCase()}). A correção começa depois que fechar.`)}${conteudo}</div>`;
  }
  return `${topo}<div class="corrigir-colunas">${lista}<div class="pilha">${corpo}</div></div>`;
});
ACOES['av-nota-rapida'] = d => { const c = document.getElementById(d.alvo); if (!c) return; c.value = d.v; c.focus(); };
/* Salva a correção do aluno inteiro. Devolve false se algum campo está errado. */
function avSalvarCorrecao(form) {
  const {id, al} = form.dataset, av = aval(id), r = resp(av, al); if (!r) return false;
  const alvos = av.modo === 'pdf' ? [['pdf', 100]] : av.itens.filter(i => !i.anulada && r.itens[i.q]).map(i => [i.q, +i.valor]);
  const lidos = [];
  for (const [q, max] of alvos) {
    const c = form.elements[`nota-${q}`]; if (!c) continue;
    const t = c.value.trim(), n = +t.replace(',', '.');
    if (t === '' && S.questoes[q]?.tipo === 'objetiva') continue;
    if (t === '' || !(n >= 0 && n <= max)) { avisar(`Dê uma nota de 0 a ${avNum(max)} ${q === 'pdf' ? 'para a prova' : 'em cada questão escrita'}.`, {tom: 'erro'}); c.focus(); return false; }
    lidos.push([q, n, (form.elements[`com-${q}`]?.value || '').trim()]);
  }
  for (const [q, n, com] of lidos) Object.assign(q === 'pdf' ? r : r.itens[q], {nota: n, coment: com});
  r.corrPor = euId();
  if (av.gabarito) notificar(al, 'Sua correção mudou', av.titulo, `#/resultado/${id}`, 'aluno');
  salvar(); return true;
}
ENVIA['av-corrigir'] = (d, f) => {
  if (!avSalvarCorrecao(f)) return;
  const {id, al} = f.dataset, av = aval(id), pd = avPendentes(av).filter(x => x !== al), prox = pd.find(x => nomeDe(x).localeCompare(nomeDe(al)) > 0) || pd[0];
  if (prox) { ir(`#/corrigir/${id}/${prox}`); avisar(`Correção de ${primeiroNome(al)} salva. Agora: ${primeiroNome(prox)}.`); }
  else { ir(`#/respostas/${id}`); avisar(av.gabarito ? 'Correção atualizada. O aluno recebeu o aviso.' : 'Tudo corrigido. Agora dá para liberar as notas.'); }
};
ACOES['av-salvar-correcao'] = (d, b) => { const f = b.closest('form'); if (f && avSalvarCorrecao(f)) { refazer(); avisar(`Correção de ${primeiroNome(d.al)} salva.`); } };
ACOES['av-enviar-pelo-aluno'] = async d => {
  const av = aval(d.id);
  const r = await janela({titulo: `Enviar a resolução de ${esc(primeiroNome(d.al))}`, ok: 'Enviar', corpo: `<p>Use quando o aluno mandou a resolução por outro caminho (e-mail, papel). Fica registrado que foi você quem enviou.</p>${arquivo('arq', 'Escolher PDF ou foto')}`, valida: x => x.arq ? '' : 'Escolha o arquivo.'});
  if (!r) return;
  (S.respostas[av.id] ||= {})[d.al] = {em: HOJE, hora: AGORA, corrPor: null, itens: {}, arquivo: r.arq, nota: null, coment: '', enviadoPor: euId()};
  registrar('Avaliações', `Enviou a resolução de ${nomeDe(d.al)} em "${av.titulo}"`);
  refazer(); avisar('Resolução enviada. Agora dá para dar a nota.');
};

/* ---------- Estatísticas da prova (NOVA): acerto, alternativas, notas e o que revisar em aula ---------- */
function avAcertoItens(av) {
  const rs = Object.entries(S.respostas[av.id] || {});
  return av.itens.map((it, i) => {
    const q = S.questoes[it.q], vs = rs.map(([a, r]) => [a, r.itens[it.q]]).filter(([, x]) => x && x.nota != null);
    const pct = vs.length ? Math.round(soma(vs, ([, x]) => x.nota) / vs.length / it.valor * 100) : null;
    const errou = vs.filter(([, x]) => x.nota < it.valor).map(([a]) => a);
    const branco = rs.filter(([, r]) => !r.itens[it.q] || (q?.tipo === 'objetiva' ? r.itens[it.q].alt == null : !r.itens[it.q].txt)).length;
    const alts = q?.tipo === 'objetiva' ? q.alts.map((_, k) => rs.filter(([, r]) => r.itens[it.q]?.alt === k).length) : null;
    return {it, i, q, pct, errou, branco, alts, n: vs.length};
  });
}
tela('prof monitor coord admin', 'estatisticas', 'Estatísticas', ([id]) => {
  const av = aval(id); if (!avPode(av)) return avNaoAchou();
  const rs = Object.entries(S.respostas[id] || {}), caminho = avCaminho(av, [`#/respostas/${id}`, av.titulo], [null, 'Estatísticas']);
  const head = cab(`Estatísticas: ${esc(av.titulo)}`, {sub: `${esc(ofNome(av.of))} · ${TIPO[av.tipo]} · ${seloSit(av)}`, caminho, acoes: btn('Ver as respostas', {href: `#/respostas/${id}`})});
  if (!rs.length) return `${head}${vazio('Ainda não há entregas', avPreparando(av) ? 'As estatísticas aparecem quando a prova abrir e os alunos começarem a entregar.' : 'Ninguém entregou esta prova.')}`;
  const notas = rs.map(([, r]) => avNota(av, r)).filter(n => n != null), faltam = rs.length - notas.length, min = S.config?.notaMin ?? 6;
  const md = notas.length ? soma(notas, x => x) / notas.length : null;
  const faixas = [[0, 2], [2, 4], [4, 6], [6, 8], [8, 10]].map(([a, b], k) => { const c = notas.filter(n => n >= a && (k === 4 ? n <= b : n < b)).length; return {c: [`de ${a} a ${b}`, avBarra(notas.length ? c / notas.length * 100 : 0, `${notas.length ? Math.round(c / notas.length * 100) : 0}%`, a >= min ? 'ok' : a < 4 ? 'ruim' : ''), plural(c, 'aluno', 'alunos')]}; });
  const topo = `${faltam ? aviso('atencao', `Faltam ${plural(faltam, 'correção', 'correções')}: os números usam só as provas já corrigidas. ${link('Corrigir agora', `#/respostas/${id}/corrigir`)}`) : ''}
    ${numeros([{valor: `${rs.length} de ${avTurma(av).length}`, rotulo: 'Entregaram', href: `#/respostas/${id}`}, {valor: nota10(md), rotulo: 'Média (0 a 10)'}, {valor: notas.length ? nota10(Math.max(...notas)) : '—', rotulo: 'Maior nota'}, {valor: notas.length ? `${notas.filter(n => n >= min).length} de ${notas.length}` : '—', rotulo: `Com ${nota10(min)} ou mais`}])}
    ${secao('Distribuição das notas', tabela(['Nota', 'Parte da turma', ['Quantos']], faixas))}`;
  if (av.modo === 'pdf') return `${head}<div class="pilha-g">${topo}${aviso('', 'Prova em PDF: a nota é dada para a prova inteira, por isso não há acerto por questão.')}</div>`;
  const ac = avAcertoItens(av).filter(x => x.q);
  const tabAcerto = tabela(['Nº', 'Questão', 'Acerto médio', ['Em branco']], ac.map(x => ({ir: `#/questao/${x.it.q}`, alvo: 1, c: [x.i + 1, `${esc(avCurto(x.q.txt, 80))}<br><span class="menor texto-suave">${esc(x.q.assunto)} · ${x.q.tipo === 'objetiva' ? 'objetiva' : 'dissertativa'}${x.it.anulada ? ' · anulada' : ''}</span>`, x.pct == null ? '<span class="texto-suave">sem correção</span>' : avBarra(x.pct, `${x.pct}%`, avTomAcerto(x.pct)), x.branco]})));
  const objs = ac.filter(x => x.alts);
  const altsHTML = objs.length ? `<div class="grade-2">${objs.map(x => {
    const tot = soma(x.alts, c => c), errada = x.alts.map((c, k) => [c, k]).filter(([, k]) => k !== x.q.certa).sort((a, b) => b[0] - a[0])[0];
    return `<article class="cartao pilha"><h3 class="titulo-3">Questão ${x.i + 1}</h3><p class="menor texto-suave">${esc(avCurto(x.q.txt, 120))}</p>
      ${tabela(['Alternativa', 'Marcaram'], x.alts.map((c, k) => ({c: [`${avLetra(k)}) ${esc(x.q.alts[k])} ${k === x.q.certa ? selo('certa', 'ok') : errada && k === errada[1] && errada[0] ? selo('errada mais marcada', 'atencao') : ''}`, avBarra(tot ? c / tot * 100 : 0, `${c} (${tot ? Math.round(c / tot * 100) : 0}%)`, k === x.q.certa ? 'ok' : '')]})), {cartao: false})}
      ${errada && errada[0] ? `<p class="menor">${plural(errada[0], 'aluno marcou', 'alunos marcaram')} a ${avLetra(errada[1])}. Vale mostrar em aula por que ela não serve.</p>` : ''}</article>`;
  }).join('')}</div>` : '<p class="menor texto-suave">Esta prova não tem questões objetivas.</p>';
  const revisar = ac.filter(x => x.pct != null && x.pct < 60 && !x.it.anulada).sort((a, b) => a.pct - b.pct);
  const revHTML = listaItens(revisar.map(x => ({titulo: `Questão ${x.i + 1}: ${esc(avCurto(x.q.txt, 90))}`, txt: `${x.pct}% de acerto · ${esc(x.q.assunto)} · ${plural(x.errou.length, 'aluno não fez tudo', 'alunos não fizeram tudo')}`,
    lado: `${btn('Ver resolução', {ac: 'av-ver-questao', dados: {id: x.it.q}, peq: true})}${btn('Ver quem errou', {ac: 'av-quem-errou', dados: {id, q: x.it.q}, peq: true})}`})), {vazioTxt: 'Nenhuma questão abaixo de 60% de acerto. A turma foi bem.'});
  return `${head}<div class="pilha-g">${topo}${secao('Acerto por questão', tabAcerto)}${secao('Alternativas mais marcadas', altsHTML)}
    ${secao('Para revisar em aula', `<p class="menor texto-suave">As questões com menos de 60% de acerto, da mais difícil para a mais fácil.</p>${revHTML}`)}</div>`;
});
ACOES['av-quem-errou'] = d => {
  const av = aval(d.id), x = avAcertoItens(av).find(y => y.it.q === d.q); if (!x) return;
  janela({titulo: `Quem não fez tudo na questão ${x.i + 1}`, ok: 'Fechar', cancelar: '', corpo: x.errou.length ? `<ul class="lista-itens">${x.errou.sort((a, b) => nomeDe(a).localeCompare(nomeDe(b))).map(a => { const it = resp(av, a).itens[d.q]; return `<li><div>${pessoa(a)}<p class="menor texto-suave">${x.q.tipo === 'objetiva' ? `marcou ${it.alt == null ? 'nada' : avLetra(it.alt)}` : `${avNum(it.nota)} de ${avNum(+x.it.valor)} pontos`}</p></div>${btn('Abrir', {href: `#/corrigir/${av.id}/${a}`, peq: true})}</li>`; }).join('')}</ul>` : '<p>Todos acertaram.</p>'});
};

/* ---------- Banco de questões ---------- */
const avUsos = qid => S.avaliacoes.filter(a => a.itens.some(i => i.q === qid));
const avDono = q => q.por === euId() || papel() === 'admin';
const avAreas = () => unico([...Object.keys(TEMAS), ...Object.values(S.questoes).map(q => q.area)]).sort((a, b) => a.localeCompare(b));
tela('prof monitor coord admin', 'banco', 'Banco de questões', ([slug = '']) => {
  const f = S.ui.avBanco || {}, todas = Object.entries(S.questoes).filter(([, q]) => !q.excluida);
  const areas = unico(todas.map(([, q]) => q.area)).sort((a, b) => a.localeCompare(b)), area = areas.find(a => avSlug(a) === slug) || '';
  const daArea = todas.filter(([, q]) => !area || q.area === area), assuntos = unico(daArea.map(([, q]) => q.assunto)).sort((a, b) => a.localeCompare(b));
  const assunto = assuntos.includes(f.assunto) ? f.assunto : '', v = daArea.filter(([, q]) => (!assunto || q.assunto === assunto) && (!f.tipo || q.tipo === f.tipo));
  const cartao = ([id, q]) => {
    const u = avUsos(id).length, dono = avDono(q);
    const acoes = `${btn('Ver resposta', {ac: 'av-ver-questao', dados: {id}, peq: true, icone: 'olho'})}${papel() === 'monitor' ? '' : btn(dono ? 'Editar' : 'Pedir mudança', {href: `#/questao/${id}/editar`, peq: true, icone: 'caneta'})}${dono ? btn('Excluir', {ac: 'av-excluir-questao', dados: {id}, peq: true, tipo: 'perigo'}) : ''}`;
    return `<article class="cartao clicavel pilha questao" data-busca="${esc(`${q.txt} ${q.assunto} ${q.area} ${nomeDe(q.por)}`)}"><p class="questao-cabeca menor texto-suave"><span>${esc(q.area)} · ${esc(q.assunto)}</span><span>${u ? `em ${plural(u, 'prova', 'provas')}` : 'nunca usada'} · de ${esc(nomeDe(q.por))}</span></p>
      <p class="texto questao-enunciado"><a class="clicavel-alvo link-discreto" href="#/questao/${id}">${esc(q.txt)}</a></p><p class="questao-etiquetas">${selo(q.tipo === 'objetiva' ? 'Objetiva' : 'Dissertativa')}${q.por === euId() ? selo('Sua', 'destaque') : ''}</p><div class="questao-rodape">${acoes}</div></article>`;
  };
  return `${cab('Banco de questões', {sub: 'As questões daqui entram em qualquer prova. Quem escreveu a questão edita; os outros pedem mudança, e a administração decide.', acoes: papel() === 'monitor' ? '' : btn('Criar questão', {href: '#/nova-questao', tipo: 'principal', icone: 'mais'})})}
  <div class="pilha">${abas('#/banco', [['', 'Todas', todas.length], ...areas.map(a => [avSlug(a), esc(a), todas.filter(([, q]) => q.area === a).length])], area ? avSlug(area) : '')}
  <div class="filtros-linha">${buscador('Buscar no enunciado')}
    <div class="campo"><label for="av-b-assunto">Assunto</label><select id="av-b-assunto" data-muda="av-banco-assunto"><option value="">Todos os assuntos</option>${opcoes(assuntos.map(a => [a, a]), assunto)}</select></div>
    <div class="campo"><label for="av-b-tipo">Tipo</label><select id="av-b-tipo" data-muda="av-banco-tipo">${opcoes([['', 'Objetivas e dissertativas'], ['objetiva', 'Só objetivas'], ['dissertativa', 'Só dissertativas']], f.tipo || '')}</select></div></div>
  <p class="menor texto-suave">${plural(v.length, 'questão', 'questões')}${assunto || f.tipo ? ` com esse filtro · <button type="button" class="link menor" data-ac="av-banco-limpar">Limpar filtro</button>` : ''}</p>
  ${v.length ? `<div class="pilha">${v.map(cartao).join('')}</div>` : vazio('Nenhuma questão aqui', 'Tente outra aba ou limpe o filtro.', papel() === 'monitor' ? '' : btn('Criar questão', {href: '#/nova-questao'}))}${semResultado('Nenhuma questão com esse texto.')}</div>`;
});
MUDA['av-banco-assunto'] = v => { S.ui.avBanco = {...(S.ui.avBanco || {}), assunto: v}; refazer(); };
MUDA['av-banco-tipo'] = v => { S.ui.avBanco = {...(S.ui.avBanco || {}), tipo: v}; refazer(); };
ACOES['av-banco-limpar'] = () => { S.ui.avBanco = {}; refazer(); };
ACOES['av-excluir-questao'] = async d => {
  const q = S.questoes[d.id], u = avUsos(d.id).length;
  if (!await confirmar('Excluir a questão do banco?', u ? `Ela continua nas ${plural(u, 'prova', 'provas')} que já a usam, mas não aparece mais para provas novas.` : 'Ela nunca foi usada em uma prova.', 'Excluir', {perigo: true})) return;
  q.excluida = true; registrar('Questões', `Excluiu uma questão de ${q.area} (${q.assunto})`);
  if (location.hash.startsWith('#/questao/')) ir('#/banco'); else refazer();
  avisar('Questão excluída do banco.', {desfazer: () => { delete q.excluida; refazer(); }});
};
ACOES['av-restaurar-questao'] = d => { delete S.questoes[d.id].excluida; registrar('Questões', 'Pôs de volta uma questão no banco'); refazer(); avisar('A questão voltou para o banco.'); };

/* Formulário da questão: criar, editar (dono ou admin) e pedir mudança (os outros). */
function avFormQuestao(q, {modo = 'novo', id = '', av = '', area = ''} = {}) {
  const tipo = q?.tipo || 'objetiva', alts = q?.alts || [], todos = unico(Object.values(S.questoes).map(x => x.assunto)).sort((a, b) => a.localeCompare(b));
  const botao = modo === 'pedido' ? 'Mandar o pedido' : modo === 'editar' ? 'Salvar a questão' : av ? 'Criar e pôr na prova' : 'Criar questão';
  return `<form class="cartao pilha-g" data-envia="av-questao" data-modo="${modo}" data-id="${id}" data-av="${av}" novalidate>
    <div class="campos">${campo('Área', escolha('area', avAreas().map(a => [a, a]), q?.area || area))}${campo('Assunto', `<input type="text" name="assunto" value="${esc(q?.assunto || '')}" list="av-assuntos" autocomplete="off" placeholder="Ex.: Função quadrática"><datalist id="av-assuntos">${todos.map(a => `<option value="${esc(a)}">`).join('')}</datalist>`, {ajuda: 'Escolha um da lista ou escreva um novo.'})}</div>
    <fieldset class="campo"><legend class="campo-rotulo">Tipo</legend><div class="cartoes-escolha cartoes-2">${avCartaoEscolha('tipo', 'objetiva', tipo, 'Objetiva', 'Com alternativas. O site corrige sozinho.', {muda: 'av-q-tipo'})}${avCartaoEscolha('tipo', 'dissertativa', tipo, 'Dissertativa', 'O aluno escreve. O professor ou o monitor corrige.', {muda: 'av-q-tipo'})}</div></fieldset>
    ${campo('Enunciado', area_('txt', q?.txt || '', 5), {ajuda: 'Dá para escrever fórmulas em LaTeX entre $ e $.'})}
    <fieldset class="campo" id="av-alts" ${tipo === 'objetiva' ? '' : 'hidden'}><legend class="campo-rotulo">Alternativas: marque a certa</legend><div class="pilha-p">${[0, 1, 2, 3, 4].map(i => `<div class="alternativa-linha linha"><label class="alternativa-certa-marca"><input type="radio" name="certa" value="${i}" ${i === (q?.certa ?? 0) ? 'checked' : ''}> ${avLetra(i)})</label><input type="text" name="alt${i}" value="${esc(alts[i] || '')}" aria-label="Texto da alternativa ${avLetra(i)}" class="cresce" ${i > 3 ? 'placeholder="Opcional"' : ''}></div>`).join('')}</div></fieldset>
    ${campo('Resolução', area_('exp', q?.exp || '', 4), {ajuda: 'O aluno vê depois que as notas forem liberadas. Na correção, aparece como "resolução esperada".'})}
    ${modo === 'pedido' ? campo('Por que mudar?', area_('motivo', '', 2), {ajuda: 'Quem escreveu a questão e a administração leem.'}) : ''}
    <div class="acoes"><button class="btn">${botao}</button>${btn('Cancelar', {href: av ? `#/montar/${av}` : id ? `#/questao/${id}` : '#/banco'})}</div></form>`;
}
const area_ = (nome, valor, linhas) => area(nome, valor, linhas);
MUDA['av-q-tipo'] = v => { const f = $('#av-alts'); if (f) f.hidden = v !== 'objetiva'; };
function avLerQuestao(d) {
  const txt = String(d.txt || '').trim(), tipo = d.tipo || 'objetiva';
  if (!txt) return ['Escreva o enunciado.'];
  const q = {area: d.area, assunto: String(d.assunto || '').trim() || 'Geral', tipo, txt, exp: String(d.exp || '').trim() || 'Resolução ainda não escrita.'};
  if (tipo === 'objetiva') {
    const alts = [0, 1, 2, 3, 4].map(i => String(d['alt' + i] || '').trim()), certa = alts[+d.certa];
    if (alts.filter(Boolean).length < 2) return ['Escreva pelo menos duas alternativas.'];
    if (!certa) return ['A alternativa marcada como certa está vazia.'];
    q.alts = alts.filter(Boolean); q.certa = q.alts.indexOf(certa);
  }
  if (!String(d.exp || '').trim()) return [null, q, 'Sem resolução: escreva uma para o aluno e para quem corrige.'];
  return [null, q];
}
ENVIA['av-questao'] = (d, f) => {
  const [erro, q, alerta] = avLerQuestao(d);
  if (erro) return avisar(erro, {tom: 'erro'});
  const {modo, id, av} = f.dataset;
  if (modo === 'pedido') {
    if (!String(d.motivo || '').trim()) { avisar('Explique por que a questão deve mudar.', {tom: 'erro'}); f.elements.motivo?.focus(); return; }
    const atual = S.questoes[id], pid = novoId('pd');
    S.pedidos.unshift({id: pid, q: id, tipo: 'Edição', por: euId(), papel: papel(), em: HOJE, antes: atual.txt, depois: q.txt, novo: q, motivo: d.motivo.trim(), status: 'pendente'});
    avAdmins().forEach(a => notificar(a, 'Novo pedido de questão', `${eu().nome} pediu a edição de uma questão de ${atual.area}`, `#/pedido/${pid}`, 'admin'));
    registrar('Questões', `Pediu a edição de uma questão de ${atual.area}`);
    salvar(); ir(`#/pedido/${pid}`); avisar('Pedido enviado. A questão muda quando a administração aprovar.'); return;
  }
  if (modo === 'editar') {
    Object.assign(S.questoes[id], q); if (q.tipo === 'dissertativa') { delete S.questoes[id].alts; delete S.questoes[id].certa; }
    registrar('Questões', `Editou uma questão de ${q.area}`); salvar(); ir(`#/questao/${id}`); avisar(alerta || 'Questão salva. Vale para as próximas provas.'); return;
  }
  const nid = novoId('Q'); S.questoes[nid] = {...q, por: euId()};
  registrar('Questões', `Criou uma questão de ${q.area} (${q.assunto})`);
  const prova = av && aval(av);
  if (prova && avPodeEditar(prova) && avPreparando(prova)) { prova.itens.push({q: nid, valor: 10}); salvar(); ir(`#/montar/${av}`); avisar('Questão criada, guardada no banco e posta na prova com 10 pontos.'); return; }
  salvar(); ir(`#/questao/${nid}`); avisar(alerta || 'Questão criada no banco.');
};
tela('prof monitor coord admin', 'questao', 'Questão', ([id, modo = '']) => {
  const q = S.questoes[id];
  if (!q) return `${cab('Questão não encontrada', {sub: 'Ela pode ter sido apagada.', caminho: [['#/banco', 'Banco de questões'], [null, 'Questão']]})}${btn('Voltar ao banco', {href: '#/banco', tipo: 'principal'})}`;
  const dono = avDono(q), caminho = [['#/banco', 'Banco de questões'], [`#/banco/${avSlug(q.area)}`, q.area], [modo ? `#/questao/${id}` : null, avCurto(q.assunto, 40)], ...(modo ? [[null, dono ? 'Editar' : 'Pedir mudança']] : [])];
  if (modo === 'editar' && papel() !== 'monitor') return `${cab(dono ? 'Editar a questão' : 'Pedir mudança na questão', {sub: dono ? `${avUsos(id).length ? `Ela está em ${plural(avUsos(id).length, 'prova', 'provas')}. A mudança vale para as próximas; as que já passaram ficam como estavam.` : 'Ela ainda não foi usada em prova.'}` : `A questão é de ${esc(nomeDe(q.por))}. Ela só muda depois que a administração aprovar o pedido.`, caminho})}<div class="media">${avFormQuestao(q, {modo: dono ? 'editar' : 'pedido', id})}</div>`;
  const usos = avUsos(id), pedidos = S.pedidos.filter(p => p.q === id && (papel() === 'admin' || p.por === euId()));
  const acoes = papel() === 'monitor' ? '' : `${btn(dono ? 'Editar' : 'Pedir mudança', {href: `#/questao/${id}/editar`, icone: 'caneta', tipo: 'principal'})}${dono ? btn('Excluir', {ac: 'av-excluir-questao', dados: {id}, tipo: 'perigo', icone: 'lixo'}) : btn('Pedir para remover', {ac: 'av-pedir-remocao', dados: {id}})}`;
  return `${cab(`Questão de ${esc(q.area)}`, {sub: `${esc(q.assunto)} · ${avQuestaoTipo(q)} · escrita por ${pessoa(q.por)}`, caminho, acoes: q.excluida ? (papel() === 'admin' ? btn('Pôr de volta no banco', {ac: 'av-restaurar-questao', dados: {id}}) : '') : acoes})}
  <div class="lado"><div class="pilha-g">${q.excluida ? aviso('atencao', 'Esta questão foi excluída do banco. Ela continua nas provas que já a usam.') : ''}<section class="cartao pilha questao">${avEnunciadoHTML(q, true)}</section></div>
  <aside class="pilha-g">${secao('Usada em', listaItens(usos.map(a => ({titulo: esc(a.titulo), txt: `${esc(ofNome(a.of))} · ${quandoDT(a.ini)}`, ir: avPode(a) ? avDestino(a) : '', lado: seloSit(a)})), {vazioTxt: 'Ainda não entrou em nenhuma prova.'}))}
    ${pedidos.length ? secao('Pedidos sobre ela', listaItens(pedidos.map(p => ({titulo: `${p.tipo} pedida por ${esc(nomeDe(p.por))}`, txt: `${dm(p.em)}`, ir: `#/pedido/${p.id}`, lado: avSeloPedido(p)})))) : ''}</aside></div>`;
});
ACOES['av-pedir-remocao'] = async d => {
  const q = S.questoes[d.id];
  const r = await janela({titulo: 'Pedir para remover a questão', ok: 'Mandar o pedido', corpo: `<p>A questão é de ${esc(nomeDe(q.por))}. A administração decide; ela continua nas provas que já a usam.</p>${campo('Por que remover?', area('motivo', '', 3))}`, valida: x => x.motivo.trim() ? '' : 'Explique o motivo.'});
  if (!r) return;
  const pid = novoId('pd');
  S.pedidos.unshift({id: pid, q: d.id, tipo: 'Remoção', por: euId(), papel: papel(), em: HOJE, antes: q.txt, depois: '', motivo: r.motivo.trim(), status: 'pendente'});
  avAdmins().forEach(a => notificar(a, 'Novo pedido de questão', `${eu().nome} pediu a remoção de uma questão de ${q.area}`, `#/pedido/${pid}`, 'admin'));
  registrar('Questões', `Pediu a remoção de uma questão de ${q.area}`);
  salvar(); ir(`#/pedido/${pid}`); avisar('Pedido enviado para a administração.');
};
tela('prof coord admin', 'nova-questao', 'Nova questão', ([avId = '']) => {
  const av = avId && aval(avId), naProva = av && avPodeEditar(av) && avPreparando(av), area = naProva && av.of !== 'ger' ? of(av.of).nome : (minhasOfertas()[0]?.nome || 'Álgebra');
  const caminho = naProva ? avCaminho(av, [`#/montar/${avId}`, av.titulo], [null, 'Nova questão']) : [['#/banco', 'Banco de questões'], [null, 'Nova questão']];
  return `${cab('Nova questão', {sub: naProva ? `Ela fica guardada no banco e entra em "${esc(av.titulo)}" com 10 pontos.` : 'Ela fica no banco, e qualquer professor pode pôr numa prova. Só você e a administração editam.', caminho})}<div class="media">${avFormQuestao(null, {modo: 'novo', av: naProva ? avId : '', area: TEMAS[area] ? area : 'Álgebra'})}</div>`;
});

/* ---------- Pedidos de mudança em questões ---------- */
const avSeloPedido = p => p.status === 'pendente' ? selo('Esperando', 'atencao') : p.status === 'aceito' ? selo('Aprovado', 'ok') : selo('Recusado', 'erro');
const avMeusPedidos = () => S.pedidos.filter(p => papel() === 'admin' || p.por === euId());
function avPedidoHTML(p, {cheio = false} = {}) {
  const q = S.questoes[p.q], admin = papel() === 'admin';
  const comparar = p.depois ? `<div class="grade-2"><div class="pilha-p"><p class="rotulo">Como está</p><blockquote class="citacao">${esc(p.antes)}</blockquote></div><div class="pilha-p"><p class="rotulo">Como ficaria</p><blockquote class="citacao">${esc(p.depois)}</blockquote></div></div>` : `<div class="pilha-p"><p class="rotulo">Questão que sairia do banco</p><blockquote class="citacao">${esc(p.antes)}</blockquote></div>`;
  const decidir = admin && p.status === 'pendente' ? `<div class="acoes">${btn('Aprovar', {ac: 'av-aprovar', dados: {id: p.id}, tipo: cheio ? 'principal' : 'sec'})}${btn('Recusar', {ac: 'av-recusar', dados: {id: p.id}, tipo: 'perigo'})}</div>` : '';
  const decidido = p.status !== 'pendente' ? `<p class="menor texto-suave">${p.status === 'aceito' ? 'Aprovado' : 'Recusado'}${p.decididoPor ? ` por ${esc(nomeDe(p.decididoPor))}` : ''}${p.decididoEm ? ` em ${dm(p.decididoEm)}` : ''}.${p.resp ? ` Motivo: ${esc(p.resp)}` : ''}</p>` : '';
  const titulo = `${p.tipo} de uma questão de ${esc(q?.area || '')}${q ? ` · ${esc(q.assunto)}` : ''}`;
  return `<article class="cartao pilha ${cheio ? '' : 'clicavel'}"><div class="linha-entre"><div class="linha-p">${pessoa(p.por, {foto: true})}<span class="menor texto-suave">${quando(p.em).toLowerCase()}</span></div><div class="linha-p">${selo(p.tipo, p.tipo === 'Remoção' ? 'erro' : '')}${avSeloPedido(p)}</div></div>
    <h3 class="titulo-3">${cheio ? titulo : `<a class="clicavel-alvo link-discreto" href="#/pedido/${p.id}">${titulo}</a>`}</h3>${comparar}${p.motivo ? `<p class="texto"><strong>Motivo:</strong> ${esc(p.motivo)}</p>` : ''}${decidido}${decidir}</article>`;
}
tela('prof coord admin', 'pedidos', 'Pedidos de questão', ([aba = '']) => {
  const v = avMeusPedidos(), esp = v.filter(p => p.status === 'pendente'), resp_ = v.filter(p => p.status !== 'pendente'), lista = aba === 'respondidos' ? resp_ : esp;
  const admin = papel() === 'admin';
  return `${cab(admin ? 'Pedidos de questão' : 'Meus pedidos de questão', {sub: admin ? 'Quem não escreveu a questão pede a mudança aqui. A questão só muda se você aprovar.' : 'Os pedidos que você mandou para mudar questões de outras pessoas. A administração decide.', caminho: admin ? null : [['#/banco', 'Banco de questões'], [null, 'Meus pedidos']]})}
  <div class="pilha">${abas('#/pedidos', [['', 'Esperando', esp.length], ['respondidos', 'Respondidos', resp_.length]], aba)}
  ${lista.length ? `<div class="pilha">${lista.map(p => avPedidoHTML(p)).join('')}</div>` : aba === 'respondidos' ? vazio('Nenhum pedido respondido ainda') : admin ? aviso('ok', '<strong>Nenhum pedido esperando.</strong> Quando alguém pedir mudança numa questão, aparece aqui e no sininho.') : vazio('Nenhum pedido esperando', 'Para pedir mudança, abra a questão no banco e use "Pedir mudança".', btn('Abrir o banco', {href: '#/banco'}))}</div>`;
});
tela('prof coord admin', 'pedido', 'Pedido de questão', ([id]) => {
  const p = S.pedidos.find(x => x.id === id);
  if (!p || !(papel() === 'admin' || p.por === euId())) return `${cab('Pedido não encontrado', {sub: 'Ele pode ter sido apagado, ou foi feito por outra pessoa.'})}${btn('Ver os pedidos', {href: '#/pedidos', tipo: 'principal'})}`;
  const q = S.questoes[p.q];
  return `${cab(`Pedido de ${p.tipo.toLowerCase()}`, {sub: `${esc(nomeDe(p.por))} · ${quando(p.em).toLowerCase()} · ${avSeloPedido(p)}`, caminho: [['#/pedidos', papel() === 'admin' ? 'Pedidos de questão' : 'Meus pedidos'], [null, `${p.tipo} · ${q?.area || ''}`]], acoes: q ? btn('Abrir a questão', {href: `#/questao/${p.q}`, icone: 'banco'}) : ''})}
  <div class="pilha-g">${avPedidoHTML(p, {cheio: true})}${q ? `<p class="menor texto-suave">A questão é de ${pessoa(q.por)} e está em ${plural(avUsos(p.q).length, 'prova', 'provas')}. ${p.tipo === 'Remoção' ? 'Removida, ela continua nas provas que já a usam.' : 'A mudança vale para as próximas provas; as que já passaram ficam como estavam.'}</p>` : ''}</div>`;
});
ACOES['av-aprovar'] = async d => {
  const p = S.pedidos.find(x => x.id === d.id), q = S.questoes[p.q]; if (!p || p.status !== 'pendente') return;
  if (!await confirmar(p.tipo === 'Remoção' ? 'Aprovar e remover a questão?' : 'Aprovar a mudança?', p.tipo === 'Remoção' ? 'Ela sai do banco, mas continua nas provas que já a usam.' : 'A questão muda para as próximas provas. As que já passaram ficam como estavam.', 'Aprovar')) return;
  if (q) { if (p.tipo === 'Remoção') q.excluida = true; else Object.assign(q, p.novo || {txt: p.depois}); }
  Object.assign(p, {status: 'aceito', decididoPor: euId(), decididoEm: HOJE, resp: ''});
  notificar(p.por, 'Pedido aprovado', `${p.tipo} da questão de ${q?.area || ''}`, `#/pedido/${p.id}`, p.papel || 'prof');
  if (q && q.por !== p.por) notificar(q.por, 'Sua questão mudou', `${p.tipo} aprovada pela administração · ${q.area}`, `#/questao/${p.q}`, 'prof');
  registrar('Questões', `Aprovou um pedido de ${p.tipo.toLowerCase()} de ${nomeDe(p.por)}`);
  refazer(); avisar('Pedido aprovado. Quem pediu recebeu o aviso.');
};
ACOES['av-recusar'] = async d => {
  const p = S.pedidos.find(x => x.id === d.id); if (!p || p.status !== 'pendente') return;
  const r = await janela({titulo: 'Recusar o pedido?', ok: 'Recusar', perigoBotao: true, corpo: `<p>${esc(nomeDe(p.por))} vai ler o motivo.</p>${campo('Motivo', area('resp', '', 3))}`, valida: x => x.resp.trim() ? '' : 'Escreva o motivo da recusa.'});
  if (!r) return;
  Object.assign(p, {status: 'recusado', decididoPor: euId(), decididoEm: HOJE, resp: r.resp.trim()});
  notificar(p.por, 'Pedido recusado', r.resp.trim(), `#/pedido/${p.id}`, p.papel || 'prof');
  registrar('Questões', `Recusou um pedido de ${p.tipo.toLowerCase()} de ${nomeDe(p.por)}`);
  refazer(); avisar('Pedido recusado. Quem pediu recebeu o motivo.');
};

/* ---------- Menu: telas internas acendem o item certo (o pai muda com o perfil) ---------- */
Object.defineProperty(PAI, 'pedido', {get: () => papel() === 'admin' ? 'pedidos' : 'banco', enumerable: true, configurable: true});
Object.defineProperty(PAI, 'pedidos', {get: () => papel() === 'admin' ? 'pedidos' : 'banco', enumerable: true, configurable: true});
Object.defineProperty(PAI, 'corrigir', {get: () => papel() === 'admin' ? 'avaliacoes' : 'correcao', enumerable: true, configurable: true});
Object.defineProperty(PAI, 'correcao', {get: () => papel() === 'admin' ? 'avaliacoes' : 'correcao', enumerable: true, configurable: true});

/* ---------- Pendências: cada uma para quem resolve ---------- */
function avPendFila() {
  return filaCorrecao(minhasOfertasIds()).filter(f => f.total).map(f => {
    const dias = difDias(f.av.fim.slice(0, 10), HOJE), o = of(f.av.of);
    if (!f.faltam.length) return {nivel: 'atencao', titulo: `${f.av.titulo}: notas prontas para liberar`, txt: `${o.nome} · tudo corrigido. Os alunos esperam a nota.`, link: `#/respostas/${f.av.id}`, acao: 'Liberar notas'};
    return {nivel: dias > 7 ? 'erro' : 'atencao', titulo: `${f.av.titulo}: ${plural(f.faltam.length, 'resposta para corrigir', 'respostas para corrigir')}`, txt: `${o.nome} · encerrou ${dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`}`, link: `#/corrigir/${f.av.id}/${avPendentes(f.av)[0]}`, acao: 'Corrigir'};
  });
}
PENDENCIAS.prof.push(avPendFila);
PENDENCIAS.monitor.push(avPendFila);
PENDENCIAS.prof.push(() => {
  const amanha = somaDias(HOJE, 1), v = S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of)), out = [];
  for (const a of v.filter(x => situacao(x) === 'agendada' && x.ini.slice(0, 10) === amanha && (x.modo === 'pdf' ? !x.pdf : !x.itens.length)))
    out.push({nivel: 'erro', titulo: `${a.titulo} abre amanhã ${a.modo === 'pdf' ? 'sem o PDF' : 'sem questões'}`, txt: `${of(a.of).nome} · ${quandoDT(a.ini).toLowerCase()}`, link: `#/montar/${a.id}`, acao: a.modo === 'pdf' ? 'Enviar o PDF' : 'Pôr as questões'});
  for (const a of v.filter(x => situacao(x) === 'rascunho' && avFalta(x).length))
    out.push({nivel: 'neutro', titulo: `${a.titulo || 'Prova sem título'} está em preparação`, txt: `${of(a.of).nome} · ${avFalta(a)[0]}`, link: `#/montar/${a.id}`, acao: 'Continuar'});
  return out;
});
PENDENCIAS.admin.push(() => S.pedidos.filter(p => p.status === 'pendente').map(p => ({nivel: 'atencao', titulo: `${nomeDe(p.por)} pede ${p.tipo === 'Remoção' ? 'a remoção' : 'a edição'} de uma questão`, txt: `${S.questoes[p.q]?.area || ''} · ${quando(p.em).toLowerCase()}`, link: `#/pedido/${p.id}`, acao: 'Decidir'})));

/* ---------- Busca rápida: questões, provas em preparação (monitor) e pedidos ---------- */
BUSCA_FONTES.push(() => {
  if (papel() === 'aluno' || !S.sessao) return [];
  const v = Object.entries(S.questoes).filter(([, q]) => !q.excluida).map(([id, q]) => ({t: avCurto(q.txt, 70), sub: `${q.area} · ${q.assunto}`, ir: `#/questao/${id}`, tipo: 'Questão'}));
  if (papel() === 'monitor') v.push(...S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && avPreparando(a)).map(a => ({t: a.titulo, sub: `${TIPO[a.tipo]} · ${of(a.of).nome} · prévia`, ir: `#/previa/${a.id}`, tipo: 'Prova'})));
  v.push(...S.avaliacoes.filter(a => minhasOfertasIds().includes(a.of) && ['correcao', 'liberada'].includes(situacao(a)) && a.modo !== 'pdf').map(a => ({t: `Estatísticas: ${a.titulo}`, sub: of(a.of).nome, ir: `#/estatisticas/${a.id}`, tipo: 'Estatísticas'})));
  if (papel() !== 'monitor') v.push(...avMeusPedidos().map(p => ({t: `Pedido de ${p.tipo.toLowerCase()} de ${nomeDe(p.por)}`, sub: S.questoes[p.q]?.area || '', ir: `#/pedido/${p.id}`, tipo: 'Pedido'})));
  return v;
});

/* ---------- Mapa de telas ---------- */
const avSemEntrega = (ids, ofId) => () => {
  for (const id of ids) { const a = alunosDa(ofId).find(p => !S.respostas[id]?.[p.id]); if (a) return `corrigir/${id}/${a.id}`; }
  return `corrigir/${ids[0]}/lucas`;
};
const avPrimeiroPendente = id => () => `corrigir/${id}/${avPendentes(aval(id))[0] || 'lucas'}`;
MAPA.push({grupo: 'Avaliações: Helena, professora (Álgebra e Combinatória)', quem: ['helena', 'prof'], telas: [
  ['avaliacoes', 'Provas e listas: todas'], ['avaliacoes/preparar', 'Provas: em preparação'], ['avaliacoes/abertas', 'Provas: abertas'], ['avaliacoes/correcao', 'Provas: em correção'], ['avaliacoes/encerradas', 'Provas: encerradas'],
  ['nova-prova', 'Nova prova: passos 1 e 2'], ['nova-prova/com', 'Nova prova já em Combinatória'],
  ['montar/alg-s2', 'Montar: em preparação, incompleta'], ['montar/com-s1', 'Montar: agendada para amanhã sem questões'], ['montar/alg-l3', 'Montar: aberta (prazo e anular)'], ['montar/alg-l1', 'Montar: já fechou'],
  ['previa/alg-l3', 'Prévia: questão por questão'], ['previa/alg-l3/3', 'Prévia: última questão'], ['previa/alg-s2', 'Prévia: página inteira'],
  ['respostas/alg-l2', 'Respostas: em correção'], ['respostas/alg-l2/corrigir', 'Respostas: só quem falta corrigir'], ['respostas/alg-l2/faltou', 'Respostas: quem não entregou'], ['respostas/alg-l3', 'Respostas: prova aberta'], ['respostas/alg-l1', 'Respostas: notas liberadas'],
  [avPrimeiroPendente('alg-l2'), 'Corrigir o aluno inteiro'], [avSemEntrega(['alg-l2', 'alg-l1', 'alg-s1', 'com-l2'], 'alg'), 'Corrigir: aluno sem entrega'], ['corrigir/alg-l3/clara', 'Corrigir: prova ainda aberta'],
  ['estatisticas/alg-s1', 'Estatísticas: simulado'], ['estatisticas/com-l2', 'Estatísticas: ainda em correção'], ['correcao', 'Correção: a fila'],
  ['banco', 'Banco de questões'], ['banco/algebra', 'Banco: aba Álgebra'], ['questao/A3', 'Questão dela (dissertativa)'], ['questao/A3/editar', 'Editar a questão'], ['questao/G1/editar', 'Pedir mudança (questão de outro)'], ['nova-questao', 'Nova questão'], ['nova-questao/alg-s2', 'Nova questão para a prova'],
  ['pedidos', 'Meus pedidos: esperando (vazio)'], ['pedidos/respondidos', 'Meus pedidos: respondidos'], ['pedido/pd4', 'Pedido recusado'],
]});
MAPA.push({grupo: 'Avaliações: Júlia, monitora de Álgebra', quem: ['julia', 'monitor'], telas: [
  ['correcao', 'Correção: a fila da monitora'], [avPrimeiroPendente('alg-l2'), 'Corrigir com a lista ao lado'], ['respostas/alg-l2', 'Respostas da Lista 2'], ['avaliacoes', 'Provas e listas (sem criar)'], ['previa/alg-s2', 'Prévia de prova em preparação'], ['banco', 'Banco (só consulta)'], ['questao/A1', 'Questão objetiva'],
]});
MAPA.push({grupo: 'Avaliações: Paulo, professor de Geometria (prova em PDF)', quem: ['paulo', 'prof'], telas: [
  ['montar/geo-l3', 'Montar: PDF sem arquivo'], ['montar/geo-s2', 'Montar: agendada, com horários especiais'], ['respostas/geo-l2', 'Respostas: prova em PDF'], [avPrimeiroPendente('geo-l2'), 'Corrigir PDF: nota de 0 a 100'], [avSemEntrega(['geo-l2', 'geo-s1'], 'geo'), 'PDF: aluno sem entrega'], ['previa/geo-l2', 'Prévia: prova em PDF'], ['estatisticas/geo-s1', 'Estatísticas de prova em PDF'],
]});
MAPA.push({grupo: 'Avaliações: Renato, professor (fila vazia)', quem: ['renato', 'prof'], telas: [['correcao', 'Correção: nada para corrigir'], ['avaliacoes/correcao', 'Provas: em correção vazia'], ['respostas/tn-s1', 'Respostas: notas liberadas'], ['estatisticas/tn-s1', 'Estatísticas: Teoria dos Números'], ['montar/tn-l2', 'Montar: agendada, questão por questão']]});
MAPA.push({grupo: 'Avaliações: Paulo, coordenação do PETI 3 Regular', quem: ['paulo', 'coord'], telas: [['avaliacoes', 'Provas da trilha'], ['correcao', 'Correção: com o monitor de cada prova'], ['respostas/ger-1', 'Respostas: simulado geral'], ['estatisticas/ger-1', 'Estatísticas: simulado geral']]});
MAPA.push({grupo: 'Avaliações: Sônia, administração', quem: ['sonia', 'admin'], telas: [
  ['avaliacoes', 'Provas de todas as trilhas'], ['pedidos', 'Pedidos de questão: esperando'], ['pedidos/respondidos', 'Pedidos: respondidos'], ['pedido/pd1', 'Pedido de edição'], ['pedido/pd2', 'Pedido de remoção'],
  ['banco/combinatoria', 'Banco: aba Combinatória'], ['questao/C1', 'Questão com pedido'], ['correcao', 'Correção: todas as trilhas'],
]});

MAPA.push({grupo: 'Prova em PDF: o aluno resolve', quem: ['lucas', 'aluno'], telas: [['prova/geo-l3', 'Aluno: lê o PDF e manda as fotos'], ['avaliacoes', 'Aluno: Provas e listas (aba Todas)']]});
MAPA.push({grupo: 'Prova em PDF: professor e correção', quem: ['paulo', 'prof'], telas: [['montar/geo-l3', 'Professor: o PDF da prova no visualizador'], ['respostas/geo-l3', 'Respostas recebidas'], ['corrigir/geo-l3/ana', 'Corrigir a resolução no visualizador']]});
