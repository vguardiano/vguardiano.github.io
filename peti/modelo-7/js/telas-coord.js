/* Olimpo · protótipo 7 · área Coordenação (o "professor de trilha") e as telas comuns da gestão.
   Início, alunos, ficha completa, acompanhamento (casos), equipe, substituições, notas, olimpíadas,
   certificados, mensagens com "Li e entendi", contato com as famílias e relatórios.
   Regras: CONVENCOES.md. Todo nome global aqui começa com "co". */

/* ---------- Dados a mais, só desta área ---------- */
EXTRAS.push(s => {
  /* Frequência final de quem fez uma trilha que já acabou, quando ficou abaixo do mínimo. */
  s.coFreqEnc = {ver: {otavio: 70}};
  const k1 = (s.casos || []).find(c => c.id === 'k1'); if (k1) k1.feitos = [1];
  const k3 = (s.casos || []).find(c => c.id === 'k3'); if (k3) k3.feitos = [0];
  if (s.pessoas.joao) s.pessoas.joao.observacoes = 'Prefere receber o material antes da aula para ler com calma.';
});

/* ---------- Contas da área ---------- */
const coPor = (a, b) => a.nome.localeCompare(b.nome);
/* Trilhas que a tela mostra: as de quem coordena (ou todas, no admin), filtradas pelo seletor. */
const coTs = () => { const v = minhasTrilhas(); return S.ui.trilha && v.includes(S.ui.trilha) ? [S.ui.trilha] : v; };
const coT1 = () => { const v = minhasTrilhas(); return v.includes(S.ui.trilha) ? S.ui.trilha : v[0]; };
const coTNome = t => S.trilhas[t]?.nome || '';
function coSelTrilha({todas = true} = {}) {
  const v = minhasTrilhas(); if (v.length < 2) return '';
  const atual = v.includes(S.ui.trilha) ? S.ui.trilha : todas ? '' : v[0];
  return campo('Trilha', `<select data-muda="trilha">${todas ? `<option value="">${papel() === 'admin' ? 'Todas as trilhas' : 'Todas as minhas trilhas'}</option>` : ''}${v.map(t => `<option value="${t}" ${t === atual ? 'selected' : ''}>${esc(coTNome(t))}</option>`).join('')}</select>`);
}
const coAlunos = (ts = coTs()) => ts.flatMap(alunosDaTrilha).sort(coPor);
const coOfs = (ts = coTs()) => Object.values(S.ofertas).filter(o => !o.encerrada && ts.includes(o.trilha));
const coOfsAluno = id => Object.values(S.ofertas).filter(o => !o.encerrada && o.trilha === S.pessoas[id]?.trilha);
const coMedia = id => { const v = coOfsAluno(id).map(o => media(id, o.id)).filter(x => x != null); return v.length ? soma(v, x => x) / v.length : null; };
const coRiscoEm = id => coOfsAluno(id).filter(o => emAlerta(id, o.id));
const coEmRisco = id => coRiscoEm(id).length > 0;
const coNotaMin = () => S.config?.notaMin ?? 6;
const coCasos = () => (S.casos || []).filter(c => papel() === 'admin' || minhasTrilhas().includes(S.pessoas[c.aluno]?.trilha));
const coCasoAberto = id => (S.casos || []).find(c => c.aluno === id && c.status !== 'encerrado');
const coEquipeIds = (ts = minhasTrilhas()) => unico(coOfs(ts).flatMap(o => [o.prof, o.monitor]).filter(Boolean));
/* A coordenação abre a ficha dos alunos das suas trilhas e de quem trabalha nelas. Quem é aluno de outra
   trilha e monitor aqui (Júlia) aparece só com a parte da equipe. */
const coPodeVerFicha = p => !!p && (podeAbrirFicha(p) || (papel() === 'coord' && coEquipeIds().includes(p.id)));
const coNome = id => `<span class="nome-pessoa">${retrato(id)}<span>${esc(nomeDe(id))}</span></span>`;
const coCopiar = (v, rot) => v ? `<span class="linha-p"><span class="numero">${esc(v)}</span>${btn(`<span class="so-leitor">Copiar ${rot}</span>`, {ac: 'co-copiar', dados: {v}, peq: true, icone: 'copiar', titulo: `Copiar ${rot}`})}</span>` : selo('Não informado', 'atencao');
const coFalta = t => selo(`Falta ${t}`, 'atencao');
const coNota = n => n == null ? '—' : n < coNotaMin() ? `<strong>${nota10(n)}</strong> <span class="so-leitor">(abaixo de ${coNotaMin()})</span>${selo('baixa', 'erro')}` : nota10(n);
const coDiasAte = iso => difDias(HOJE, iso);
const coSemTema = o => aulasDa(o.id).filter(a => !a.tema && !a.cancelada && !aulaPassou(a) && coDiasAte(a.data) <= 7);
const coAtrasadas = ids => filaCorrecao(ids).filter(f => f.faltam.length && difDias(f.av.fim.slice(0, 10), HOJE) > 7);
const coQuemVe = c => { const t = S.pessoas[c.aluno]?.trilha, co = S.trilhas[t]?.coord; return `Só ${co ? `${esc(nomeDe(co))} (coordenação do ${esc(coTNome(t))})` : `a coordenação do ${esc(coTNome(t))}`} e a administração veem. Professores, monitores, o aluno e a família não veem.`; };
const coCab = (t, op) => cab(t, op);
const coImprimeTopo = t => `<p class="impressao-so rotulo">${esc(S.config?.instituicao || 'NES')} · ${esc(S.config?.programa || 'PETI 2027')} · ${esc(t)} · impresso em ${dma(HOJE)}</p>`;
const coSitOlimp = o => o.resultado ? ['Resultado lançado', 'ok'] : o.data < HOJE ? ['Falta o resultado', 'atencao'] : o.inscricaoAte >= HOJE ? ['Inscrições abertas', 'ok'] : ['Inscrições fechadas', ''];
const coOlimps = () => (S.olimpiadas || []).filter(o => papel() === 'admin' || o.trilhas.some(t => minhasTrilhas().includes(t))).sort((a, b) => a.data.localeCompare(b.data));
const coInscritos = o => Object.keys(o.inscritos || {}).filter(a => S.pessoas[a] && (papel() === 'admin' || minhasTrilhas().includes(S.pessoas[a].trilha))).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b)));
const coSemAutorizacao = o => o.autorizacao ? coInscritos(o).filter(a => !o.inscritos[a].autorizado) : [];
const coMensagens = () => S.avisos.filter(a => a.trilha && minhasTrilhas().includes(a.trilha)).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
const coFamilias = () => (S.familias || []).filter(f => minhasTrilhas().includes(f.trilha)).sort((a, b) => b.data.localeCompare(a.data));
const coVolta = (href, txt) => btn(txt, {href, icone: 'volta'});
const coNaoAchou = (titulo, txt, href, volta) => `${coCab(titulo, {sub: txt})}<div class="acoes">${btn(volta, {href, tipo: 'principal'})}</div>`;

/* ---------- O que a coordenação precisa resolver (aparece no início) ---------- */
PENDENCIAS.coord.push(() => {
  const ts = minhasTrilhas(), os = coOfs(ts), ids = os.map(o => o.id), v = [];
  const risco = unico(alertas(os).map(x => x.aluno)), sem = risco.filter(a => !coCasoAberto(a));
  if (sem.length) v.push({nivel: 'erro', titulo: `${plural(sem.length, 'aluno', 'alunos')} abaixo de ${FREQ_MIN()}% de frequência sem acompanhamento`, nomes: sem.slice(0, 4).map(a => [nomeDe(a), `#/pessoa/${a}`]), link: '#/alunos/risco', acao: 'Ver os alunos'});
  for (const c of coCasos().filter(c => c.status !== 'encerrado' && c.retorno <= HOJE)) v.push({nivel: c.retorno < HOJE ? 'erro' : 'atencao', titulo: `Retorno ${c.retorno < HOJE ? 'vencido' : 'marcado para hoje'}: ${nomeDe(c.aluno)}`, txt: `${c.motivo} · retorno ${dm(c.retorno)}`, link: `#/caso/${c.id}`, acao: 'Abrir o caso'});
  const js = justsPendentes(os).filter(f => difDias(f.just.em, HOJE) > 3);
  if (js.length) v.push({nivel: 'atencao', titulo: `${plural(js.length, 'justificativa espera', 'justificativas esperam')} resposta há mais de 3 dias`, txt: `A mais antiga é de ${dm(js[0].just.em)}. Professor ou coordenação pode responder.`, nomes: js.slice(0, 4).map(f => [nomeDe(f.aluno), `#/pessoa/${f.aluno}/notas`]), link: '#/justificativas', acao: 'Responder'});
  for (const s of (S.substituicoes || []).filter(x => x.status === 'aberta' && ts.includes(x.trilha))) { const a = S.aulas[s.aula]; if (!a) continue; v.push({nivel: coDiasAte(a.data) <= 7 ? 'erro' : 'atencao', titulo: `Falta quem dê a aula de ${of(a.of).nome}: ${quando(a.data, a.ini).toLowerCase()}`, txt: `Pedido de ${nomeDe(s.pedidoPor)}: ${s.motivo}`, link: '#/substituicoes', acao: 'Escolher quem dá'}); }
  for (const o of os.filter(o => !o.prof)) v.push({nivel: 'erro', titulo: `${o.nome} (${coTNome(o.trilha)}) está sem professor`, link: '#/equipe', acao: 'Ver a equipe'});
  for (const o of os) { const st = coSemTema(o); if (st.length && o.prof) v.push({nivel: 'atencao', titulo: `${nomeDe(o.prof)}: ${plural(st.length, 'aula sem tema', 'aulas sem tema')} nos próximos 7 dias`, txt: `${o.nome} · ${quando(st[0].data, st[0].ini)}`, link: `#/pessoa/${o.prof}/disciplinas`, acao: 'Ver as aulas'}); }
  for (const f of coAtrasadas(ids)) { const o = of(f.av.of); v.push({nivel: 'atencao', titulo: `Correção atrasada: ${f.av.titulo}`, txt: `${o.nome} · ${plural(f.faltam.length, 'entrega', 'entregas')} sem nota · encerrou há ${difDias(f.av.fim.slice(0, 10), HOJE)} dias · ${nomeDe(o.monitor || o.prof)}`, link: '#/correcao', acao: 'Ver a correção'}); }
  for (const o of coOlimps().filter(o => o.inscricaoAte >= HOJE && coDiasAte(o.inscricaoAte) <= 3)) v.push({nivel: 'atencao', titulo: `Inscrição na ${o.nome} fecha ${quando(o.inscricaoAte).toLowerCase()}`, txt: `${plural(coInscritos(o).length, 'aluno inscrito', 'alunos inscritos')} das suas trilhas`, link: `#/olimpiada/${o.id}`, acao: 'Ver os inscritos'});
  for (const o of coOlimps().filter(o => o.data >= HOJE)) { const f = coSemAutorizacao(o); if (f.length) v.push({nivel: 'atencao', titulo: `${plural(f.length, 'autorização falta', 'autorizações faltam')} para a ${o.nome}`, nomes: f.slice(0, 4).map(a => [nomeDe(a), `#/pessoa/${a}`]), link: `#/olimpiada/${o.id}/autorizacoes`, acao: 'Cobrar a família'}); }
  const inc = fichasIncompletas().filter(p => ts.includes(p.trilha));
  if (inc.length) v.push({nivel: 'neutro', titulo: `${plural(inc.length, 'ficha incompleta', 'fichas incompletas')}`, nomes: inc.slice(0, 4).map(p => [p.nome, `#/pessoa/${p.id}/dados`]), link: '#/alunos/incompleta', acao: 'Completar'});
  return v;
});

/* ---------- Início da coordenação ---------- */
tela('coord', 'inicio', 'Início', () => {
  const ts = minhasTrilhas(), os = coOfs(ts), p = pendencias(), al = coAlunos(ts);
  const titulo = `Boa tarde, ${esc(primeiroNome(euId()))}`;
  if (!ts.length) return `${coCab(titulo)}${vazio('Você ainda não coordena uma trilha ativa', 'A administração escolhe quem coordena cada trilha. Fale com ela se isso estiver errado.')}`;
  const risco = al.filter(a => coEmRisco(a.id)).length, ms = al.map(a => coMedia(a.id)).filter(x => x != null);
  const freq = os.length ? Math.round(soma(os, o => freqOferta(o.id)) / os.length) : 100;
  const abertos = coCasos().filter(c => c.status !== 'encerrado').length;
  return `<div class="pilha-g">${coCab(titulo, {sub: `Coordenação do ${esc(ts.map(coTNome).join(' e '))} · ${plural(p.length, 'pendência', 'pendências')}`, acoes: btn('Enviar mensagem aos alunos', {href: '#/nova-mensagem', tipo: 'principal', icone: 'recado'})})}
  ${secao('O que precisa de você', listaPend(p, {vazioTxt: 'Nenhum aluno em risco sem acompanhamento, nenhuma aula sem professor.'}))}
  ${secao(ts.length > 1 ? 'As trilhas em números' : 'A trilha em números', numeros([{valor: al.length, rotulo: 'Alunos', href: '#/alunos'}, {valor: `${freq}%`, rotulo: 'Frequência média', href: '#/relatorio/frequencia'}, {valor: risco, rotulo: `Abaixo de ${FREQ_MIN()}%`, href: '#/alunos/risco'}, {valor: nota10(ms.length ? soma(ms, x => x) / ms.length : null), rotulo: 'Média geral', href: '#/notas'}]))}
  ${secao('Disciplinas', tabela(['Disciplina', 'Professor', 'Próxima aula', ['Frequência'], ['Média'], ['Para corrigir']], os.map(o => { const a = proximaAula(o.id), c = soma(filaCorrecao([o.id]), x => x.faltam.length); return {ir: `#/disciplina/${o.id}`, c: [`${esc(o.nome)}${ts.length > 1 ? ` <span class="menor texto-suave">· ${esc(coTNome(o.trilha))}</span>` : ''}`, pessoa(o.prof), a ? `${quando(a.data, a.ini)}${a.tema ? '' : ' ' + selo('sem tema', 'atencao')}` : '—', `${freqOferta(o.id)}%`, nota10(mediaOferta(o.id)), c]}; })))}
  ${secao('Atalhos', `<div class="grade-3">${cartaoLink({ir: '#/acompanhamento', titulo: 'Acompanhamento', txt: `${plural(abertos, 'caso aberto', 'casos abertos')}. Plano, contatos com a família e retorno.`})}${cartaoLink({ir: '#/olimpiadas', titulo: 'Olimpíadas', txt: `${plural(coOlimps().filter(o => o.data >= HOJE).length, 'olimpíada marcada', 'olimpíadas marcadas')}. Inscrições e autorizações.`})}${cartaoLink({ir: '#/familias', titulo: 'Contato com as famílias', txt: 'Reuniões, recados e telefones dos responsáveis.'})}${cartaoLink({ir: '#/substituicoes', titulo: 'Substituições', txt: `${plural((S.substituicoes || []).filter(x => x.status === 'aberta' && ts.includes(x.trilha)).length, 'pedido aberto', 'pedidos abertos')}.`})}${cartaoLink({ir: '#/relatorios', titulo: 'Relatórios', txt: 'Frequência, alunos em risco, notas e olimpíadas, prontos para imprimir.'})}${cartaoLink({ir: '#/certificados', titulo: 'Certificados', txt: 'Quem terminou uma trilha com frequência suficiente.'})}</div>`)}</div>`;
});

/* ---------- Alunos ---------- */
const CO_FILTROS = [['', 'Todos'], ['risco', 'Em risco'], ['incompleta', 'Ficha incompleta'], ['sabatista', 'Sabatistas'], ['especial', 'Condição especial'], ['acompanhamento', 'Em acompanhamento']];
const coFiltra = (f, p) => f === 'risco' ? coEmRisco(p.id) : f === 'incompleta' ? camposFaltando(p).length > 0 : f === 'sabatista' ? p.sabatista : f === 'especial' ? !!p.especial : f === 'acompanhamento' ? !!coCasoAberto(p.id) : true;
const coSelosAluno = p => [coEmRisco(p.id) && selo('Em risco', 'erro'), coCasoAberto(p.id) && selo('Em acompanhamento', 'destaque'), camposFaltando(p).length && selo('Ficha incompleta', 'atencao'), p.sabatista && selo('Sabatista'), p.especial && selo('Condição especial')].filter(Boolean).join(' ');
tela('coord', 'alunos', 'Alunos', ([f = '']) => {
  const todos = coAlunos(), v = todos.filter(p => coFiltra(f, p)), varias = coTs().length > 1;
  return `<div class="pilha">${coCab('Alunos', {sub: `${plural(todos.length, 'aluno', 'alunos')} em ${esc(coTs().map(coTNome).join(' e '))}. Clique na linha para abrir a ficha.`, acoes: btn('Acompanhar um aluno', {href: '#/novo-caso', icone: 'coracao'})})}
  ${abas('#/alunos', CO_FILTROS.map(([id, t]) => [id, t, id ? todos.filter(p => coFiltra(id, p)).length : todos.length]), f)}
  <div class="filtros-linha">${buscador('Buscar por nome, escola ou responsável')}${coSelTrilha()}</div>
  ${tabela(['Aluno', ...(varias ? ['Trilha'] : []), 'Escola', 'Responsável', ['Frequência'], ['Média'], 'Situação'], v.map(p => ({busca: `${p.nome} ${p.escola} ${p.respNome}`, ir: `#/pessoa/${p.id}`, c: [coNome(p.id), ...(varias ? [esc(coTNome(p.trilha))] : []), esc(p.escola) || coFalta('escola'), `${esc(p.respNome)}<br><span class="menor texto-suave">${esc(p.respTel) || 'sem telefone'}</span>`, `${freqGeral(p.id)}%`, coNota(coMedia(p.id)), coSelosAluno(p)]})), {vazioTxt: f ? 'Nenhum aluno com este filtro. Bom sinal.' : 'Nenhum aluno nesta trilha.'})}${semResultado('Nenhum aluno com esse nome.')}</div>`;
});

/* ---------- Ficha da pessoa (coordenação e administração) ---------- */
const CO_SECOES = {
  pessoais: ['Dados pessoais', [['nome', 'Nome completo'], ['nasc', 'Data de nascimento', 'date'], ['cpf', 'CPF'], ['tel', 'Telefone do aluno', 'tel'], ['email', 'E-mail', 'email']]],
  escola: ['Escola', [['escola', 'Nome da escola'], ['rede', 'Rede', ['Pública estadual', 'Pública municipal', 'Pública federal', 'Particular']], ['serie', 'Série']]],
  endereco: ['Endereço', [['rua', 'Rua e número'], ['bairro', 'Bairro'], ['cidade', 'Cidade'], ['cep', 'CEP']]],
  responsavel: ['Responsável', [['respNome', 'Nome'], ['respPar', 'Parentesco', ['Mãe', 'Pai', 'Avó', 'Avô', 'Responsável legal']], ['respTel', 'Telefone', 'tel'], ['respEmail', 'E-mail', 'email']]],
  emergencia: ['Contato de emergência', [['emergNome', 'Nome'], ['emergTel', 'Telefone', 'tel']]],
  cuidados: ['Cuidados e autorizações', [['saude', 'Saúde (alergias, remédios, cuidados)', 'area'], ['sabatista', 'Guarda o sábado (sabatista)', 'check'], ['especial', 'Condição especial e adaptação combinada', 'area'], ['imagem', 'O responsável autoriza o uso de imagem', 'check'], ['termo', 'Termo de participação assinado pelo responsável', 'check'], ['ingresso', 'Data de ingresso', 'date'], ['observacoes', 'Observações', 'area']]],
  equipe: ['Dados', [['nome', 'Nome completo'], ['nasc', 'Data de nascimento', 'date'], ['cpf', 'CPF'], ['tel', 'Telefone', 'tel'], ['email', 'E-mail', 'email'], ['formacao', 'Formação'], ['rua', 'Rua e número'], ['bairro', 'Bairro'], ['cidade', 'Cidade']]],
};
const CO_SEC_DO_CAMPO = {cpf: 'pessoais', escola: 'escola', respTel: 'responsavel', termo: 'cuidados'};
const coFaltaKeys = p => ['cpf', 'escola', 'respTel', 'termo'].filter(c => !p[c]);
const coControle = (p, [k, r, t]) => Array.isArray(t) ? campo(r, escolha(k, t.map(x => [x, x]), p[k])) : t === 'area' ? campo(r, area(k, p[k] || '', 3)) : t === 'check' ? marcar(k, r, !!p[k]) : campo(r, entrada(k, p[k] || '', t || 'text'));
const coEditar = (id, sec) => btn('Editar', {ac: 'co-editar-ficha', dados: {id, sec}, peq: true, icone: 'caneta', titulo: `Editar ${CO_SECOES[sec][0].toLowerCase()}`});
const coCartaoDados = (id, sec, pares) => `<section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">${CO_SECOES[sec][0]}</h2>${coEditar(id, sec)}</div>${definicoes(pares)}</section>`;
const coCaminhoFicha = p => papel() === 'admin' ? [['#/pessoas', 'Pessoas'], [null, p.nome]] : p.trilha && podeAbrirFicha(p) ? [['#/alunos', 'Alunos'], [null, p.nome]] : [['#/equipe', 'Professores e monitores'], [null, p.nome]];
const coAcoesAdmin = p => papel() !== 'admin' ? '' : `${btn('Perfis de acesso', {ac: 'co-perfis', dados: {id: p.id}, icone: 'chave'})}${btn(p.ativo ? 'Desativar' : 'Reativar', {ac: 'co-ativar', dados: {id: p.id}, tipo: p.ativo ? 'perigo' : 'sec'})}`;

function coFichaAluno(p, aba) {
  const id = p.id, os = coOfsAluno(id), risco = coRiscoEm(id), faltaK = coFaltaKeys(p), caso = coCasoAberto(id), casos = (S.casos || []).filter(c => c.aluno === id);
  const faltas = S.faltas.filter(f => f.aluno === id && os.some(o => o.id === S.aulas[f.aula]?.of)).sort((a, b) => S.aulas[b.aula].data.localeCompare(S.aulas[a.aula].data));
  const sub = [trilhaNome(p.trilha), p.nasc ? `${idade(p.nasc)} anos` : '', p.serie, p.papeis.length > 1 ? `também ${p.papeis.filter(x => x !== 'aluno').map(x => PAPEL_CURTO[x].toLowerCase()).join(' e ')}` : ''].filter(Boolean).map(esc).join(' · ') + (p.ativo ? '' : ' ' + selo('Desativado', 'erro'));
  const acoes = `${caso ? btn('Ver o acompanhamento', {href: `#/caso/${caso.id}`, icone: 'coracao'}) : btn('Acompanhar', {href: `#/novo-caso/${id}`, tipo: 'principal', icone: 'coracao'})}${btn('Falar com a família', {ac: 'co-contatar', dados: {id}, tipo: caso ? 'principal' : 'sec', icone: 'telefone'})}${coAcoesAdmin(p)}`;
  const avisos = [risco.length ? aviso('erro', `<strong>Frequência abaixo de ${FREQ_MIN()}%</strong> em ${risco.map(o => `${esc(o.nome)} (${frequencia(id, o.id).pct}%)`).join(', ')}. ${caso ? 'O aluno está em acompanhamento.' : 'Ainda não há acompanhamento aberto.'}`) : '', faltaK.length ? aviso('atencao', `<div class="linha-entre"><span><strong>Ficha incompleta.</strong> Falta: ${camposFaltando(p).join(', ')}.</span>${btn('Completar agora', {ac: 'co-editar-ficha', dados: {id, sec: CO_SEC_DO_CAMPO[faltaK[0]]}, peq: true})}</div>`) : ''].join('');
  const fr = os.map(o => ({o, f: frequencia(id, o.id), m: media(id, o.id)}));
  const T = {
    resumo: () => `<div class="lado"><div class="pilha-g">
      ${numeros([{valor: `${freqGeral(id)}%`, rotulo: 'Frequência geral', href: `#/pessoa/${id}/notas`}, {valor: nota10(coMedia(id)), rotulo: 'Média geral', href: `#/pessoa/${id}/notas`}, {valor: faltas.length, rotulo: 'Faltas no ano', href: `#/pessoa/${id}/notas`}, {valor: casos.filter(c => c.status !== 'encerrado').length, rotulo: 'Casos abertos', href: `#/pessoa/${id}/acompanhamento`}])}
      ${secao('Disciplinas', tabela(['Disciplina', 'Professor', 'Frequência', ['Média']], fr.map(({o, f, m}) => ({ir: `#/disciplina/${o.id}`, c: [esc(o.nome), pessoa(o.prof), barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`}), coNota(m)]}))))}
      ${p.saude || p.sabatista || p.especial ? secao('Cuidados', `<div class="pilha">${p.saude ? aviso('atencao', `<strong>Saúde:</strong> ${esc(p.saude)}`) : ''}${p.sabatista ? aviso('', '<strong>Sabatista:</strong> guarda o sábado. Prova de sexta à noite ou de sábado só depois do pôr do sol, com prazo especial.') : ''}${p.especial ? aviso('', `<strong>Condição especial:</strong> ${esc(p.especial)}`) : ''}</div>`) : ''}
      ${secao('Olimpíadas', listaItens((S.olimpiadas || []).filter(o => o.inscritos?.[id]).map(o => ({titulo: esc(o.nome), txt: `${dma(o.data)} · ${o.resultado?.[id] ? esc(o.resultado[id]) : o.autorizacao && !o.inscritos[id].autorizado ? 'falta a autorização do responsável' : 'inscrito'}`, ir: `#/olimpiada/${o.id}`, lado: o.resultado?.[id] ? selo(esc(o.resultado[id]), 'ok') : o.autorizacao && !o.inscritos[id].autorizado ? selo('Sem autorização', 'atencao') : ''})), {vazioTxt: 'Não está inscrito em nenhuma olimpíada.'}))}
    </div><aside class="cartao pilha"><h2 class="titulo-3">Contato rápido</h2>${definicoes([['Aluno', coCopiar(p.tel, 'o telefone do aluno')], [`${esc(p.respPar || 'Responsável')}`, `${esc(p.respNome)}<br>${coCopiar(p.respTel, 'o telefone do responsável')}`], ['Emergência', `${esc(p.emergNome)}<br>${coCopiar(p.emergTel, 'o telefone de emergência')}`]])}<p class="menor">${link('Ver todos os dados', `#/pessoa/${id}/dados`)}</p></aside></div>`,
    dados: () => `<div class="pilha">${aviso('', `<strong>Dados pessoais de ${p.nasc && idade(p.nasc) < 18 ? 'um menor de idade' : 'um aluno'}.</strong> Use só para cuidar do aluno e falar com a família. Cada consulta fica no Registro de ações (LGPD).`)}
      <div class="grade-2">
      ${coCartaoDados(id, 'pessoais', [['Nome', esc(p.nome)], ['Nascimento', p.nasc ? `${dma(p.nasc)} (${idade(p.nasc)} anos)` : coFalta('data')], ['CPF', p.cpf ? `<span class="numero">${esc(p.cpf)}</span>` : coFalta('CPF')], ['Telefone', coCopiar(p.tel, 'o telefone do aluno')], ['E-mail', esc(p.email)]])}
      ${coCartaoDados(id, 'escola', [['Escola', esc(p.escola) || coFalta('escola')], ['Rede', esc(p.rede)], ['Série', esc(p.serie)]])}
      ${coCartaoDados(id, 'endereco', [['Rua', esc(p.rua)], ['Bairro', esc(p.bairro)], ['Cidade', esc(p.cidade)], ['CEP', esc(p.cep)]])}
      ${coCartaoDados(id, 'responsavel', [['Nome', esc(p.respNome)], ['Parentesco', esc(p.respPar)], ['Telefone', coCopiar(p.respTel, 'o telefone do responsável')], ['E-mail', esc(p.respEmail)]])}
      ${coCartaoDados(id, 'emergencia', [['Nome', esc(p.emergNome)], ['Telefone', coCopiar(p.emergTel, 'o telefone de emergência')]])}
      ${coCartaoDados(id, 'cuidados', [['Saúde', esc(p.saude) || 'Nada informado'], ['Sabatista', p.sabatista ? 'Sim: provas de sexta à noite e de sábado com horário especial' : 'Não'], ['Condição especial', esc(p.especial) || 'Não'], ['Uso de imagem', p.imagem ? 'Autorizado' : 'Não autorizado'], ['Termo assinado', p.termo ? 'Sim' : coFalta('o termo')], ['Ingresso', dma(p.ingresso)], ['Observações', esc(p.observacoes || '')]])}
      </div></div>`,
    notas: () => `<div class="pilha-g">${secao('Frequência e média por disciplina', tabela(['Disciplina', 'Frequência', ['Faltas'], ['Abonadas'], ['Média']], fr.map(({o, f, m}) => ({ir: `#/disciplina/${o.id}`, c: [esc(o.nome), barraFreq(f.pct, {rotulo: `Frequência em ${o.nome}`}), f.perdeu, f.abonadas, coNota(m)]}))))}
      ${secao('Provas e listas', tabela(['Prova ou lista', 'Disciplina', 'Data', 'Situação', ['Nota']], S.avaliacoes.filter(a => (os.some(o => o.id === a.of) || (a.of === 'ger' && p.trilha === 'p3r')) && ['liberada', 'correcao'].includes(situacao(a))).sort((a, b) => b.ini.localeCompare(a.ini)).map(a => { const r = resp(a, id); return {ir: r ? `#/corrigir/${a.id}/${id}` : '', c: [esc(a.titulo), esc(of(a.of).nome), dm(a.ini), r ? seloSit(a) : selo('Não entregou', 'erro'), r ? coNota(notaAv(a, id)) : '—']}; }), {vazioTxt: 'Nenhuma prova encerrada ainda.'}))}
      ${secao('Faltas', tabela(['Data', 'Disciplina', 'Aula', 'Justificativa'], faltas.map(f => { const a = S.aulas[f.aula], j = f.just; return {c: [`${SEM[diaDe(a.data)]}, ${dm(a.data)} · ${hr(a.ini)}`, esc(of(a.of).nome), esc(a.tema) || '—', !j ? '<span class="texto-suave">Não pediu</span>' : j.status === 'aceita' ? selo('Aceita', 'ok') : j.status === 'recusada' ? selo('Recusada', 'erro') : `${selo('Em análise', 'atencao')} ${link('Responder', '#/justificativas')}`]}; }), {vazioTxt: 'Nenhuma falta até agora.'}))}</div>`,
    acompanhamento: () => `<div class="pilha">${casos.some(c => c.sigiloso) ? aviso('atencao', `<strong>Há informação sigilosa aqui.</strong> ${coQuemVe(casos[0])}`) : ''}${casos.length ? tabela(['Motivo', 'Aberto em', 'Retorno', 'Situação'], casos.map(c => ({ir: `#/caso/${c.id}`, c: [`${esc(c.motivo)}${c.sigiloso ? ' ' + selo('Sigiloso', 'aviso') : ''}`, dma(c.aberto), c.status === 'encerrado' ? '—' : dm(c.retorno), c.status === 'encerrado' ? selo('Encerrado', 'ok') : c.retorno < HOJE ? selo('Retorno vencido', 'erro') : selo('Acompanhando', 'destaque')]}))) : vazio('Nenhum acompanhamento', 'Abra um caso quando o aluno precisar de atenção: faltas, notas caindo, algo que a família contou.', caso ? '' : btn('Acompanhar', {href: `#/novo-caso/${id}`}))}</div>`,
    anotacoes: () => `<div class="lado"><div class="pilha">${aviso('', 'Só a coordenação e a administração veem estas anotações. O aluno e a família não veem.')}
      ${p.obs.length ? `<ul class="tempo">${p.obs.map(o => `<li><p class="texto">${esc(o.txt)}</p><p class="menor texto-suave">${dma(o.em)} · ${pessoa(o.por)}</p></li>`).join('')}</ul>` : vazio('Nenhuma anotação ainda', 'Registre o que foi combinado com o aluno ou com a família.')}
      ${(S.anotacoes || []).filter(a => a.aluno === id).length ? secao('Dos professores e monitores', `<ul class="tempo">${S.anotacoes.filter(a => a.aluno === id).map(a => `<li><p class="texto">${esc(a.txt)}</p><p class="menor texto-suave">${dma(a.em)} · ${pessoa(a.por)} · ${esc(of(a.of)?.nome || '')}</p></li>`).join('')}</ul>`) : ''}
      </div><aside><form class="cartao pilha" data-envia="co-anotar" data-id="${id}">${campo('Nova anotação', area('txt', '', 4, 'placeholder="Ex.: falei com a mãe por telefone; combinamos..."'))}<div class="acoes"><button class="btn">Salvar anotação</button></div></form></aside></div>`,
    historico: () => { const ev = coHistorico(p); return ev.length ? `<ul class="tempo">${ev.map(e => `<li class="${e.tom ? 'tempo-' + e.tom : ''}"><p class="texto"><strong>${e.titulo}</strong></p>${e.txt ? `<p class="menor">${e.txt}</p>` : ''}<p class="menor texto-suave">${dma(e.em)}${e.hora ? ' · ' + hr(e.hora) : ''}${e.por ? ' · ' + esc(nomeDe(e.por)) : ''}</p></li>`).join('')}</ul>` : vazio('Nada registrado ainda'); },
  };
  return `<div class="pilha">${coCab(`${retrato(id, true)} ${esc(p.nome)}`, {rotulo: 'Ficha do aluno', sub, caminho: coCaminhoFicha(p), acoes})}${avisos}
  ${abas(`#/pessoa/${id}`, [['resumo', 'Resumo'], ['dados', 'Dados', faltaK.length || ''], ['notas', 'Notas e frequência', faltas.filter(f => f.just?.status === 'analise').length || ''], ['acompanhamento', 'Acompanhamento', casos.filter(c => c.status !== 'encerrado').length || ''], ['anotacoes', 'Anotações', p.obs.length || ''], ['historico', 'Histórico']], T[aba] ? aba : 'resumo')}
  ${(T[aba] || T.resumo)()}</div>`;
}
/* Linha do tempo do aluno: consultas e edições da ficha, casos, contatos, olimpíadas e certificados. */
function coHistorico(p) {
  const v = [{em: p.ingresso || INICIO_ANO, titulo: `Entrou no ${esc(coTNome(p.trilha))}`, tom: 'ok'}];
  for (const l of S.log.filter(l => l.txt.includes(p.nome))) v.push({em: l.em, hora: l.hora, por: l.por, titulo: esc(l.cat), txt: esc(l.txt)});
  for (const c of (S.casos || []).filter(c => c.aluno === p.id)) {
    v.push({em: c.aberto, por: c.por, titulo: 'Acompanhamento aberto', txt: esc(c.motivo), tom: 'atencao'});
    for (const k of c.contatos) v.push({em: k.em, por: k.por, titulo: `Contato: ${esc(k.via)} com ${esc(k.com)}`, txt: esc(k.txt)});
    if (c.encaminhada) v.push({em: c.encaminhada.em, titulo: `Encaminhado: ${esc(c.encaminhada.para)}`, txt: 'Sigiloso', tom: 'atencao'});
    if (c.encerrado) v.push({em: c.encerrado.em, titulo: 'Acompanhamento encerrado', txt: esc(c.encerrado.txt), tom: 'ok'});
  }
  for (const o of (S.olimpiadas || []).filter(o => o.inscritos?.[p.id])) v.push({em: o.inscritos[p.id].em, titulo: `Inscrição: ${esc(o.nome)}`, txt: o.resultado?.[p.id] ? `Resultado: ${esc(o.resultado[p.id])}` : ''});
  for (const c of (S.certificados || []).filter(c => c.aluno === p.id)) v.push({em: c.em, titulo: `Certificado: ${esc(trilhaNome(c.trilha))}`, txt: `${c.horas} horas · ${c.freq}% de frequência`, tom: 'ok'});
  return v.sort((a, b) => (b.em + (b.hora || '')).localeCompare(a.em + (a.hora || '')));
}

function coFichaEquipe(p, aba) {
  const id = p.id, dou = Object.values(S.ofertas).filter(o => !o.encerrada && (o.prof === id || o.monitor === id));
  const coordena = Object.values(S.trilhas).filter(t => t.ativa && t.coord === id);
  const st = soma(dou.filter(o => o.prof === id), o => coSemTema(o).length), fila = soma(filaCorrecao(dou.filter(o => o.monitor === id || (o.prof === id && !o.monitor)).map(o => o.id)), f => f.faltam.length);
  const sub = esc(p.papeis.map(x => PAPEL_CURTO[x]).join(' e ')) + (p.ativo ? '' : ' ' + selo('Desativado', 'erro'));
  const outraTrilha = p.trilha && !podeAbrirFicha(p);
  const T = {
    resumo: () => `<div class="pilha-g">${outraTrilha ? aviso('', `${esc(primeiroNome(id))} também é aluna do ${esc(coTNome(p.trilha))}. Os dados de aluno ficam com a coordenação de lá; aqui aparece só a parte da equipe.`) : ''}
      ${numeros([{valor: dou.length, rotulo: 'Disciplinas', href: `#/pessoa/${id}/disciplinas`}, {valor: st, rotulo: 'Aulas sem tema (7 dias)', href: `#/pessoa/${id}/disciplinas`}, {valor: fila, rotulo: 'Para corrigir', href: `#/pessoa/${id}/disciplinas`}])}
      <div class="grade-2"><section class="cartao pilha"><h2 class="titulo-3">Contato</h2>${definicoes([['Telefone', coCopiar(p.tel, 'o telefone')], ['E-mail', esc(p.email)]])}</section>
      ${outraTrilha ? '' : `<section class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">Dados</h2>${coEditar(id, 'equipe')}</div>${definicoes([['Nascimento', p.nasc ? `${dma(p.nasc)} (${idade(p.nasc)} anos)` : ''], ['CPF', p.cpf ? `<span class="numero">${esc(p.cpf)}</span>` : ''], ['Formação', esc(p.formacao)], ['Endereço', `${esc(p.rua)}, ${esc(p.bairro)}, ${esc(p.cidade)}`], ['Perfis', esc(p.papeis.map(x => PAPEL_CURTO[x]).join(', '))]])}</section>`}</div>
      ${coordena.length ? secao('Coordena', listaItens(coordena.map(t => ({titulo: esc(trilhaNome(t.id)), txt: plural(alunosDaTrilha(t.id).length, 'aluno', 'alunos')})))) : ''}</div>`,
    disciplinas: () => `<div class="pilha">${st || fila ? `<div class="linha-entre"><p class="texto">${[st && plural(st, 'aula sem tema', 'aulas sem tema'), fila && `${fila} para corrigir`].filter(Boolean).join(' e ')}.</p>${btn(`Lembrar ${esc(primeiroNome(id))}`, {ac: 'co-lembrar-equipe', dados: {id}, icone: 'sino'})}</div>` : aviso('ok', '<strong>Em dia.</strong> Nenhuma aula sem tema nos próximos 7 dias e nada atrasado na correção.')}
      ${tabela(['Disciplina', 'Trilha', 'Função', ['Alunos'], 'Próxima aula', 'Pendências'], dou.map(o => { const a = proximaAula(o.id), s = o.prof === id ? coSemTema(o).length : 0, c = soma(filaCorrecao([o.id]), f => f.faltam.length); return {ir: podeVerOferta(o.id) ? `#/disciplina/${o.id}` : '', c: [esc(o.nome), esc(coTNome(o.trilha)), o.prof === id ? 'Professor' : 'Monitor', alunosDa(o.id).length, a ? `${quando(a.data, a.ini)}${a.tema ? '' : ' ' + selo('sem tema', 'atencao')}` : '—', [s && selo(plural(s, 'aula sem tema', 'aulas sem tema'), 'atencao'), c && selo(`${c} para corrigir`, 'atencao')].filter(Boolean).join(' ') || selo('Em dia', 'ok')]}; }), {vazioTxt: 'Nenhuma disciplina neste momento.'})}</div>`,
    anotacoes: () => `<div class="lado"><div class="pilha">${aviso('', 'Só a coordenação e a administração veem estas anotações.')}${p.obs.length ? `<ul class="tempo">${p.obs.map(o => `<li><p class="texto">${esc(o.txt)}</p><p class="menor texto-suave">${dma(o.em)} · ${pessoa(o.por)}</p></li>`).join('')}</ul>` : vazio('Nenhuma anotação ainda')}</div><aside><form class="cartao pilha" data-envia="co-anotar" data-id="${id}">${campo('Nova anotação', area('txt', '', 4))}<div class="acoes"><button class="btn">Salvar anotação</button></div></form></aside></div>`,
    historico: () => { const ev = S.log.filter(l => l.por === id || l.txt.includes(p.nome)); return ev.length ? `<ul class="tempo">${ev.map(l => `<li><p class="texto"><strong>${esc(l.cat)}</strong></p><p class="menor">${esc(l.txt)}</p><p class="menor texto-suave">${dma(l.em)} · ${hr(l.hora)} · ${esc(nomeDe(l.por))}</p></li>`).join('')}</ul>` : vazio('Nada registrado ainda'); },
  };
  return `<div class="pilha">${coCab(`${retrato(id, true)} ${esc(p.nome)}`, {rotulo: 'Ficha da equipe', sub, caminho: coCaminhoFicha(p), acoes: `${btn(`Falar com ${esc(primeiroNome(id))}`, {ac: 'co-contatar', dados: {id}, icone: 'telefone'})}${coAcoesAdmin(p)}`})}
  ${abas(`#/pessoa/${id}`, [['resumo', 'Resumo'], ['disciplinas', 'Disciplinas e turmas', dou.length], ['anotacoes', 'Anotações', p.obs.length || ''], ['historico', 'Histórico']], T[aba] ? aba : 'resumo')}${(T[aba] || T.resumo)()}</div>`;
}

let coFichaVista = '';
function coRegistrarConsulta([id, aba]) {
  const p = S.pessoas[id]; if (!p || !coPodeVerFicha(p)) return;
  const k = `${euId()}.${papel()}.${id}.${aba === 'dados' ? 'dados' : ''}`; if (coFichaVista === k) return;
  coFichaVista = k; registrar('Ficha', aba === 'dados' ? `Viu os dados pessoais de ${p.nome}` : `Consultou a ficha de ${p.nome}`); salvar();
}
tela(GESTAO, 'pessoa', 'Ficha', ([id, aba = 'resumo']) => {
  const p = S.pessoas[id];
  if (!p) return coNaoAchou('Pessoa não encontrada', 'O endereço pode estar errado, ou a pessoa foi apagada.', papel() === 'admin' ? '#/pessoas' : '#/alunos', 'Voltar');
  if (!coPodeVerFicha(p)) return `<div class="estreita pilha">${coCab(`A ficha de ${esc(p.nome)} não é da sua trilha`, {caminho: [['#/alunos', 'Alunos'], [null, 'Sem acesso']]})}${aviso('atencao', `Por causa da LGPD, cada coordenação vê só os alunos das próprias trilhas. ${esc(primeiroNome(id))} é do ${esc(coTNome(p.trilha))}${S.trilhas[p.trilha]?.coord ? `, que ${esc(nomeDe(S.trilhas[p.trilha].coord))} coordena` : ''}.`)}<div class="acoes">${btn('Voltar para Alunos', {href: '#/alunos', tipo: 'principal'})}</div></div>`;
  return p.trilha && podeAbrirFicha(p) ? coFichaAluno(p, aba) : coFichaEquipe(p, aba);
}, {depois: coRegistrarConsulta});

ACOES['co-copiar'] = async d => {
  try { await navigator.clipboard.writeText(d.v); avisar(`Copiado: ${d.v}`, {tempo: 2600}); }
  catch (e) { console.error('O navegador não deixou copiar o texto.', e); avisar(`Não deu para copiar. O número é ${d.v}.`, {tom: 'erro'}); }
};
ACOES['co-editar-ficha'] = async d => {
  const p = S.pessoas[d.id], [titulo, campos] = CO_SECOES[d.sec] || [];
  if (!p || !campos) { console.error('Seção da ficha desconhecida:', d.sec); return; }
  const r = await janela({titulo: `${titulo} de ${esc(primeiroNome(p.id))}`, largo: true, corpo: `<div class="pilha">${campos.map(c => coControle(p, c)).join('')}</div>`, valida: x => ('nome' in x && !String(x.nome).trim()) ? 'Escreva o nome completo.' : ['email', 'respEmail'].some(k => x[k] && !/.+@.+\..+/.test(x[k])) ? 'O e-mail precisa estar completo, como nome@exemplo.com.' : x.email && Object.values(S.pessoas).some(o => o.id !== p.id && o.email === x.email.trim()) ? 'Já existe uma pessoa com este e-mail.' : ''});
  if (!r) return;
  for (const [k, , t] of campos) p[k] = t === 'check' ? k in r : String(r[k] ?? '').trim();
  registrar('Ficha', `Editou ${titulo.toLowerCase()} na ficha de ${p.nome}`); refazer(); avisar('Ficha salva.');
};
ENVIA['co-anotar'] = (d, f) => {
  const p = S.pessoas[f.dataset.id]; if (!String(d.txt || '').trim()) return avisar('Escreva a anotação antes de salvar.', {tom: 'erro'});
  p.obs.unshift({por: euId(), em: HOJE, txt: d.txt.trim()}); registrar('Ficha', `Fez uma anotação na ficha de ${p.nome}`); refazer(); avisar('Anotação salva.');
};
ACOES['co-contatar'] = async d => {
  const p = S.pessoas[d.id], al = !!p.trilha && podeAbrirFicha(p), caso = al ? coCasoAberto(p.id) : null;
  const r = await janela({titulo: al ? `Falar com a família de ${esc(primeiroNome(p.id))}` : `Falar com ${esc(p.nome)}`, largo: true, ok: 'Registrar o contato', corpo: `<div class="pilha">${definicoes(al ? [[esc(p.respPar || 'Responsável'), `${esc(p.respNome)}<br>${coCopiar(p.respTel, 'o telefone do responsável')}`], ['E-mail', esc(p.respEmail)], ['Aluno', coCopiar(p.tel, 'o telefone do aluno')], ['Emergência', `${esc(p.emergNome)}<br>${coCopiar(p.emergTel, 'o telefone de emergência')}`]] : [['Telefone', coCopiar(p.tel, 'o telefone')], ['E-mail', esc(p.email)]])}
    ${campo('Como foi', escolha('via', ['Telefone', 'WhatsApp', 'E-mail', 'Reunião presencial', 'Reunião on-line'].map(x => [x, x]), 'Telefone'))}${campo('O que foi combinado?', area('txt', '', 3), {ajuda: caso ? 'Fica nas anotações da ficha e nos contatos do acompanhamento aberto.' : 'Fica nas anotações da ficha.'})}</div>`, valida: x => String(x.txt || '').trim() ? '' : 'Escreva em uma frase o que foi combinado, ou cancele.'});
  if (!r) return;
  p.obs.unshift({por: euId(), em: HOJE, txt: `${r.via}: ${r.txt.trim()}`});
  if (caso) caso.contatos.push({em: HOJE, por: euId(), via: r.via, com: `${p.respPar} (${p.respNome})`, txt: r.txt.trim()});
  registrar('Ficha', `Registrou um contato (${r.via}) na ficha de ${p.nome}`); refazer(); avisar('Contato registrado.');
};
ACOES['co-perfis'] = async d => {
  const p = S.pessoas[d.id], ops = ['aluno', 'monitor', 'prof', 'coord', 'admin'].filter(x => x !== 'aluno' || p.trilha);
  const r = await janela({titulo: `Perfis de ${esc(primeiroNome(p.id))}`, corpo: `<div class="pilha"><p>Com mais de um perfil, a pessoa troca entre eles no alto da tela, sem sair do site.</p>${ops.map(x => `<label class="opcao-linha"><input type="checkbox" name="p" value="${x}" ${p.papeis.includes(x) ? 'checked' : ''}> <span>${PAPEIS[x]}</span></label>`).join('')}</div>`, valida: x => !x.p ? 'A pessoa precisa de pelo menos um perfil.' : p.id === euId() && ![].concat(x.p).includes('admin') ? 'Você não pode tirar o seu próprio perfil de administração.' : ''});
  if (!r) return; p.papeis = [].concat(r.p); registrar('Pessoas', `Mudou os perfis de ${p.nome}`); refazer(); avisar('Perfis salvos.');
};
ACOES['co-ativar'] = async d => {
  const p = S.pessoas[d.id]; if (p.id === euId()) return avisar('Você não pode desativar a sua própria conta.', {tom: 'erro'});
  if (p.ativo && !await confirmar(`Desativar ${esc(p.nome)}?`, 'A pessoa não consegue mais entrar. Nada é apagado, e dá para reativar depois.', 'Desativar', {perigo: true})) return;
  p.ativo = !p.ativo; registrar('Pessoas', `${p.ativo ? 'Reativou' : 'Desativou'} ${p.nome}`); refazer();
  avisar(p.ativo ? 'Conta reativada.' : 'Conta desativada.', {desfazer: () => { p.ativo = !p.ativo; refazer(); }});
};

/* ---------- Acompanhamento: casos de alunos que precisam de atenção ---------- */
const coOrdemCasos = v => v.sort((a, b) => a.retorno.localeCompare(b.retorno));
tela(GESTAO, 'acompanhamento', 'Acompanhamento', ([aba = '']) => {
  const todos = coCasos(), abertos = coOrdemCasos(todos.filter(c => c.status !== 'encerrado')), enc = todos.filter(c => c.status === 'encerrado').sort((a, b) => b.encerrado.em.localeCompare(a.encerrado.em));
  const v = aba === 'encerrados' ? enc : abertos;
  return `<div class="pilha">${coCab('Acompanhamento', {sub: 'Alunos que precisam de atenção, com plano, contatos com a família e data de retorno. Retorno vencido vem primeiro.', acoes: btn('Novo caso', {href: '#/novo-caso', tipo: 'principal', icone: 'mais'})})}
  ${numeros([{valor: abertos.length, rotulo: 'Abertos', href: '#/acompanhamento'}, {valor: abertos.filter(c => c.retorno <= HOJE).length, rotulo: 'Retorno vencido ou hoje', href: '#/acompanhamento'}, {valor: todos.filter(c => c.sigiloso).length, rotulo: 'Sigilosos'}, {valor: enc.length, rotulo: 'Encerrados', href: '#/acompanhamento/encerrados'}])}
  ${abas('#/acompanhamento', [['', 'Abertos', abertos.length], ['encerrados', 'Encerrados', enc.length]], aba)}
  ${tabela(['Aluno', 'Motivo', 'Aberto em', aba === 'encerrados' ? 'Encerrado em' : 'Retorno', 'Quem acompanha'], v.map(c => ({ir: `#/caso/${c.id}`, c: [coNome(c.aluno), `${esc(c.motivo)}${c.sigiloso ? ' ' + selo('Sigiloso', 'aviso') : ''}`, dma(c.aberto), aba === 'encerrados' ? dma(c.encerrado.em) : c.retorno < HOJE ? selo(`Vencido em ${dm(c.retorno)}`, 'erro') : c.retorno === HOJE ? selo('Hoje', 'atencao') : dm(c.retorno), esc(nomeDe(c.por))]})), {vazioTxt: aba === 'encerrados' ? 'Nenhum caso encerrado ainda.' : 'Nenhum caso aberto. Quando um aluno precisar de atenção, use "Novo caso" ou o botão "Acompanhar" na ficha dele.'})}</div>`;
});
PAI['novo-caso'] = 'acompanhamento';
tela(GESTAO, 'novo-caso', 'Novo caso', ([aluno = '']) => {
  const lista = coAlunos(minhasTrilhas()), ja = aluno && coCasoAberto(aluno), p = S.pessoas[aluno];
  const sug = p ? coRiscoEm(aluno).map(o => `${o.nome} (${frequencia(aluno, o.id).pct}%)`) : [];
  return `<div class="estreita pilha">${coCab('Acompanhar um aluno', {sub: 'O caso aparece em Acompanhamento e no seu início quando chegar a data de retorno.', caminho: [['#/acompanhamento', 'Acompanhamento'], [null, 'Novo caso']]})}
  ${ja ? aviso('atencao', `${esc(p.nome)} já tem um acompanhamento aberto. ${link('Abrir o caso', `#/caso/${ja.id}`)}`) : ''}
  <form class="cartao pilha" data-envia="co-novo-caso">
    ${campo('Aluno', escolha('aluno', [['', 'Escolha o aluno'], ...lista.map(a => [a.id, `${a.nome} · ${coTNome(a.trilha)}${coCasoAberto(a.id) ? ' (já acompanhado)' : ''}`])], aluno))}
    ${campo('Motivo', entrada('motivo', sug.length ? `Frequência baixa em ${sug.join(' e ')}` : ''), {ajuda: 'Uma frase. Ex.: "Faltas seguidas e notas caindo".'})}
    ${campo('Plano de ação', area('plano', 'Ligar para a família\nCombinar com os professores', 4), {ajuda: 'Um passo por linha. Dá para marcar cada um como feito depois.'})}
    ${campo('Retorno', entrada('retorno', somaDias(HOJE, 7), 'date'), {ajuda: 'O dia de olhar de novo. O caso volta para o seu início nesse dia.'})}
    ${marcar('sigiloso', 'Sigiloso: só a coordenação da trilha e a administração veem')}
    <div class="acoes"><button class="btn">Abrir o caso</button>${btn('Cancelar', {href: '#/acompanhamento'})}</div></form></div>`;
});
ENVIA['co-novo-caso'] = d => {
  if (!d.aluno) return avisar('Escolha o aluno.', {tom: 'erro'});
  if (!String(d.motivo || '').trim()) return avisar('Escreva o motivo em uma frase.', {tom: 'erro'});
  if (!d.retorno || d.retorno < HOJE) return avisar('O retorno precisa ser hoje ou depois.', {tom: 'erro'});
  const ja = coCasoAberto(d.aluno); if (ja) { avisar('Este aluno já tem um caso aberto. Abrimos o caso que existe.', {tom: 'erro'}); return ir(`#/caso/${ja.id}`); }
  const id = novoId('k');
  S.casos.push({id, aluno: d.aluno, aberto: HOJE, por: euId(), motivo: d.motivo.trim(), status: 'acompanhando', retorno: d.retorno, sigiloso: 'sigiloso' in d, plano: String(d.plano || '').split('\n').map(x => x.trim()).filter(Boolean), feitos: [], contatos: []});
  registrar('Acompanhamento', `Abriu o acompanhamento de ${nomeDe(d.aluno)}`); salvar(); ir(`#/caso/${id}`); avisar('Caso aberto.');
};
tela(GESTAO, 'caso', 'Acompanhamento', ([id]) => {
  const c = (S.casos || []).find(x => x.id === id);
  if (!c) return coNaoAchou('Caso não encontrado', 'Ele pode ter sido apagado.', '#/acompanhamento', 'Voltar para Acompanhamento');
  if (!coCasos().includes(c)) return `<div class="estreita pilha">${coCab('Este acompanhamento é de outra trilha', {caminho: [['#/acompanhamento', 'Acompanhamento'], [null, 'Sem acesso']]})}${aviso('atencao', `${c.sigiloso ? '<strong>É um caso sigiloso.</strong> ' : ''}${coQuemVe(c)}`)}<div class="acoes">${btn('Voltar para Acompanhamento', {href: '#/acompanhamento', tipo: 'principal'})}</div></div>`;
  const p = S.pessoas[c.aluno], aberto = c.status !== 'encerrado', feitos = c.feitos || [];
  const acoes = aberto ? `${btn('Registrar contato', {ac: 'co-contato', dados: {id}, tipo: 'principal', icone: 'telefone'})}${btn('Mudar o retorno', {ac: 'co-retorno', dados: {id}, icone: 'agenda'})}${btn('Encerrar', {ac: 'co-encerrar', dados: {id}})}` : btn('Reabrir', {ac: 'co-reabrir', dados: {id}});
  return `<div class="pilha-g">${coCab(`Acompanhamento de ${esc(p.nome)}`, {sub: `${esc(c.motivo)} · aberto em ${dma(c.aberto)} por ${esc(nomeDe(c.por))}`, caminho: [['#/acompanhamento', 'Acompanhamento'], [null, p.nome]], acoes})}
  ${c.sigiloso ? aviso('atencao', `<strong>Sigiloso.</strong> ${coQuemVe(c)}`) : ''}
  ${!aberto ? aviso('ok', `<strong>Encerrado em ${dma(c.encerrado.em)}.</strong> ${esc(c.encerrado.txt)}`) : c.retorno < HOJE ? aviso('erro', `<strong>O retorno venceu em ${dma(c.retorno)}.</strong> Registre um contato ou marque outra data.`) : c.retorno === HOJE ? aviso('atencao', '<strong>O retorno é hoje.</strong> Veja como o aluno está e registre o que mudou.') : ''}
  <div class="lado"><div class="pilha-g">
    ${secao('Plano de ação', `<div class="cartao pilha">${c.plano.length ? c.plano.map((t, i) => `<label class="opcao-linha"><input type="checkbox" data-muda="co-plano" data-id="${id}" data-i="${i}" ${feitos.includes(i) ? 'checked' : ''} ${aberto ? '' : 'disabled'}> <span>${feitos.includes(i) ? `<s>${esc(t)}</s> <span class="so-leitor">(feito)</span>` : esc(t)}</span></label>`).join('') : '<p class="menor texto-suave">Nenhum passo ainda.</p>'}${aberto ? `<form class="filtros-linha" data-envia="co-plano-novo" data-id="${id}">${campo('Novo passo', entrada('txt', '', 'text', 'placeholder="Ex.: conversar com o professor de Álgebra"'))}<button class="btn btn-secundario">Acrescentar</button></form>` : ''}${progresso(feitos.length, c.plano.length, {tom: 'ok'})}</div>`)}
    ${secao('Contatos com a família', c.contatos.length ? `<ul class="tempo">${c.contatos.slice().reverse().map(k => `<li><p class="texto"><strong>${esc(k.via)} com ${esc(k.com)}</strong></p><p class="texto">${esc(k.txt)}</p><p class="menor texto-suave">${dma(k.em)} · ${esc(nomeDe(k.por))}</p></li>`).join('')}</ul>` : vazio('Nenhum contato registrado', 'Ligue ou mande mensagem para a família e registre o que foi combinado.', aberto ? btn('Registrar contato', {ac: 'co-contato', dados: {id}}) : ''))}
    ${secao('Encaminhamento', c.encaminhada ? `<div class="cartao pilha">${definicoes([['Para', esc(c.encaminhada.para)], ['Em', dma(c.encaminhada.em)], ['Observação', esc(c.encaminhada.obs)]])}<p class="menor texto-suave">${coQuemVe(c)}</p></div>` : `<div class="cartao pilha"><p class="texto">Se o aluno precisa de apoio psicológico, encaminhe por aqui. O caso fica sigiloso.</p><div>${aberto ? btn('Encaminhar ao apoio psicológico', {ac: 'co-encaminhar', dados: {id}, icone: 'coracao'}) : ''}</div></div>`)}
  </div><aside class="pilha">
    <section class="cartao pilha"><h2 class="titulo-3">${pessoa(c.aluno, {foto: true})}</h2>${definicoes([['Trilha', esc(coTNome(p.trilha))], ['Frequência', barraFreq(freqGeral(p.id))], ['Média', coNota(coMedia(p.id))], ['Retorno', aberto ? dma(c.retorno) : '—'], [esc(p.respPar || 'Responsável'), `${esc(p.respNome)}<br>${coCopiar(p.respTel, 'o telefone do responsável')}`]])}<p class="menor">${link('Abrir a ficha', `#/pessoa/${p.id}`)} · ${link('Notas e frequência', `#/pessoa/${p.id}/notas`)}</p></section>
  </aside></div></div>`;
});
MUDA['co-plano'] = (v, d, el) => { const c = S.casos.find(x => x.id === d.id); c.feitos = (c.feitos || []).filter(i => i !== +d.i); if (el.checked) c.feitos.push(+d.i); refazer(); avisar(el.checked ? 'Passo marcado como feito.' : 'Passo desmarcado.'); };
ENVIA['co-plano-novo'] = (d, f) => { const c = S.casos.find(x => x.id === f.dataset.id); if (!String(d.txt || '').trim()) return avisar('Escreva o passo antes de acrescentar.', {tom: 'erro'}); c.plano.push(d.txt.trim()); refazer(); avisar('Passo acrescentado ao plano.'); };
ACOES['co-contato'] = async d => {
  const c = S.casos.find(x => x.id === d.id), p = S.pessoas[c.aluno];
  const r = await janela({titulo: 'Registrar contato', largo: true, ok: 'Registrar', corpo: `<div class="pilha">${definicoes([[esc(p.respPar || 'Responsável'), `${esc(p.respNome)}<br>${coCopiar(p.respTel, 'o telefone do responsável')}`], ['Aluno', coCopiar(p.tel, 'o telefone do aluno')]])}
    <div class="grade-2">${campo('Como foi', escolha('via', ['Telefone', 'WhatsApp', 'Reunião presencial', 'Reunião on-line', 'E-mail'].map(x => [x, x]), 'Telefone'))}${campo('Com quem', entrada('com', `${p.respPar} (${p.respNome})`))}</div>
    ${campo('O que foi conversado', area('txt', '', 4))}${campo('Próximo retorno', entrada('retorno', c.retorno > HOJE ? c.retorno : somaDias(HOJE, 7), 'date'))}</div>`, valida: x => !String(x.txt || '').trim() ? 'Escreva o que foi conversado.' : !x.retorno || x.retorno < HOJE ? 'O próximo retorno precisa ser hoje ou depois.' : ''});
  if (!r) return;
  c.contatos.push({em: HOJE, por: euId(), via: r.via, com: r.com.trim() || 'Família', txt: r.txt.trim()}); c.retorno = r.retorno;
  registrar('Acompanhamento', `Registrou um contato no acompanhamento de ${p.nome}`); refazer(); avisar(`Contato registrado. Próximo retorno: ${dm(r.retorno)}.`);
};
ACOES['co-retorno'] = async d => {
  const c = S.casos.find(x => x.id === d.id);
  const r = await janela({titulo: 'Mudar o retorno', corpo: campo('Novo retorno', entrada('retorno', somaDias(HOJE, 7), 'date'), {ajuda: 'O caso volta para o seu início nesse dia.'}), valida: x => !x.retorno || x.retorno < HOJE ? 'Escolha hoje ou um dia depois.' : ''});
  if (!r) return; const antes = c.retorno; c.retorno = r.retorno; refazer(); avisar(`Retorno marcado para ${dm(r.retorno)}.`, {desfazer: () => { c.retorno = antes; refazer(); }});
};
ACOES['co-encerrar'] = async d => {
  const c = S.casos.find(x => x.id === d.id);
  const r = await janela({titulo: `Encerrar o acompanhamento de ${esc(primeiroNome(c.aluno))}?`, ok: 'Encerrar', corpo: `<div class="pilha">${campo('Motivo', escolha('motivo', [['Situação resolvida', 'Situação resolvida'], ['Aluno saiu do programa', 'Aluno saiu do programa'], ['Passou para outro acompanhamento', 'Passou para outro acompanhamento']], 'Situação resolvida'))}${campo('Em uma frase, como ficou', area('txt', '', 3))}<p class="menor texto-suave">O caso continua guardado e pode ser reaberto.</p></div>`, valida: x => String(x.txt || '').trim() ? '' : 'Escreva como ficou, em uma frase.'});
  if (!r) return; c.status = 'encerrado'; c.encerrado = {em: HOJE, txt: `${r.motivo}. ${r.txt.trim()}`};
  registrar('Acompanhamento', `Encerrou o acompanhamento de ${nomeDe(c.aluno)}`); refazer();
  avisar('Acompanhamento encerrado.', {desfazer: () => { c.status = 'acompanhando'; delete c.encerrado; refazer(); }});
};
ACOES['co-reabrir'] = d => { const c = S.casos.find(x => x.id === d.id); c.status = 'acompanhando'; delete c.encerrado; c.retorno = somaDias(HOJE, 7); registrar('Acompanhamento', `Reabriu o acompanhamento de ${nomeDe(c.aluno)}`); refazer(); avisar(`Caso reaberto, com retorno em ${dm(c.retorno)}.`); };
ACOES['co-encaminhar'] = async d => {
  const c = S.casos.find(x => x.id === d.id);
  const r = await janela({titulo: 'Encaminhar ao apoio psicológico', ok: 'Encaminhar', largo: true, corpo: `<div class="pilha">${aviso('atencao', `<strong>O caso passa a ser sigiloso.</strong> ${coQuemVe(c)}`)}${campo('Para', escolha('para', [['Apoio psicológico do NES', 'Apoio psicológico do NES (reúne alunos de várias trilhas)']], 'Apoio psicológico do NES'))}${campo('Observação', area('obs', '', 3), {ajuda: 'Só o necessário. Não escreva diagnóstico.'})}${marcar('autorizou', 'A família autorizou o encaminhamento')}</div>`, valida: x => 'autorizou' in x ? '' : 'O aluno é menor de idade: confirme que a família autorizou.'});
  if (!r) return; c.encaminhada = {para: r.para, em: HOJE, obs: String(r.obs || '').trim() || 'A família autorizou.'}; c.sigiloso = true;
  registrar('Acompanhamento', `Encaminhou ${nomeDe(c.aluno)} ao apoio psicológico (sigiloso)`); refazer(); avisar('Encaminhamento registrado. O caso agora é sigiloso.');
};

/* ---------- Professores e monitores ---------- */
tela('coord', 'equipe', 'Professores e monitores', () => {
  const os = coOfs(minhasTrilhas()), ids = coEquipeIds();
  const linhas = ids.map(id => {
    const m = os.filter(o => o.prof === id || o.monitor === id), st = soma(m.filter(o => o.prof === id), o => coSemTema(o).length);
    const corr = m.filter(o => o.monitor === id || (o.prof === id && !o.monitor)).map(o => o.id), c = soma(filaCorrecao(corr), f => f.faltam.length), atr = coAtrasadas(corr).length;
    const funcao = [m.some(o => o.prof === id) && 'Professor', m.some(o => o.monitor === id) && 'Monitor'].filter(Boolean).join(' e ');
    return {id, busca: nomeDe(id), ir: coPodeVerFicha(S.pessoas[id]) ? `#/pessoa/${id}` : '', c: [coNome(id), funcao, m.map(o => esc(o.nome) + (minhasTrilhas().length > 1 ? ` <span class="menor texto-suave">(${esc(coTNome(o.trilha))})</span>` : '')).join('<br>'), `<span class="numero">${esc(S.pessoas[id].tel)}</span>`, [st && selo(plural(st, 'aula sem tema', 'aulas sem tema'), 'atencao'), c && selo(`${c} para corrigir${atr ? ', atrasada' : ''}`, atr ? 'erro' : 'atencao')].filter(Boolean).join(' ') || selo('Em dia', 'ok'), st || atr ? btn('Lembrar', {ac: 'co-lembrar-equipe', dados: {id}, peq: true, icone: 'sino'}) : '']};
  });
  return `<div class="pilha">${coCab('Professores e monitores', {sub: 'Quem trabalha nas suas trilhas e o que está pendente com cada um. Clique na linha para abrir a ficha.', acoes: btn('Substituições', {href: '#/substituicoes', icone: 'troca'})})}${buscador('Buscar pelo nome')}${tabela(['Nome', 'Função', 'Disciplinas', 'Telefone', 'Pendências', ''], linhas, {vazioTxt: 'Nenhuma disciplina com equipe ainda.'})}${semResultado('Ninguém com esse nome.')}</div>`;
});
ACOES['co-lembrar-equipe'] = d => {
  const os = coOfs(minhasTrilhas()).filter(o => o.prof === d.id || o.monitor === d.id), st = soma(os.filter(o => o.prof === d.id), o => coSemTema(o).length), c = soma(filaCorrecao(os.map(o => o.id)), f => f.faltam.length);
  notificar(d.id, 'Lembrete da coordenação', [st && plural(st, 'aula sem tema nos próximos dias', 'aulas sem tema nos próximos dias'), c && `${c} para corrigir`].filter(Boolean).join(' e ') || 'Confira as suas disciplinas', st ? '#/agenda' : '#/correcao');
  registrar('Equipe', `Mandou um lembrete para ${nomeDe(d.id)}`); refazer(); avisar(`Lembrete enviado para ${nomeDe(d.id)}.`);
};

/* ---------- Substituições ---------- */
const coConflito = (pessoaId, a) => Object.values(S.aulas).some(x => x.id !== a.id && x.data === a.data && !x.cancelada && [S.ofertas[x.of]?.prof, S.ofertas[x.of]?.monitor].includes(pessoaId) && x.ini < a.fim && a.ini < x.fim);
const coLinhaAula = a => `${esc(of(a.of).nome)} · ${esc(coTNome(of(a.of).trilha))} · ${quando(a.data, a.ini)}${a.tema ? ` · ${esc(a.tema)}` : ''}`;
tela('coord', 'substituicoes', 'Substituições', ([aba = '']) => {
  const ts = minhasTrilhas(), v = (S.substituicoes || []).filter(x => ts.includes(x.trilha) && S.aulas[x.aula]);
  const abertas = v.filter(x => x.status === 'aberta').sort((a, b) => S.aulas[a.aula].data.localeCompare(S.aulas[b.aula].data)), feitas = v.filter(x => x.status !== 'aberta');
  const profs = Object.values(S.pessoas).filter(p => p.ativo && p.papeis.includes('prof')).sort(coPor);
  const corpo = aba === 'resolvidas' ? tabela(['Aula', 'Pedido por', 'Motivo', 'Quem deu'], feitas.map(x => ({c: [coLinhaAula(S.aulas[x.aula]), pessoa(x.pedidoPor), esc(x.motivo), pessoa(x.quem)]})), {vazioTxt: 'Nenhuma substituição resolvida ainda.'})
    : abertas.length ? `<div class="pilha">${abertas.map(x => { const a = S.aulas[x.aula]; return `<article class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">${coLinhaAula(a)}</h2>${coDiasAte(a.data) <= 7 ? selo(`em ${coDiasAte(a.data)} dias`, 'erro') : selo(`em ${coDiasAte(a.data)} dias`)}</div><p class="texto">${pessoa(x.pedidoPor)} pediu em ${dm(x.em)}: ${esc(x.motivo)}</p>
      <form class="filtros-linha" data-envia="co-substituir" data-id="${x.id}">${campo('Quem dá a aula', escolha('quem', [['', 'Escolha um professor'], ...profs.filter(p => p.id !== x.pedidoPor).map(p => [p.id, `${p.nome}${coConflito(p.id, a) ? ' (tem aula no mesmo horário)' : ''}`])], ''))}<button class="btn">Confirmar</button></form><p class="menor texto-suave">Os dois recebem um aviso: quem pediu e quem vai dar a aula.</p></article>`; }).join('')}</div>`
    : vazio('Nenhum pedido aberto', 'Quando um professor pedir substituição pela agenda, o pedido aparece aqui.');
  return `<div class="pilha">${coCab('Substituições', {sub: 'Quando o professor não pode dar a aula, você escolhe quem dá.', acoes: btn('Registrar um pedido', {ac: 'co-pedir-sub', icone: 'mais'})})}${abas('#/substituicoes', [['', 'Abertas', abertas.length], ['resolvidas', 'Resolvidas', feitas.length]], aba)}${corpo}</div>`;
});
ENVIA['co-substituir'] = (d, f) => {
  const x = S.substituicoes.find(s => s.id === f.dataset.id), a = S.aulas[x.aula];
  if (!d.quem) return avisar('Escolha quem vai dar a aula.', {tom: 'erro'});
  if (coConflito(d.quem, a)) return avisar(`${nomeDe(d.quem)} tem aula no mesmo horário. Escolha outra pessoa.`, {tom: 'erro'});
  Object.assign(x, {status: 'resolvida', quem: d.quem, resolvidaEm: HOJE});
  const txt = `${of(a.of).nome} · ${quando(a.data, a.ini)}`;
  notificar(d.quem, 'Você vai dar uma aula', txt, `#/aula/${a.id}`, 'prof'); notificar(x.pedidoPor, 'Sua aula tem substituto', `${nomeDe(d.quem)} dá a aula de ${txt}`, `#/aula/${a.id}`, 'prof');
  registrar('Substituições', `${nomeDe(d.quem)} vai dar a aula de ${txt} no lugar de ${nomeDe(x.pedidoPor)}`); refazer();
  avisar(`Feito. ${nomeDe(d.quem)} e ${nomeDe(x.pedidoPor)} foram avisados.`, {desfazer: () => { Object.assign(x, {status: 'aberta', quem: null}); refazer(); }});
};
ACOES['co-pedir-sub'] = async () => {
  const ts = minhasTrilhas(), aulas = coOfs(ts).flatMap(o => aulasDa(o.id)).filter(a => !a.cancelada && !aulaPassou(a) && coDiasAte(a.data) <= 21 && !(S.substituicoes || []).some(s => s.aula === a.id)).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  const r = await janela({titulo: 'Registrar um pedido de substituição', largo: true, ok: 'Registrar', corpo: `<div class="pilha">${campo('Aula', escolha('aula', aulas.map(a => [a.id, `${of(a.of).nome} · ${quando(a.data, a.ini)} · ${nomeDe(of(a.of).prof)}`]), aulas[0]?.id))}${campo('Motivo', entrada('motivo'))}</div>`, valida: x => !x.aula ? 'Escolha a aula.' : String(x.motivo || '').trim() ? '' : 'Escreva o motivo.'});
  if (!r) return; const a = S.aulas[r.aula];
  S.substituicoes.push({id: novoId('s'), aula: a.id, trilha: of(a.of).trilha, pedidoPor: of(a.of).prof, motivo: r.motivo.trim(), status: 'aberta', em: HOJE, quem: null});
  registrar('Substituições', `Registrou um pedido de substituição para ${of(a.of).nome} em ${dm(a.data)}`); refazer(); avisar('Pedido registrado. Agora escolha quem dá a aula.');
};

/* ---------- Notas da trilha ---------- */
const coDadosNotas = t => { const os = coOfs([t]), v = alunosDaTrilha(t).map(p => ({p, ms: os.map(o => media(p.id, o.id)), g: coMedia(p.id)})); return {os, v}; };
tela(GESTAO, 'notas', 'Notas', () => {
  const t = coT1(); if (!t) return vazio('Nenhuma trilha ativa');
  const {os, v} = coDadosNotas(t), gs = v.map(x => x.g).filter(x => x != null);
  return `<div class="pilha">${coCab('Notas', {sub: `${esc(trilhaNome(t))}. Média de 0 a 10; simulado vale ${PESO.simulado}, lista vale ${PESO.lista}. Abaixo de ${coNotaMin()} aparece marcada. Clique numa nota para ver prova a prova.`, acoes: btn('Exportar planilha', {ac: 'co-exportar', dados: {t}, icone: 'download'})})}
  ${numeros([{valor: v.length, rotulo: 'Alunos'}, {valor: nota10(gs.length ? soma(gs, x => x) / gs.length : null), rotulo: 'Média da trilha'}, {valor: gs.filter(x => x < coNotaMin()).length, rotulo: `Abaixo de ${coNotaMin()}`, href: '#/relatorio/risco'}, {valor: os.length, rotulo: 'Disciplinas', href: '#/relatorio/notas'}])}
  <div class="filtros-linha">${buscador('Buscar aluno')}${coSelTrilha({todas: false})}</div>
  ${tabela(['Aluno', ...os.map(o => [esc(o.nome)]), ['Média geral']], v.map(({p, ms, g}) => ({busca: p.nome, ir: `#/pessoa/${p.id}/notas`, c: [coNome(p.id), ...ms.map(n => `<a class="link-discreto" href="#/pessoa/${p.id}/notas">${coNota(n)}</a>`), `<strong>${coNota(g)}</strong>`]})), {vazioTxt: 'Nenhum aluno nesta trilha.'})}${semResultado('Nenhum aluno com esse nome.')}</div>`;
});
ACOES['co-exportar'] = d => { registrar('Notas', `Exportou as notas de ${trilhaNome(d.t)}`); salvar(); avisar(`No site, a planilha notas-${semAcento(coTNome(d.t)).replace(/\s+/g, '-')}.csv seria baixada agora. Aqui é só uma simulação.`, {tempo: 7000}); };

/* ---------- Olimpíadas ---------- */
tela(GESTAO, 'olimpiadas', 'Olimpíadas', () => {
  const v = coOlimps(), prox = v.filter(o => o.data >= HOJE), pass = v.filter(o => o.data < HOJE).reverse();
  const linhas = l => l.map(o => { const [t, tom] = coSitOlimp(o), f = coSemAutorizacao(o).length; return {ir: `#/olimpiada/${o.id}`, c: [esc(o.nome), `${dma(o.data)} · ${hr(o.hora)}`, o.inscricaoAte >= HOJE ? `${dm(o.inscricaoAte)} · ${faltaTxt(o.inscricaoAte + 'T23:59')}` : dm(o.inscricaoAte), coInscritos(o).length, o.autorizacao ? (f ? selo(`${f} faltam`, 'atencao') : selo('Todas', 'ok')) : 'Não pede', selo(t, tom)]}; });
  const cols = ['Olimpíada', 'Data', 'Inscrição até', ['Inscritos'], 'Autorizações', 'Situação'];
  return `<div class="pilha-g">${coCab('Olimpíadas', {sub: 'Inscrição dos alunos, autorização do responsável (aluno menor de idade), lista de presença e resultado.', acoes: btn('Nova olimpíada', {ac: 'co-nova-olimp', tipo: 'principal', icone: 'mais'})})}
  ${secao('Próximas', tabela(cols, linhas(prox), {vazioTxt: 'Nenhuma olimpíada marcada. Use "Nova olimpíada".'}))}${secao('Já realizadas', tabela(cols, linhas(pass), {vazioTxt: 'Nenhuma ainda.'}))}</div>`;
});
ACOES['co-nova-olimp'] = async () => {
  const ts = minhasTrilhas();
  const r = await janela({titulo: 'Nova olimpíada', largo: true, ok: 'Criar', corpo: `<div class="pilha">${campo('Nome', entrada('nome', '', 'text', 'placeholder="Ex.: OBM 2027 · 1ª fase"'))}<div class="grade-3">${campo('Data da prova', entrada('data', '', 'date'))}${campo('Horário', entrada('hora', '08:00', 'time'))}${campo('Inscrição até', entrada('inscricaoAte', '', 'date'))}</div>${campo('Local', entrada('local', 'Escola de cada aluno'))}
    <fieldset class="pilha" style="border:0;padding:0;margin:0"><legend class="rotulo">Para quais trilhas</legend>${ts.map(t => `<label class="opcao-linha"><input type="checkbox" name="trilhas" value="${t}" checked> <span>${esc(coTNome(t))}</span></label>`).join('')}</fieldset>
    ${marcar('autorizacao', 'Pede autorização do responsável', true)}${campo('O que o aluno precisa saber', area('desc', '', 3))}</div>`,
    valida: x => !String(x.nome || '').trim() ? 'Escreva o nome.' : !x.data || !x.inscricaoAte ? 'Escolha a data da prova e o fim da inscrição.' : x.inscricaoAte > x.data ? 'A inscrição precisa fechar antes da prova.' : x.data < HOJE ? 'A prova precisa ser hoje ou depois.' : !x.trilhas ? 'Marque pelo menos uma trilha.' : ''});
  if (!r) return; const id = novoId('ol');
  S.olimpiadas.push({id, nome: r.nome.trim(), data: r.data, hora: r.hora, inscricaoAte: r.inscricaoAte, local: r.local.trim(), trilhas: [].concat(r.trilhas), autorizacao: 'autorizacao' in r, inscritos: {}, resultado: null, desc: String(r.desc || '').trim()});
  for (const a of [].concat(r.trilhas).flatMap(alunosDaTrilha)) notificar(a.id, 'Olimpíada nova', `${r.nome.trim()}: inscrição até ${dm(r.inscricaoAte)}`, `#/olimpiada/${id}`, 'aluno');
  registrar('Olimpíadas', `Criou a olimpíada ${r.nome.trim()}`); salvar(); ir(`#/olimpiada/${id}`); avisar('Olimpíada criada. Os alunos foram avisados.');
};
const CO_RESULTADOS = ['Medalha de ouro', 'Medalha de prata', 'Medalha de bronze', 'Menção honrosa', 'Participação', 'Faltou'];
tela(GESTAO, 'olimpiada', 'Olimpíada', ([id, aba = '']) => {
  const o = (S.olimpiadas || []).find(x => x.id === id);
  if (!o || !coOlimps().includes(o)) return coNaoAchou('Olimpíada não encontrada', 'Ela pode ter sido apagada ou não ser das suas trilhas.', '#/olimpiadas', 'Voltar para Olimpíadas');
  const ins = coInscritos(o), sem = coSemAutorizacao(o), [sit, tom] = coSitOlimp(o), aberta = o.inscricaoAte >= HOJE;
  const elegiveis = o.trilhas.filter(t => papel() === 'admin' || minhasTrilhas().includes(t)).flatMap(alunosDaTrilha).sort(coPor);
  const T = {
    '': () => tabela(['Aluno', 'Trilha', 'Inscrição', ...(o.autorizacao ? ['Autorização'] : []), ''], elegiveis.map(p => { const i = o.inscritos[p.id]; return {busca: p.nome, ir: `#/pessoa/${p.id}`, c: [coNome(p.id), esc(coTNome(p.trilha)), i ? `Inscrito em ${dm(i.em)}` : '<span class="texto-suave">Não inscrito</span>', ...(o.autorizacao ? [!i ? '—' : i.autorizado ? selo('Recebida', 'ok') : selo('Falta', 'atencao')] : []), aberta ? btn(i ? 'Tirar' : 'Inscrever', {ac: i ? 'co-desinscrever' : 'co-inscrever', dados: {id, aluno: p.id}, peq: true}) : '']}; }), {vazioTxt: 'Nenhum aluno nas trilhas desta olimpíada.'}),
    autorizacoes: () => !o.autorizacao ? vazio('Esta olimpíada não pede autorização') : `<div class="pilha">${sem.length ? `<div class="linha-entre"><p class="texto">${plural(sem.length, 'família ainda não mandou', 'famílias ainda não mandaram')} a autorização.</p>${btn('Cobrar todas', {ac: 'co-cobrar', dados: {id, aluno: ''}, icone: 'sino'})}</div>` : aviso('ok', '<strong>Todas as autorizações chegaram.</strong>')}
      ${tabela(['Aluno', 'Responsável', 'Telefone', 'Situação', ''], ins.map(a => { const p = S.pessoas[a], i = o.inscritos[a]; return {ir: `#/pessoa/${a}`, c: [coNome(a), `${esc(p.respNome)} <span class="menor texto-suave">(${esc(p.respPar)})</span>`, coCopiar(p.respTel, 'o telefone do responsável'), i.autorizado ? selo('Recebida', 'ok') : i.cobrado ? selo(`Cobrada em ${dm(i.cobrado)}`, 'atencao') : selo('Falta', 'atencao'), i.autorizado ? '' : `<span class="linha-p">${btn('Cobrar', {ac: 'co-cobrar', dados: {id, aluno: a}, peq: true})}${btn('Marcar recebida', {ac: 'co-autorizar', dados: {id, aluno: a}, peq: true})}</span>`]}; }), {vazioTxt: 'Ninguém inscrito ainda.'})}</div>`,
    presenca: () => `<div class="pilha"><div class="linha-entre nao-imprime"><p class="texto texto-suave">Imprima e leve no dia. Cada aluno assina ao chegar.</p>${btn('Imprimir', {ac: 'co-imprimir', icone: 'imprimir'})}</div>${coImprimeTopo(`Lista de presença · ${o.nome}`)}<div class="cartao pilha"><p class="titulo-3">${esc(o.nome)}</p><p class="menor">${dma(o.data)} · ${hr(o.hora)} · ${esc(o.local)}</p>${tabela(['Nº', 'Aluno', 'Trilha', 'Escola', 'Assinatura'], ins.map((a, i) => ({c: [i + 1, esc(nomeDe(a)), esc(coTNome(S.pessoas[a].trilha)), esc(S.pessoas[a].escola), '']})), {cartao: false, vazioTxt: 'Ninguém inscrito ainda.'})}</div></div>`,
    resultado: () => !ins.length ? vazio('Ninguém inscrito') : o.data > HOJE ? `<div class="pilha">${aviso('', `A prova é em ${dma(o.data)}. O resultado se lança depois dela.`)}</div>` : `<form class="pilha" data-envia="co-resultado" data-id="${id}">${o.resultado ? aviso('ok', '<strong>Resultado lançado.</strong> Os alunos já veem. Dá para corrigir e salvar de novo.') : aviso('atencao', 'Lance o resultado de cada aluno. Eles recebem um aviso quando você salvar.')}${tabela(['Aluno', 'Trilha', 'Resultado'], ins.map(a => ({c: [pessoa(a), esc(coTNome(S.pessoas[a].trilha)), escolha(`r-${a}`, [['', 'Escolha'], ...CO_RESULTADOS.map(x => [x, x])], o.resultado?.[a] || '', `aria-label="Resultado de ${esc(nomeDe(a))}"`)]})))}<div class="acoes"><button class="btn">Salvar o resultado</button></div></form>`,
  };
  return `<div class="pilha">${coCab(esc(o.nome), {sub: `${dma(o.data)} às ${hr(o.hora)} · ${esc(o.local)} · inscrição até ${dm(o.inscricaoAte)}`, caminho: [['#/olimpiadas', 'Olimpíadas'], [null, o.nome]], acoes: selo(sit, tom)})}
  ${o.desc ? `<p class="texto">${esc(o.desc)}</p>` : ''}
  ${numeros([{valor: ins.length, rotulo: 'Inscritos', href: `#/olimpiada/${id}`}, {valor: o.autorizacao ? ins.length - sem.length : '—', rotulo: 'Autorizações recebidas', href: `#/olimpiada/${id}/autorizacoes`}, {valor: o.autorizacao ? sem.length : '—', rotulo: 'Autorizações faltando', href: `#/olimpiada/${id}/autorizacoes`}, {valor: o.resultado ? Object.values(o.resultado).filter(x => x.startsWith('Medalha')).length : '—', rotulo: 'Medalhas', href: `#/olimpiada/${id}/resultado`}])}
  ${abas(`#/olimpiada/${id}`, [['', 'Inscritos', ins.length], ['autorizacoes', 'Autorizações', sem.length || ''], ['presenca', 'Lista de presença'], ['resultado', 'Resultado']], T[aba] ? aba : '')}
  ${aba === '' || !T[aba] ? buscador('Buscar aluno') : ''}${(T[aba] || T[''])()}${aba === '' || !T[aba] ? semResultado() : ''}</div>`;
});
ACOES['co-inscrever'] = d => { const o = S.olimpiadas.find(x => x.id === d.id); o.inscritos[d.aluno] = {em: HOJE, ...(o.autorizacao ? {autorizado: false} : {})}; notificar(d.aluno, 'Você foi inscrito numa olimpíada', `${o.nome}${o.autorizacao ? ': falta a autorização do responsável' : ''}`, `#/olimpiada/${o.id}`, 'aluno'); registrar('Olimpíadas', `Inscreveu ${nomeDe(d.aluno)} na ${o.nome}`); refazer(); avisar(`${nomeDe(d.aluno)} inscrito.`, {desfazer: () => { delete o.inscritos[d.aluno]; refazer(); }}); };
ACOES['co-desinscrever'] = async d => { const o = S.olimpiadas.find(x => x.id === d.id); if (!await confirmar(`Tirar ${esc(nomeDe(d.aluno))} da ${esc(o.nome)}?`, 'O aluno recebe um aviso. Dá para inscrever de novo enquanto a inscrição estiver aberta.', 'Tirar')) return; const antes = o.inscritos[d.aluno]; delete o.inscritos[d.aluno]; notificar(d.aluno, 'Sua inscrição foi retirada', o.nome, `#/olimpiada/${o.id}`, 'aluno'); registrar('Olimpíadas', `Tirou ${nomeDe(d.aluno)} da ${o.nome}`); refazer(); avisar('Inscrição retirada.', {desfazer: () => { o.inscritos[d.aluno] = antes; refazer(); }}); };
ACOES['co-cobrar'] = d => { const o = S.olimpiadas.find(x => x.id === d.id), v = d.aluno ? [d.aluno] : coSemAutorizacao(o); for (const a of v) { o.inscritos[a].cobrado = HOJE; notificar(a, 'Falta a autorização do responsável', `${o.nome}: peça para a sua família assinar até ${dm(o.inscricaoAte)}`, `#/olimpiada/${o.id}`, 'aluno'); } registrar('Olimpíadas', `Cobrou ${plural(v.length, 'autorização', 'autorizações')} da ${o.nome}`); refazer(); avisar(`${plural(v.length, 'família cobrada', 'famílias cobradas')}: aviso no site para o aluno e e-mail para o responsável.`); };
ACOES['co-autorizar'] = d => { const o = S.olimpiadas.find(x => x.id === d.id); o.inscritos[d.aluno].autorizado = true; registrar('Olimpíadas', `Marcou a autorização de ${nomeDe(d.aluno)} para a ${o.nome}`); refazer(); avisar('Autorização marcada como recebida.', {desfazer: () => { o.inscritos[d.aluno].autorizado = false; refazer(); }}); };
ACOES['co-imprimir'] = () => { try { window.print(); } catch (e) { console.error('O navegador não abriu a impressão.', e); avisar('Não deu para abrir a impressão. Use Ctrl + P.', {tom: 'erro'}); } };
ENVIA['co-resultado'] = (d, f) => {
  const o = S.olimpiadas.find(x => x.id === f.dataset.id), r = {...(o.resultado || {})};
  for (const [k, v] of Object.entries(d)) if (k.startsWith('r-') && v) r[k.slice(2)] = v;
  if (!Object.keys(r).length) return avisar('Escolha o resultado de pelo menos um aluno.', {tom: 'erro'});
  o.resultado = r; for (const [a, v] of Object.entries(r)) notificar(a, 'Saiu o resultado da olimpíada', `${o.nome}: ${v}`, `#/olimpiada/${o.id}`, 'aluno');
  registrar('Olimpíadas', `Lançou o resultado da ${o.nome}`); refazer(); avisar('Resultado salvo. Os alunos foram avisados.');
};

/* ---------- Certificados ---------- */
const coTrilhasEnc = () => Object.values(S.trilhas).filter(t => !t.ativa && (papel() === 'admin' || t.coord === euId()));
const coHorasDa = t => Math.round(soma(Object.values(S.aulas).filter(a => S.ofertas[a.of]?.trilha === t && !a.cancelada), a => (+a.fim.slice(0, 2) * 60 + +a.fim.slice(3) - +a.ini.slice(0, 2) * 60 - +a.ini.slice(3)) / 60));
function coParticipantes(t) {
  const os = Object.values(S.ofertas).filter(o => o.trilha === t).map(o => o.id);
  const ids = unico([...S.avaliacoes.filter(a => os.includes(a.of)).flatMap(a => Object.keys(S.respostas[a.id] || {})), ...(S.certificados || []).filter(c => c.trilha === t).map(c => c.aluno)]).filter(id => S.pessoas[id]);
  return ids.map(id => { const c = (S.certificados || []).find(x => x.trilha === t && x.aluno === id), fs = os.map(o => frequencia(id, o).pct); return {id, cert: c, freq: c?.freq ?? S.coFreqEnc?.[t]?.[id] ?? (fs.length ? Math.round(soma(fs, x => x) / fs.length) : 100)}; }).sort((a, b) => nomeDe(a.id).localeCompare(nomeDe(b.id)));
}
tela(GESTAO, 'certificados', 'Certificados', ([tSel = '']) => {
  const ts = coTrilhasEnc(), t = ts.some(x => x.id === tSel) ? tSel : ts[0]?.id;
  if (!t) return `${coCab('Certificados', {sub: `Quem termina uma trilha com pelo menos ${FREQ_MIN()}% de frequência tem direito ao certificado.`})}${vazio('Nenhuma trilha sua terminou ainda', 'Quando uma trilha for encerrada, os certificados aparecem aqui.')}`;
  const v = coParticipantes(t), podem = v.filter(x => !x.cert && x.freq >= FREQ_MIN());
  return `<div class="pilha">${coCab('Certificados', {sub: `Quem termina uma trilha com pelo menos ${FREQ_MIN()}% de frequência tem direito. ${esc(trilhaNome(t))} terminou em ${esc(S.trilhas[t].fimTxt || '')}, com ${coHorasDa(t)} horas de aula.`, acoes: podem.length ? btn(`Emitir ${plural(podem.length, 'certificado', 'certificados')}`, {ac: 'co-emitir', dados: {t, aluno: ''}, tipo: 'principal', icone: 'certificado'}) : ''})}
  ${ts.length > 1 ? abas('#/certificados', ts.map(x => [x.id, x.nome]), t) : ''}
  ${numeros([{valor: v.length, rotulo: 'Terminaram'}, {valor: v.filter(x => x.cert).length, rotulo: 'Emitidos'}, {valor: podem.length, rotulo: 'Podem receber'}, {valor: v.filter(x => x.freq < FREQ_MIN()).length, rotulo: 'Sem direito'}])}
  ${tabela(['Aluno', ['Frequência'], ['Horas'], 'Situação', ''], v.map(x => ({ir: x.cert ? `#/certificado/${x.cert.id}` : '', c: [coNome(x.id), `${x.freq}%`, coHorasDa(t), x.cert ? selo(`Emitido · ${x.cert.codigo}`, 'ok') : x.freq >= FREQ_MIN() ? selo('Pode receber', 'destaque') : selo(`Sem direito: abaixo de ${FREQ_MIN()}%`, 'erro'), !x.cert && x.freq >= FREQ_MIN() ? btn('Emitir', {ac: 'co-emitir', dados: {t, aluno: x.id}, peq: true}) : '']})), {vazioTxt: 'Ninguém terminou esta trilha.'})}</div>`;
});
ACOES['co-emitir'] = async d => {
  const v = coParticipantes(d.t).filter(x => !x.cert && x.freq >= FREQ_MIN() && (!d.aluno || x.id === d.aluno));
  if (!v.length) return avisar('Ninguém para emitir.', {tom: 'erro'});
  if (!d.aluno && !await confirmar(`Emitir ${plural(v.length, 'certificado', 'certificados')}?`, `${v.map(x => esc(nomeDe(x.id))).join(', ')} recebem o certificado de ${esc(trilhaNome(d.t))} e um aviso no site.`, 'Emitir')) return;
  let n = (S.certificados || []).length + 142;
  for (const x of v) { const c = {id: novoId('ct'), aluno: x.id, trilha: d.t, em: HOJE, horas: coHorasDa(d.t), freq: x.freq, codigo: `NES-${d.t.toUpperCase()}${String(S.trilhas[d.t].ano).slice(2)}-${String(n++).padStart(4, '0')}`}; S.certificados.push(c); notificar(x.id, 'Seu certificado está pronto', trilhaNome(d.t), '#/inicio', 'aluno'); }
  registrar('Certificados', `Emitiu ${plural(v.length, 'certificado', 'certificados')} de ${trilhaNome(d.t)}`); refazer(); avisar(`${plural(v.length, 'certificado emitido', 'certificados emitidos')}.`);
};
PAI.certificado = 'certificados';
tela(GESTAO, 'certificado', 'Certificado', ([id]) => {
  const c = (S.certificados || []).find(x => x.id === id);
  if (!c || !coTrilhasEnc().some(t => t.id === c.trilha)) return coNaoAchou('Certificado não encontrado', 'O código pode estar errado, ou o certificado é de outra trilha.', '#/certificados', 'Voltar para Certificados');
  const t = S.trilhas[c.trilha];
  return `<div class="pilha">${coCab(`Certificado de ${esc(nomeDe(c.aluno))}`, {caminho: [['#/certificados', 'Certificados'], [null, nomeDe(c.aluno)]], acoes: `${btn('Imprimir', {ac: 'co-imprimir', tipo: 'principal', icone: 'imprimir'})}${btn('Abrir a ficha', {href: `#/pessoa/${c.aluno}`})}`})}
  <article class="cartao pilha-g centro media"><p class="rotulo">${esc(S.config?.instituicao || 'NES')}</p><p class="titulo">Certificado</p>
  <p class="texto">Certificamos que <strong>${esc(nomeDe(c.aluno))}</strong> participou do <strong>${esc(trilhaNome(c.trilha))}</strong>, curso de matemática olímpica do ${esc(S.config?.programa || 'PETI 2027')}, concluído em ${esc(t.fimTxt || dma(c.em))}, com carga horária de ${c.horas} horas e frequência de ${c.freq}%.</p>
  <p class="menor">Emitido em ${dma(c.em)} · código <span class="numero">${esc(c.codigo)}</span></p><p class="menor texto-suave">${esc(nomeDe(t.coord))} · coordenação da trilha</p></article></div>`;
});

/* ---------- Mensagens aos alunos (com "Li e entendi") ---------- */
tela(GESTAO, 'mensagens', 'Mensagens aos alunos', () => {
  const v = coMensagens();
  return `<div class="pilha">${coCab('Mensagens aos alunos', {sub: 'Mensagem importante fica no alto do início do aluno até ele clicar em "Li e entendi". Você vê quem já leu.', acoes: btn('Escrever mensagem', {href: '#/nova-mensagem', tipo: 'principal', icone: 'recado'})})}
  ${v.length ? `<div class="pilha">${v.map(m => { const al = alunosDaTrilha(m.trilha), n = al.filter(p => m.lidos.includes(p.id)).length; return cartaoLink({ir: `#/mensagem/${m.id}`, titulo: esc(m.titulo), topo: `<div class="linha-p">${m.prioridade ? selo('Importante', 'aviso') : selo('Aviso')}<span class="menor texto-suave">${esc(coTNome(m.trilha))} · ${esc(nomeDe(m.por))} · ${quando(m.data, m.hora)}</span></div>`, txt: esc(m.txt), corpo: `<div class="linha">${progresso(n, al.length, {tom: n === al.length ? 'ok' : ''})}<span class="menor">${n === al.length ? 'Todos leram' : `${al.length - n} ainda não ${al.length - n === 1 ? 'leu' : 'leram'}`}</span></div>`}); }).join('')}</div>` : vazio('Nenhuma mensagem enviada', 'Use "Escrever mensagem" para falar com todos os alunos de uma trilha.')}</div>`;
});
tela(GESTAO, 'nova-mensagem', 'Escrever mensagem', () => {
  const ts = minhasTrilhas();
  return `<div class="estreita pilha">${coCab('Escrever mensagem', {sub: 'Vai para todos os alunos da trilha, no sininho e no início.', caminho: [['#/mensagens', 'Mensagens aos alunos'], [null, 'Nova']]})}
  <form class="cartao pilha" data-envia="co-nova-mensagem">${campo('Para', escolha('trilha', ts.map(t => [t, `${coTNome(t)} (${plural(alunosDaTrilha(t).length, 'aluno', 'alunos')})`]), ts[0]))}${campo('Título', entrada('titulo', '', 'text', 'maxlength="90"'), {ajuda: 'Curto e direto. Ex.: "Sábado tem simulado presencial".'})}${campo('Mensagem', area('txt', '', 6))}
  ${marcar('prio', 'Importante: fica no alto até o aluno clicar em "Li e entendi"')}${marcar('familia', 'Mandar também por e-mail aos responsáveis')}
  <div class="acoes"><button class="btn">Revisar e enviar</button>${btn('Cancelar', {href: '#/mensagens'})}</div></form></div>`;
});
ENVIA['co-nova-mensagem'] = async d => {
  if (!String(d.titulo || '').trim() || !String(d.txt || '').trim()) return avisar('Escreva o título e a mensagem.', {tom: 'erro'});
  const al = alunosDaTrilha(d.trilha);
  if (!await confirmar(`Enviar para ${plural(al.length, 'aluno', 'alunos')} do ${esc(coTNome(d.trilha))}?`, `<strong>${esc(d.titulo.trim())}</strong><br>${esc(d.txt.trim())}${'prio' in d ? '<br><br>Marcada como importante.' : ''}${'familia' in d ? '<br>Os responsáveis também recebem por e-mail.' : ''}`, 'Enviar', {cancelar: 'Voltar e mudar'})) return;
  const id = novoId('m');
  S.avisos.unshift({id, trilha: d.trilha, prioridade: 'prio' in d, titulo: d.titulo.trim(), txt: d.txt.trim(), por: euId(), data: HOJE, hora: AGORA, lidos: [], familia: 'familia' in d});
  al.forEach(p => notificar(p.id, 'Mensagem da coordenação', d.titulo.trim(), `#/mensagem/${id}`, 'aluno'));
  registrar('Mensagens', `Enviou a mensagem "${d.titulo.trim()}" para ${trilhaNome(d.trilha)}`); salvar(); ir(`#/mensagem/${id}`); avisar('Mensagem enviada.');
};
tela(GESTAO, 'mensagem', 'Mensagem', ([id]) => {
  const m = S.avisos.find(a => a.id === id && a.trilha);
  if (!m || !minhasTrilhas().includes(m.trilha)) return coNaoAchou('Mensagem não encontrada', 'Ela pode ter sido apagada ou ser de outra trilha.', '#/mensagens', 'Voltar para Mensagens');
  const al = alunosDaTrilha(m.trilha), leram = al.filter(p => m.lidos.includes(p.id)), nao = al.filter(p => !m.lidos.includes(p.id));
  const lista = (v, vz) => tabela(['Aluno', 'Telefone', 'Responsável'], v.map(p => ({ir: `#/pessoa/${p.id}`, c: [coNome(p.id), `<span class="numero">${esc(p.tel)}</span>`, `${esc(p.respNome)} <span class="menor texto-suave">${esc(p.respTel)}</span>`]})), {vazioTxt: vz});
  return `<div class="pilha-g">${coCab(esc(m.titulo), {sub: `${esc(coTNome(m.trilha))} · ${esc(nomeDe(m.por))} · ${quando(m.data, m.hora)}`, caminho: [['#/mensagens', 'Mensagens aos alunos'], [null, m.titulo]], acoes: `${nao.length ? btn('Lembrar quem não leu', {ac: 'co-lembrar-msg', dados: {id}, tipo: 'principal', icone: 'sino'}) : ''}${btn('Apagar', {ac: 'co-apagar-msg', dados: {id}, tipo: 'perigo', icone: 'lixo'})}`})}
  <div class="cartao pilha"><div class="linha-p">${m.prioridade ? selo('Importante: pede "Li e entendi"', 'aviso') : selo('Aviso')}${m.familia ? selo('Também por e-mail aos responsáveis') : ''}${m.lembrado ? selo(`Lembrete enviado em ${dm(m.lembrado)}`, 'destaque') : ''}</div><p class="texto">${esc(m.txt)}</p></div>
  ${numeros([{valor: leram.length, rotulo: m.prioridade ? 'Clicaram em "Li e entendi"' : 'Leram'}, {valor: nao.length, rotulo: 'Ainda não leram'}, {valor: `${al.length ? Math.round(leram.length / al.length * 100) : 0}%`, rotulo: 'Da trilha'}])}
  <div class="grade-2">${secao('Ainda não leram', lista(nao, 'Todos já leram.'))}${secao('Já leram', lista(leram, 'Ninguém leu ainda.'))}</div></div>`;
});
ACOES['co-lembrar-msg'] = d => { const m = S.avisos.find(a => a.id === d.id), v = alunosDaTrilha(m.trilha).filter(p => !m.lidos.includes(p.id)); v.forEach(p => notificar(p.id, 'Lembrete: mensagem da coordenação', m.titulo, `#/mensagem/${m.id}`, 'aluno')); m.lembrado = HOJE; registrar('Mensagens', `Lembrou ${plural(v.length, 'aluno', 'alunos')} de ler "${m.titulo}"`); refazer(); avisar(`Lembrete enviado para ${plural(v.length, 'aluno', 'alunos')}.`); };
ACOES['co-apagar-msg'] = async d => { const m = S.avisos.find(a => a.id === d.id); if (!await confirmarExclusao(`Apagar "${esc(m.titulo)}"?`, 'A mensagem some do início e do sininho de todos os alunos, e a lista de quem leu se perde.', {ok: 'Apagar'})) return; S.avisos = S.avisos.filter(a => a.id !== m.id); registrar('Mensagens', `Apagou a mensagem "${m.titulo}"`); salvar(); ir('#/mensagens'); avisar('Mensagem apagada.'); };

/* ---------- Contato com as famílias ---------- */
PAI.familia = 'familias';
tela(GESTAO, 'familias', 'Contato com as famílias', ([aba = '']) => {
  const v = coFamilias(), al = coAlunos();
  const corpo = aba === 'responsaveis' ? `<div class="pilha"><div class="filtros-linha">${buscador('Buscar aluno ou responsável')}${coSelTrilha()}</div>${tabela(['Aluno', 'Responsável', 'Telefone', 'E-mail', 'Emergência'], al.map(p => ({busca: `${p.nome} ${p.respNome}`, ir: `#/pessoa/${p.id}`, c: [coNome(p.id), `${esc(p.respNome)} <span class="menor texto-suave">(${esc(p.respPar)})</span>`, coCopiar(p.respTel, 'o telefone do responsável'), esc(p.respEmail), `${esc(p.emergNome)} <span class="menor numero">${esc(p.emergTel)}</span>`]})))}${semResultado()}</div>`
    : tabela(['Assunto', 'Tipo', 'Data', 'Trilha', ['Confirmaram']], v.map(f => ({ir: `#/familia/${f.id}`, c: [esc(f.titulo), f.tipo === 'Reunião' ? selo('Reunião', 'destaque') : selo('Mensagem'), `${dma(f.data)}${f.hora ? ' · ' + hr(f.hora) : ''}`, esc(coTNome(f.trilha)), f.tipo === 'Reunião' ? `${f.confirmados.length}/${alunosDaTrilha(f.trilha).length}` : '—']})), {vazioTxt: 'Nenhuma reunião ou mensagem às famílias ainda.'});
  return `<div class="pilha">${coCab('Contato com as famílias', {sub: 'Os alunos têm de 12 a 17 anos: a família precisa saber das reuniões, das olimpíadas e de quem está com dificuldade.', acoes: btn('Marcar reunião ou mandar recado', {ac: 'co-nova-familia', tipo: 'principal', icone: 'familia'})})}${abas('#/familias', [['', 'Reuniões e recados', v.length], ['responsaveis', 'Responsáveis']], aba)}${corpo}</div>`;
});
ACOES['co-nova-familia'] = async () => {
  const ts = minhasTrilhas();
  const r = await janela({titulo: 'Reunião ou recado para as famílias', largo: true, ok: 'Enviar', corpo: `<div class="pilha">${campo('Tipo', escolha('tipo', [['Reunião', 'Reunião (pede confirmação)'], ['Mensagem', 'Recado']], 'Reunião'))}${campo('Para', escolha('trilha', ts.map(t => [t, coTNome(t)]), ts[0]))}${campo('Assunto', entrada('titulo'))}<div class="grade-2">${campo('Data', entrada('data', somaDias(HOJE, 10), 'date'))}${campo('Horário', entrada('hora', '10:00', 'time'))}</div>${campo('Local ou link', entrada('local', 'On-line (link no e-mail)'))}${campo('Texto', area('txt', '', 3))}</div>`, valida: x => !String(x.titulo || '').trim() ? 'Escreva o assunto.' : !x.data ? 'Escolha a data.' : ''});
  if (!r) return; const id = novoId('fm');
  S.familias.push({id, trilha: r.trilha, titulo: r.titulo.trim(), tipo: r.tipo, data: r.data, hora: r.hora, local: r.local, txt: String(r.txt || '').trim(), por: euId(), enviada: HOJE, confirmados: []});
  alunosDaTrilha(r.trilha).forEach(p => notificar(p.id, 'Recado para a sua família', r.titulo.trim(), '#/inicio', 'aluno'));
  registrar('Famílias', `Enviou "${r.titulo.trim()}" às famílias de ${trilhaNome(r.trilha)}`); salvar(); ir(`#/familia/${id}`); avisar('Enviado por e-mail aos responsáveis e avisado aos alunos.');
};
tela(GESTAO, 'familia', 'Contato com as famílias', ([id]) => {
  const f = coFamilias().find(x => x.id === id);
  if (!f) return coNaoAchou('Não encontrado', 'Esta reunião ou este recado não existe, ou é de outra trilha.', '#/familias', 'Voltar');
  const al = alunosDaTrilha(f.trilha), sim = al.filter(p => f.confirmados.includes(p.id)), nao = al.filter(p => !f.confirmados.includes(p.id)), reuniao = f.tipo === 'Reunião';
  const lista = (v, conf) => tabela(['Aluno', 'Responsável', 'Telefone', ''], v.map(p => ({ir: `#/pessoa/${p.id}`, c: [coNome(p.id), esc(p.respNome), coCopiar(p.respTel, 'o telefone do responsável'), reuniao ? btn(conf ? 'Desmarcar' : 'Confirmou', {ac: 'co-confirmar-familia', dados: {id, aluno: p.id}, peq: true}) : '']})), {vazioTxt: conf ? 'Ninguém confirmou ainda.' : 'Todas as famílias confirmaram.'});
  return `<div class="pilha-g">${coCab(esc(f.titulo), {sub: `${f.tipo} · ${esc(coTNome(f.trilha))} · ${dma(f.data)}${f.hora ? ' às ' + hr(f.hora) : ''}${f.local ? ' · ' + esc(f.local) : ''}`, caminho: [['#/familias', 'Contato com as famílias'], [null, f.titulo]], acoes: reuniao && nao.length && f.data >= HOJE ? btn('Lembrar quem não confirmou', {ac: 'co-lembrar-familia', dados: {id}, tipo: 'principal', icone: 'sino'}) : ''})}
  ${f.txt ? `<p class="texto">${esc(f.txt)}</p>` : ''}
  ${reuniao ? `${numeros([{valor: sim.length, rotulo: 'Confirmaram'}, {valor: nao.length, rotulo: 'Sem resposta'}, {valor: `${al.length ? Math.round(sim.length / al.length * 100) : 0}%`, rotulo: 'Da trilha'}])}<div class="grade-2">${secao('Sem resposta', lista(nao, false))}${secao('Confirmaram', lista(sim, true))}</div>` : `${aviso('', `Enviado em ${dma(f.enviada)} por e-mail aos responsáveis de ${plural(al.length, 'aluno', 'alunos')}. Recado não pede confirmação.`)}${secao('Quem recebeu', lista(al, true))}`}</div>`;
});
ACOES['co-confirmar-familia'] = d => { const f = S.familias.find(x => x.id === d.id), tem = f.confirmados.includes(d.aluno); f.confirmados = tem ? f.confirmados.filter(a => a !== d.aluno) : [...f.confirmados, d.aluno]; refazer(); avisar(tem ? 'Confirmação desmarcada.' : `Confirmação da família de ${primeiroNome(d.aluno)} marcada.`); };
ACOES['co-lembrar-familia'] = d => { const f = S.familias.find(x => x.id === d.id), v = alunosDaTrilha(f.trilha).filter(p => !f.confirmados.includes(p.id)); v.forEach(p => notificar(p.id, 'Lembrete para a sua família', `${f.titulo}: ${dm(f.data)}`, '#/inicio', 'aluno')); registrar('Famílias', `Lembrou ${plural(v.length, 'família', 'famílias')} sobre "${f.titulo}"`); refazer(); avisar(`Lembrete enviado a ${plural(v.length, 'família', 'famílias')} (e-mail ao responsável e aviso ao aluno).`); };

/* ---------- Relatórios prontos para imprimir ---------- */
const CO_RELATORIOS = {
  frequencia: ['Frequência por disciplina', 'Aulas dadas, frequência média e quantos estão abaixo do mínimo.'],
  risco: ['Alunos em risco', `Frequência abaixo do mínimo ou média baixa, com o acompanhamento de cada um.`],
  notas: ['Notas por prova', 'Cada prova e lista: entregas, situação e média da turma.'],
  olimpiadas: ['Olimpíadas', 'Inscritos, autorizações e resultados.'],
};
PAI.relatorio = 'relatorios';
tela(GESTAO, 'relatorios', 'Relatórios', () => `<div class="pilha">${coCab('Relatórios', {sub: `Prontos para imprimir ou levar à reunião. Cada um mostra ${papel() === 'admin' ? 'todas as trilhas, ou a que você escolher' : 'as suas trilhas'}.`})}<div class="grade-2">${Object.entries(CO_RELATORIOS).map(([k, [t, txt]]) => cartaoLink({ir: `#/relatorio/${k}`, titulo: t, txt})).join('')}</div></div>`);
tela(GESTAO, 'relatorio', 'Relatório', ([tipo]) => {
  const r = CO_RELATORIOS[tipo]; if (!r) return coNaoAchou('Relatório não encontrado', 'Escolha um dos relatórios prontos.', '#/relatorios', 'Ver os relatórios');
  const ts = coTs(), os = coOfs(ts), ids = os.map(o => o.id);
  const corpo = {
    frequencia: () => tabela(['Disciplina', 'Trilha', 'Professor', ['Aulas dadas'], 'Frequência média', [`Abaixo de ${FREQ_MIN()}%`]], os.map(o => ({ir: `#/disciplina/${o.id}`, c: [esc(o.nome), esc(coTNome(o.trilha)), esc(nomeDe(o.prof)), aulasDa(o.id).filter(a => !a.cancelada && aulaPassou(a)).length, barraFreq(freqOferta(o.id), {rotulo: `Frequência média em ${o.nome}`}), alunosDa(o.id).filter(a => emAlerta(a.id, o.id)).length]}))),
    risco: () => { const v = coAlunos(ts).filter(p => coEmRisco(p.id) || (coMedia(p.id) ?? 10) < coNotaMin()); return tabela(['Aluno', 'Trilha', 'Frequência baixa em', ['Média'], 'Acompanhamento'], v.map(p => { const c = coCasoAberto(p.id); return {ir: `#/pessoa/${p.id}`, c: [coNome(p.id), esc(coTNome(p.trilha)), coRiscoEm(p.id).map(o => `${esc(o.nome)} (${frequencia(p.id, o.id).pct}%)`).join(', ') || '—', coNota(coMedia(p.id)), c ? selo(`Desde ${dm(c.aberto)}`, 'destaque') : selo('Sem acompanhamento', 'erro')]}; }), {vazioTxt: 'Nenhum aluno em risco.'}); },
    notas: () => tabela(['Prova ou lista', 'Disciplina', 'Data', 'Situação', ['Entregas'], ['Média da turma']], S.avaliacoes.filter(a => ids.includes(a.of) && !a.rascunho).sort((a, b) => a.ini.localeCompare(b.ini)).map(a => ({ir: `#/estatisticas/${a.id}`, c: [esc(a.titulo), esc(of(a.of).nome), dm(a.ini), seloSit(a), `${Object.keys(S.respostas[a.id] || {}).length}/${alunosDa(a.of).length}`, nota10(mediaTurma(a))]})), {vazioTxt: 'Nenhuma prova ainda.'}),
    olimpiadas: () => tabela(['Olimpíada', 'Data', ['Inscritos'], ['Autorizados'], 'Resultados'], coOlimps().map(o => { const ins = coInscritos(o); return {ir: `#/olimpiada/${o.id}`, c: [esc(o.nome), dma(o.data), ins.length, o.autorizacao ? ins.length - coSemAutorizacao(o).length : '—', o.resultado ? ins.filter(a => o.resultado[a]).map(a => `${esc(nomeDe(a))}: ${esc(o.resultado[a])}`).join('<br>') || '—' : '<span class="texto-suave">Ainda não</span>']}; })),
  }[tipo]();
  return `<div class="pilha">${coCab(r[0], {sub: `${esc(r[1])} ${esc(ts.map(coTNome).join(', '))} · ${dma(HOJE)}.`, caminho: [['#/relatorios', 'Relatórios'], [null, r[0]]], acoes: btn('Imprimir', {ac: 'co-imprimir', tipo: 'principal', icone: 'imprimir'})})}<div class="filtros-linha nao-imprime">${coSelTrilha()}</div>${coImprimeTopo(r[0])}${corpo}</div>`;
});

/* ---------- Busca rápida: casos, olimpíadas, mensagens e relatórios ---------- */
BUSCA_FONTES.push(() => !ehGestao() ? [] : [
  ...coCasos().map(c => ({t: `Acompanhamento de ${nomeDe(c.aluno)}`, sub: c.motivo, ir: `#/caso/${c.id}`, tipo: 'Caso'})),
  ...coOlimps().map(o => ({t: o.nome, sub: dma(o.data), ir: `#/olimpiada/${o.id}`, tipo: 'Olimpíada'})),
  ...coMensagens().map(m => ({t: m.titulo, sub: `${coTNome(m.trilha)} · ${dm(m.data)}`, ir: `#/mensagem/${m.id}`, tipo: 'Mensagem'})),
  ...Object.entries(CO_RELATORIOS).map(([k, [t]]) => ({t, sub: 'Relatório', ir: `#/relatorio/${k}`, tipo: 'Relatório'})),
]);

/* ---------- Mapa de telas ---------- */
MAPA.push({grupo: 'Coordenação: Paulo (PETI 3 Regular)', quem: ['paulo', 'coord'], telas: [
  ['inicio', 'Início com pendências'], ['alunos', 'Alunos'], ['alunos/risco', 'Alunos em risco'], ['alunos/incompleta', 'Fichas incompletas (vazio)'], ['alunos/sabatista', 'Sabatistas'], ['alunos/especial', 'Condição especial'], ['alunos/acompanhamento', 'Em acompanhamento'],
  ['pessoa/bruna', 'Ficha de Bruna: resumo'], ['pessoa/bruna/dados', 'Ficha: dados (ordem da coordenação)'], ['pessoa/bruna/notas', 'Ficha: notas e frequência'], ['pessoa/bruna/acompanhamento', 'Ficha: acompanhamento'], ['pessoa/bruna/anotacoes', 'Ficha: anotações'], ['pessoa/bruna/historico', 'Ficha: histórico'],
  ['pessoa/ana/dados', 'Ficha de Ana (sabatista)'], ['pessoa/joao', 'Ficha de João (condição especial)'], ['pessoa/diego', 'Ficha de Diego (saúde, sem caso)'], ['pessoa/nina', 'Ficha de outra trilha (sem acesso)'],
  ['pessoa/helena', 'Ficha da equipe: Helena'], ['pessoa/helena/disciplinas', 'Equipe: disciplinas e turmas'], ['pessoa/julia', 'Monitora que é aluna de outra trilha'],
  ['acompanhamento', 'Acompanhamento: abertos'], ['acompanhamento/encerrados', 'Acompanhamento: encerrados (vazio)'], ['caso/k1', 'Caso de Bruna (retorno hoje)'], ['novo-caso/diego', 'Novo caso'], ['caso/k2', 'Caso sigiloso de outra trilha (sem acesso)'],
  ['equipe', 'Professores e monitores'], ['substituicoes', 'Substituições abertas'], ['substituicoes/resolvidas', 'Substituições resolvidas'], ['notas', 'Notas da trilha'],
  ['olimpiadas', 'Olimpíadas'], ['olimpiada/obmep', 'Olimpíada: inscritos'], ['olimpiada/obmep/autorizacoes', 'Olimpíada: autorizações'], ['olimpiada/obmep/presenca', 'Lista de presença'], ['olimpiada/canguru/resultado', 'Resultado lançado'], ['olimpiada/obmep/resultado', 'Resultado antes da prova'],
  ['certificados', 'Certificados'], ['certificado/ct1', 'Certificado para imprimir'],
  ['mensagens', 'Mensagens aos alunos'], ['nova-mensagem', 'Escrever mensagem'], ['mensagem/m1', 'Quem leu e quem não leu'],
  ['familias', 'Contato com as famílias'], ['familias/responsaveis', 'Responsáveis'], ['familia/fm1', 'Reunião: confirmações'], ['familia/fm2', 'Recado às famílias'],
  ['relatorios', 'Relatórios'], ['relatorio/frequencia', 'Relatório: frequência'], ['relatorio/risco', 'Relatório: alunos em risco'], ['relatorio/notas', 'Relatório: notas por prova'], ['relatorio/olimpiadas', 'Relatório: olimpíadas'],
]});
MAPA.push({grupo: 'Coordenação: Marta (duas trilhas, caso sigiloso)', quem: ['marta', 'coord'], telas: [
  ['inicio', 'Início com duas trilhas'], ['alunos', 'Alunos de duas trilhas'], ['caso/k2', 'Caso sigiloso com encaminhamento'], ['caso/k3', 'Caso encerrado'], ['acompanhamento/encerrados', 'Casos encerrados'],
  ['pessoa/nina/acompanhamento', 'Ficha com caso sigiloso'], ['mensagem/m3', 'Mensagem do PETI 3 Avançado'], ['equipe', 'Equipe de duas trilhas'], ['substituicoes', 'Sem pedido aberto'], ['certificados', 'Sem trilha encerrada'],
]});
MAPA.push({grupo: 'Coordenação vista pela administração (Sônia)', quem: ['sonia', 'admin'], telas: [
  ['pessoa/bruna', 'Admin vendo a ficha de Bruna'], ['pessoa/ravi', 'Ficha incompleta de Ravi'], ['pessoa/ravi/dados', 'Ravi: o que falta'], ['pessoa/renato', 'Ficha da equipe (admin)'], ['caso/k2', 'Caso sigiloso (admin vê)'],
  ['notas', 'Notas (admin)'], ['olimpiadas', 'Olimpíadas de todas as trilhas'], ['certificados', 'Certificados de duas trilhas'], ['mensagens', 'Mensagens de todas as trilhas'], ['relatorio/risco', 'Alunos em risco (todas as trilhas)'],
]});
