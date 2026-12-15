/* Olimpo · modelo 6 · telas que servem a todos os perfis: entrar, notificações, minha conta e a ficha da pessoa. */

/* ---------- Faixa da demonstração ---------- */
const DEMO = [['lucas', 'aluno', 'Aluno'], ['julia', 'monitor', 'Monitor (e aluno)'], ['helena', 'prof', 'Professor'], ['paulo', 'coord', 'Coordenação'], ['sonia', 'admin', 'Admin']];
const demoHTML = () => `<span>Protótipo com dados fictícios. Entrar como:</span><span class="grupo-demo">${DEMO.map(([p, pap, t]) => `<button type="button" data-ac="demo" data-p="${p}" data-papel="${pap}" aria-pressed="${S.sessao?.pessoa === p}">${t}</button>`).join('')}</span><span class="flex-1"></span><a href="#/mapa">Ver todas as telas</a><button type="button" data-ac="recomecar">Recomeçar</button>`;
ACOES.demo = d => entrarComo(d.p, d.papel);
ACOES.recomecar = async () => {
  if (!await confirmar('Recomeçar a demonstração?', 'Tudo o que você fez aqui (provas, justificativas, mensagens) volta ao ponto inicial.', 'Recomeçar', {perigo: true})) return;
  const s = S.sessao; S = {...criarEstado(), versao: VERSAO, sessao: s}; refazer(); avisar('Demonstração recomeçada.');
};

/* ---------- Entrar ---------- */
tela('livre', 'entrar', 'Entrar', () => `<div class="entrar"><div class="lado"><h1>Olimpo</h1><p>Aulas, provas, notas e frequência do PETI 2027 num lugar só.</p></div>
<form class="form" data-envia="entrar" novalidate><h1 tabindex="-1" style="font-size:30px" class="mb-5">Entrar</h1>
${campo('E-mail', entrada('email', 'lucas.andrade@exemplo.com', 'email', 'autocomplete="username"'))}${campo('Senha', entrada('senha', 'demonstracao', 'password', 'autocomplete="current-password"'))}
<button class="btn w-full">Entrar</button><p class="mt-4"><a href="#/senha">Esqueci a senha ou é o meu primeiro acesso</a></p>
<p class="fraco mt-6">Neste protótipo, qualquer e-mail das contas de teste entra. Ou escolha um perfil na faixa do alto.</p></form></div>`, {cheia: true});
ENVIA.entrar = d => {
  const p = Object.values(S.pessoas).find(x => x.email === d.email.trim().toLowerCase());
  if (!p) return avisar('E-mail ou senha não conferem. Tente lucas.andrade@exemplo.com.', {tom: 'erro-t'});
  if (p.papeis.length > 1) { S.sessao = {pessoa: p.id, papel: p.papeis[0]}; salvar(); return ir('#/escolher'); }
  entrarComo(p.id, p.papeis[0]);
};
tela('livre', 'senha', 'Criar ou trocar a senha', () => `<div class="entrar"><div class="lado"><h1>Olimpo</h1><p>Vamos mandar um link para você criar a sua senha.</p></div><form class="form" data-envia="senha" novalidate><a class="volta" href="#/entrar">${ico('volta', 16)}Voltar</a><h1 tabindex="-1" style="font-size:30px" class="mb-3">Criar ou trocar a senha</h1><p>Use o e-mail que você informou na inscrição.</p>${campo('E-mail', entrada('email', '', 'email'))}<button class="btn w-full">Enviar o link</button></form></div>`, {cheia: true});
ENVIA.senha = d => { if (!/.+@.+\..+/.test(d.email)) return avisar('Escreva um e-mail completo, como nome@exemplo.com.', {tom: 'erro-t'}); avisar('Se este e-mail tiver cadastro, o link chega em alguns minutos.'); ir('#/entrar'); };
const perfisHTML = (p, atual) => S.pessoas[p].papeis.map(x => `<button type="button" class="opcao-perfil" data-ac="trocar" data-papel="${x}" ${x === atual ? 'aria-current="true"' : ''}><span class="q"><strong>${PAPEL_CURTO[x]}</strong><small>${esc(escopoTxt(p, x))}</small></span>${x === atual ? selo('em uso', 'cor') : `<span class="faz">Usar ${ico('seta', 16)}</span>`}</button>`).join('');
tela(TODOS, 'escolher', 'Escolher o perfil', () => `${cab(`Olá, ${primeiroNome(S.sessao.pessoa)}. Como você quer entrar?`, 'Você pode trocar a qualquer momento no botão "Trocar perfil", no alto da tela.')}<div class="bloco" style="padding:0;max-width:520px;overflow:hidden">${perfisHTML(S.sessao.pessoa, null)}</div>`);

/* ---------- Topo: menu, tema, sininho e troca de perfil ---------- */
ACOES.menu = () => $('#menu')?.classList.toggle('aberto');
ACOES.tema = () => {
  const t = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem('peti-tema', t); } catch (e) { console.warn('O tema não ficou salvo neste navegador.', e); }
};
const notifHTML = n => `<a class="notif ${n.lida ? '' : 'nova'}" href="${n.link}" data-ac="abrir-notif" data-id="${n.id}"><strong>${esc(n.titulo)}</strong><span>${esc(n.txt)}</span><small>${quando(n.data, n.hora)}</small></a>`;
ACOES.sino = () => { const v = minhasNotifs(); alternarFlutuante('#p-sino', `<header><h3>Notificações</h3>${naoLidas() ? '<button type="button" data-ac="ler-todas">Marcar tudo como lido</button>' : ''}</header><div class="rola">${v.slice(0, 6).map(notifHTML).join('') || '<p class="p-4 fraco">Nenhuma notificação.</p>'}</div><a class="todas" href="#/notificacoes">Ver todas</a>`); };
ACOES['abrir-notif'] = d => { const n = S.notifs.find(x => x.id === d.id); n.lida = true; salvar(); fecharFlutuantes(); ir(n.link); };
ACOES['ler-todas'] = () => { const v = minhasNotifs().filter(n => !n.lida); v.forEach(n => { n.lida = true; }); refazer(); avisar(`${plural(v.length, 'notificação marcada', 'notificações marcadas')} como lida${v.length === 1 ? '' : 's'}.`, {desfazer: () => { v.forEach(n => { n.lida = false; }); refazer(); }}); };
tela(TODOS, 'notificacoes', 'Notificações', () => `${cab('Notificações', `${plural(naoLidas(), 'nova', 'novas')}`, naoLidas() ? '<button class="btn sec" data-ac="ler-todas">Marcar tudo como lido</button>' : '')}<div class="bloco" style="padding:0;overflow:hidden">${minhasNotifs().map(notifHTML).join('') || vazio('Nenhuma notificação')}</div>`);
ACOES.perfil = () => alternarFlutuante('#p-perfil', `<header><h3>${esc(eu().nome)}</h3></header>${perfisHTML(S.sessao.pessoa, papel())}${eu().papeis.length === 1 ? '<p class="fraco px-4 pt-3">Você tem só este perfil. Quando a administração der outro a você, ele aparece aqui.</p>' : ''}<a class="opcao-perfil" style="min-height:48px" href="#/conta"><span class="q">Meus dados e senha</span></a><button type="button" class="opcao-perfil" style="min-height:48px;border:0" data-ac="sair"><span class="q">Sair</span></button>`);
ACOES.trocar = d => { const mudou = d.papel !== papel(); fecharFlutuantes(); S.sessao.papel = d.papel; S.ui = {trilha: ''}; salvar(); ultimaRota = ''; ir('#/inicio'); if (mudou || rotaAtual().nome === 'escolher') avisar(`Agora você está como ${PAPEL_CURTO[d.papel]}.`); };
ACOES.sair = async () => { if (await confirmar('Sair do Olimpo?', 'Você vai precisar do e-mail e da senha para entrar de novo.', 'Sair')) { S.sessao = null; salvar(); ir('#/entrar'); avisar('Você saiu.'); } };

/* ---------- Meus dados ---------- */
tela(TODOS, 'conta', 'Meus dados', () => { const p = eu(); return `${cab('Meus dados', 'Confira se o seu contato está certo: é por ele que a coordenação fala com você.')}
<form class="bloco" style="max-width:720px" data-envia="conta"><div class="campos">${campo('Nome completo', entrada('nome', p.nome, 'text', 'disabled'), 'Para corrigir o nome, fale com a coordenação.')}${campo('E-mail', entrada('email', p.email, 'email'))}${campo('Telefone', entrada('tel', p.tel, 'tel'))}${campo('Endereço', entrada('rua', p.rua))}${campo('Bairro', entrada('bairro', p.bairro))}${campo('Cidade', entrada('cidade', p.cidade))}</div><div class="acoes"><button class="btn">Salvar</button><a class="btn sec" href="#/senha">Trocar a senha</a></div></form>`; });
ENVIA.conta = d => { Object.assign(eu(), d); refazer(); avisar('Seus dados foram salvos.'); };

/* ---------- Ficha da pessoa ----------
   Coordenação e administração: tudo. Professor e monitor: só frequência e notas nas disciplinas deles. */
const copiavel = (v, rot) => v ? `${esc(v)}<button type="button" class="copia" data-ac="copiar" data-v="${esc(v)}" aria-label="Copiar ${rot}">Copiar</button>` : '<span class="falta">Não informado</span>';
const linhas = v => `<dl>${v.map(([t, x]) => `<dt>${t}</dt><dd>${x || '<span class="falta">Não informado</span>'}</dd>`).join('')}</dl>`;
ACOES.copiar = async d => {
  try { await navigator.clipboard.writeText(d.v); avisar(`Copiado: ${d.v}`, {tempo: 2600}); }
  catch (e) { console.warn('O navegador não deixou copiar.', e); avisar(`Não deu para copiar. O texto é: ${d.v}`, {tom: 'erro-t'}); }
};
const podeAbrirFicha = p => !!p && (papel() === 'admin' || (papel() === 'coord' ? p.papeis.some(x => x !== 'aluno') || trilhasDeQuemCoordena(S.sessao.pessoa).includes(p.trilha) : p.papeis.includes('aluno') && minhasOfertas().some(o => o.trilha === p.trilha)));
tela(ENSINO, 'pessoa', 'Ficha', ([id, aba = 'resumo']) => {
  const p = S.pessoas[id]; if (!podeAbrirFicha(p)) return semAcesso.html();
  const aluno = !!p.trilha, g = ehGestao(), falta = aluno ? camposFaltando(p) : [];
  const os = aluno ? Object.values(S.ofertas).filter(o => !o.encerrada && o.trilha === p.trilha && (g || minhasOfertas().some(m => m.id === o.id))) : [];
  const alertaEm = os.filter(o => emAlerta(id, o.id));
  const sub = [aluno ? `Aluno · ${trilhaNome(p.trilha)}${p.papeis.length > 1 ? ` · também ${p.papeis.filter(x => x !== 'aluno').map(x => PAPEL_CURTO[x].toLowerCase()).join(' e ')}` : ''}` : p.papeis.map(x => PAPEL_CURTO[x]).join(' e '), g && p.nasc ? `${idade(p.nasc)} anos` : ''].filter(Boolean).join(' · ');
  const topo = `<header class="cabeca"><a class="volta" href="#/${papel() === 'admin' ? 'pessoas' : papel() === 'coord' ? (aluno ? 'alunos' : 'equipe') : papel() === 'monitor' ? `disciplina/${os[0]?.id}/alunos` : 'frequencia'}">${ico('volta', 16)}${papel() === 'admin' ? 'Pessoas' : papel() === 'coord' ? (aluno ? 'Alunos' : 'Professores e monitores') : papel() === 'monitor' ? 'Alunos' : 'Frequência'}</a><div class="flex flex-wrap items-center gap-5">${bolinha(id, 'grande')}<div class="flex-1"><h1 tabindex="-1">${esc(p.nome)}</h1><p class="sub">${esc(sub)} ${p.ativo ? '' : selo('desativado', 'alerta')}</p></div>${g ? `<div class="acoes"><button class="btn" data-ac="contatar" data-id="${id}">Falar com ${aluno ? 'a família' : primeiroNome(id)}</button><button class="btn sec" data-ac="editar-pessoa" data-id="${id}">Editar</button>${papel() === 'admin' ? `<button class="btn sec" data-ac="perfis-pessoa" data-id="${id}">Perfis de acesso</button><button class="btn ${p.ativo ? 'perigo' : 'sec'}" data-ac="ativar-pessoa" data-id="${id}">${p.ativo ? 'Desativar' : 'Reativar'}</button>` : ''}</div>` : ''}</div></header>`;
  const avisosF = `${alertaEm.length ? caixa('alerta', `<strong>Frequência baixa:</strong> ${alertaEm.map(o => `${frequencia(id, o.id).pct}% em ${o.nome}`).join(', ')}. O mínimo é 75%.`) : ''}${g && falta.length ? caixa('', `<strong>Ficha incompleta.</strong> Falta: ${falta.join(', ')}. <button class="copia" data-ac="editar-pessoa" data-id="${id}">Completar agora</button>`) : ''}${g && p.saude ? caixa('', `<strong>Saúde:</strong> ${esc(p.saude)}`) : ''}`;
  const desempenho = `${tabela(['Disciplina', 'Professor', 'Frequência', ['Faltas'], ['Média']], os.map(o => { const f = frequencia(id, o.id); return {c: [podeVerOferta(o.id) ? `<a href="#/disciplina/${o.id}/alunos">${o.nome}</a>` : o.nome, pessoa(o.prof), `<div class="flex items-center gap-3"><div class="flex-1">${barra(f.pct, f.exata < .75)}</div><strong>${f.pct}%</strong></div>`, f.perdeu + (f.abonadas ? ` <small>(+${f.abonadas} abonada${f.abonadas > 1 ? 's' : ''})</small>` : ''), `<strong>${nota10(media(id, o.id))}</strong>`]}; }))}`;
  const faltasL = S.faltas.filter(f => f.aluno === id && os.some(o => o.id === S.aulas[f.aula].of)).sort((a, b) => S.aulas[b.aula].data.localeCompare(S.aulas[a.aula].data));
  const faltasT = tabela(['Data', 'Disciplina', 'Aula', 'Justificativa'], faltasL.slice(0, 12).map(f => { const a = S.aulas[f.aula]; return {c: [`${SEM[diaDe(a.data)]}, ${dm(a.data)} · ${hr(a.ini)}`, of(a.of).nome, esc(a.tema), f.just ? (f.just.status === 'analise' && papel() !== 'monitor' ? `<button class="copia" style="margin:0" data-ac="responder-just" data-id="${f.id}">Em análise: responder</button>` : seloJust(f)) : '<span class="fraco">não pediu</span>']}; }), {vazioTxt: 'Nenhuma falta até agora.'});
  const provas = S.avaliacoes.filter(a => (os.some(o => o.id === a.of) || (g && a.of === 'ger' && p.trilha === 'p3r')) && ['liberada', 'correcao'].includes(situacao(a))).sort((a, b) => b.ini.localeCompare(a.ini));
  const provasT = tabela(['Prova ou lista', 'Data', 'Situação', ['Nota']], provas.map(a => { const r = podeVerOferta(a.of) && resp(a, id); return {ir: r ? `#/ver-resposta/${a.id}/${id}` : '', c: [r ? `<a href="#/ver-resposta/${a.id}/${id}">${esc(a.titulo)}</a>` : esc(a.titulo), dm(a.ini), resp(a, id) ? seloSit(a) : selo('Não entregou', 'alerta'), `<strong>${nota10(notaAv(a, id))}</strong>`]}; }));
  if (!g) return `${topo}${avisosF}<section class="secao" style="margin-top:0"><header><h2>Frequência e média</h2></header>${desempenho}</section><section class="secao"><header><h2>Faltas</h2></header>${faltasT}</section><section class="secao"><header><h2>Provas e listas</h2></header>${provasT}</section>`;
  if (!aluno) {
    const dou = Object.values(S.ofertas).filter(o => !o.encerrada && (o.prof === id || o.monitor === id));
    return `${topo}<div class="grid gap-5 md:grid-cols-2 ficha"><section class="bloco"><h2>Contato</h2>${linhas([['Telefone', copiavel(p.tel, 'o telefone')], ['E-mail', copiavel(p.email, 'o e-mail')], ['Endereço', `${esc(p.rua)}, ${esc(p.bairro)}, ${esc(p.cidade)}`]])}</section><section class="bloco"><h2>Dados pessoais</h2>${linhas([['Nascimento', p.nasc && `${dma(p.nasc)} (${idade(p.nasc)} anos)`], ['CPF', copiavel(p.cpf, 'o CPF')], ['Formação', esc(p.formacao)], ['Perfis', p.papeis.map(x => PAPEL_CURTO[x]).join(', ')]])}</section></div>
    <section class="secao"><header><h2>Disciplinas</h2></header>${tabela(['Disciplina', 'Trilha', 'Função', 'Próxima aula'], dou.map(o => { const a = proximaAula(o.id), ve = podeVerOferta(o.id); return {ir: ve ? `#/disciplina/${o.id}` : '', c: [ve ? `<a href="#/disciplina/${o.id}">${o.nome}</a>` : o.nome, S.trilhas[o.trilha].nome, o.prof === id ? 'Professor' : 'Monitor', `${quando(a.data, a.ini)} ${a.tema ? '' : selo('sem tema', 'atencao')}`]}; }), {vazioTxt: 'Nenhuma disciplina neste momento.'})}</section>`;
  }
  const T = {
    resumo: () => `<div class="grid gap-5 lg:grid-cols-2 ficha"><section class="bloco"><h2>Contato</h2>${linhas([['Telefone', copiavel(p.tel, 'o telefone')], ['E-mail', copiavel(p.email, 'o e-mail')], ['Endereço', `${esc(p.rua)}<br>${esc(p.bairro)}, ${esc(p.cidade)}<br>CEP ${esc(p.cep)}`]])}</section>
    <section class="bloco"><h2>Responsável</h2>${linhas([['Nome', `${esc(p.respNome)} (${esc(p.respPar.toLowerCase())})`], ['Telefone', copiavel(p.respTel, 'o telefone do responsável')], ['E-mail', copiavel(p.respEmail, 'o e-mail do responsável')], ['Emergência', `${esc(p.emergNome)}<br>${copiavel(p.emergTel, 'o telefone de emergência')}`]])}</section>
    <section class="bloco"><h2>Dados pessoais</h2>${linhas([['Nascimento', `${dma(p.nasc)} (${idade(p.nasc)} anos)`], ['CPF', copiavel(p.cpf, 'o CPF')], ['Escola', esc(p.escola)], ['Rede e série', `${esc(p.rede)}, ${esc(p.serie)}`], ['Entrou em', dma(p.ingresso)]])}</section>
    <section class="bloco"><h2>Cuidados e autorizações</h2>${linhas([['Saúde', esc(p.saude) || 'Nada informado'], ['Condição especial', esc(p.especial) || 'Não'], ['Guarda o sábado', p.sabatista ? 'Sim: prova aos sábados só depois do pôr do sol' : 'Não'], ['Uso de imagem', p.imagem ? 'Autorizado' : 'Não autorizado'], ['Termo assinado', p.termo ? 'Sim' : '']])}</section></div>`,
    desempenho: () => `${desempenho}<section class="secao"><header><h2>Provas e listas</h2></header>${provasT}</section>`,
    faltas: () => faltasT,
    anotacoes: () => `<p class="fraco">Só a coordenação e a administração veem estas anotações. O aluno e a família não veem.</p><form data-envia="anotar" data-id="${id}" class="mb-5">${campo('Nova anotação', '<textarea name="txt" placeholder="Ex.: falei com a mãe por telefone; combinamos…"></textarea>')}<button class="btn">Salvar anotação</button></form>${p.obs.map(o => `<article class="post"><header>${pessoa(o.por, {foto: true})}<small>${dma(o.em)}</small></header><p>${esc(o.txt)}</p></article>`).join('') || vazio('Nenhuma anotação ainda')}`,
  };
  return `${topo}${avisosF}${abas(`#/pessoa/${id}`, [['resumo', 'Ficha'], ['desempenho', 'Notas e frequência'], ['faltas', 'Faltas', S.faltas.filter(f => f.aluno === id && f.just?.status === 'analise').length], ['anotacoes', 'Anotações']], aba)}${(T[aba] || T.resumo)()}`;
});
ENVIA.anotar = (d, f) => { if (!d.txt.trim()) return avisar('Escreva a anotação antes de salvar.', {tom: 'erro-t'}); S.pessoas[f.dataset.id].obs.unshift({por: S.sessao.pessoa, em: HOJE, txt: d.txt.trim()}); refazer(); avisar('Anotação salva.'); };
ACOES.contatar = async d => {
  const p = S.pessoas[d.id], al = !!p.trilha, nome = al ? p.respNome : p.nome, tel = al ? p.respTel : p.tel, mail = al ? p.respEmail : p.email;
  const r = await janela({titulo: `Falar com ${esc(nome)}`, largo: false, ok: 'Registrar contato', corpo: `<div class="ficha mb-5">${linhas([['Telefone', copiavel(tel, 'o telefone')], ['E-mail', copiavel(mail, 'o e-mail')], ...(al ? [['Telefone do aluno', copiavel(p.tel, 'o telefone do aluno')]] : [])])}</div>${campo('O que foi combinado?', '<textarea name="txt" placeholder="Fica guardado nas anotações da ficha."></textarea>')}`, valida: x => x.txt.trim() ? '' : 'Escreva em uma frase o que foi combinado, ou cancele.'});
  if (!r) return;
  p.obs.unshift({por: S.sessao.pessoa, em: HOJE, txt: r.txt.trim()}); registrar('Ficha', `Registrou um contato na ficha de ${p.nome}`); refazer(); avisar('Contato registrado nas anotações.');
};
const CAMPOS_FICHA = [['Aluno', [['nome', 'Nome completo'], ['nasc', 'Data de nascimento', 'date'], ['cpf', 'CPF'], ['tel', 'Telefone', 'tel'], ['email', 'E-mail', 'email']]], ['Endereço', [['rua', 'Rua e número'], ['bairro', 'Bairro'], ['cidade', 'Cidade'], ['cep', 'CEP']]], ['Escola', [['escola', 'Escola'], ['rede', 'Rede'], ['serie', 'Série']]], ['Responsável e emergência', [['respNome', 'Nome do responsável'], ['respPar', 'Parentesco'], ['respTel', 'Telefone do responsável', 'tel'], ['respEmail', 'E-mail do responsável', 'email'], ['emergNome', 'Contato de emergência'], ['emergTel', 'Telefone de emergência', 'tel']]], ['Cuidados', [['saude', 'Saúde (alergia, remédio…)'], ['especial', 'Condição especial e adaptação']]]];
const camposDaFicha = p => CAMPOS_FICHA.map(([g, cs]) => `<fieldset><legend class="font-semibold mb-2" style="font-family:var(--serifa);font-size:18px">${g}</legend><div class="campos">${cs.map(([c, r, t]) => campo(r, entrada(c, p[c] || '', t))).join('')}</div></fieldset>`).join('') + `<label class="opcao mb-2"><input type="checkbox" name="sabatista" ${p.sabatista ? 'checked' : ''}><span>Guarda o sábado (precisa de horário especial)</span></label><label class="opcao mb-2"><input type="checkbox" name="imagem" ${p.imagem ? 'checked' : ''}><span>Autorizou o uso de imagem</span></label><label class="opcao"><input type="checkbox" name="termo" ${p.termo ? 'checked' : ''}><span>Termo assinado pelo responsável</span></label>`;
const validaFicha = d => !d.nome?.trim() ? 'Escreva o nome completo.' : !/.+@.+\..+/.test(d.email || '') ? 'O e-mail precisa estar completo, como nome@exemplo.com.' : Object.values(S.pessoas).some(p => p.email === d.email && p.id !== d.id) ? 'Já existe uma pessoa com este e-mail.' : '';
ACOES['editar-pessoa'] = async d => {
  const p = S.pessoas[d.id];
  const corpo = p.trilha ? camposDaFicha(p) : `<div class="campos">${[['nome', 'Nome completo'], ['nasc', 'Data de nascimento', 'date'], ['cpf', 'CPF'], ['tel', 'Telefone', 'tel'], ['email', 'E-mail', 'email'], ['formacao', 'Formação'], ['rua', 'Rua e número'], ['bairro', 'Bairro'], ['cidade', 'Cidade']].map(([c, r, t]) => campo(r, entrada(c, p[c] || '', t))).join('')}</div>`;
  const r = await janela({titulo: `Editar a ficha de ${esc(primeiroNome(p.id))}`, largo: true, corpo, valida: x => validaFicha({...x, id: p.id})});
  if (!r) return;
  if (p.trilha) for (const c of ['sabatista', 'imagem', 'termo']) r[c] = c in r;
  Object.assign(p, r); registrar('Pessoas', `Editou a ficha de ${p.nome}`); refazer(); avisar('Ficha salva.');
};
