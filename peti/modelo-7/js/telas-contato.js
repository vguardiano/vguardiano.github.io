/* Atendimento do aluno: uma categoria, um destinatário e o histórico no mesmo lugar. */
const contatoTipos = {
  prof: 'Dúvida com professor',
  monitor: 'Ajuda da monitoria',
  coord: 'Assunto da trilha',
  admin: 'Cadastro ou acesso',
  apoio: 'Solicitar contato reservado',
};
const contatoHref = id => '#/solicitacao/' + id;
const contatoLista = () => S.contatos || [];
const contatoPodeVer = c => papel() === 'aluno' ? c.aluno === euId() : c.para === euId() && c.papel === papel();
const contatoAbertos = () => contatoLista().filter(c => contatoPodeVer(c) && !c.encerrada);
const contatoEstado = c => c.encerrada ? selo('Encerrada') : c.respostas.length ? selo('Respondida', 'ok') : selo('Aguardando resposta', 'atencao');
const contatoDestino = (p, tipo, oferta) => {
  if (tipo === 'prof' || tipo === 'monitor') {
    const o = S.ofertas[oferta];
    if (!o || o.trilha !== p.trilha || o.encerrada) return null;
    return {para: o[tipo], papel: tipo};
  }
  if (tipo === 'coord' || tipo === 'apoio') return {para: S.trilhas[p.trilha]?.coord, papel: 'coord'};
  if (tipo === 'admin') return {para: Object.values(S.pessoas).find(a => a.ativo && a.papeis.includes('admin'))?.id, papel: 'admin'};
  return null;
};
EXTRAS.push(s => {
  s.contatos = [
    {id: 'cont-1', aluno: 'lucas', para: 'helena', papel: 'prof', tipo: 'prof', oferta: 'alg', titulo: 'Orientação sobre lista de Álgebra', mensagem: 'Posso revisar a resolução da segunda questão depois da aula?', data: HOJE, respostas: []},
    {id: 'cont-2', aluno: 'lucas', para: 'julia', papel: 'monitor', tipo: 'monitor', oferta: 'alg', titulo: 'Horário de plantão', mensagem: 'Qual horário de plantão está disponível esta semana?', data: HOJE, respostas: [{por: 'julia', data: HOJE, texto: 'Veja o próximo horário na agenda de Álgebra.'}]},
    {id: 'cont-3', aluno: 'lucas', para: 'paulo', papel: 'coord', tipo: 'apoio', titulo: 'Pedido de contato reservado', mensagem: '', data: HOJE, respostas: []},
    {id: 'cont-4', aluno: 'lucas', para: 'sonia', papel: 'admin', tipo: 'admin', titulo: 'Atualização do e-mail da inscrição', mensagem: 'Preciso corrigir o e-mail do cadastro. Como posso solicitar a alteração?', data: HOJE, respostas: [{por: 'sonia', data: HOJE, texto: 'Confira primeiro a opção Minha conta. Se ainda tiver dificuldade, volte a falar conosco.'}], encerrada: true},
  ];
});

tela(TODOS, 'contato', 'Solicitações', ([estado = '']) => {
  const aluno = papel() === 'aluno';
  const todas = contatoLista().filter(contatoPodeVer);
  const lista = todas.filter(c => !!c.encerrada === (estado === 'encerradas'));
  return `<div class="pilha">${cab(aluno ? 'Falar com a equipe' : 'Solicitações dos alunos', {sub: aluno ? 'Escolha com quem falar e acompanhe a resposta aqui.' : 'Você vê os pedidos encaminhados a este perfil.', acoes: aluno ? btn('Nova solicitação', {href: '#/nova-solicitacao', tipo: 'principal', icone: 'mais'}) : ''})}
    ${abas('#/contato', [['', 'Abertas', todas.filter(c => !c.encerrada).length], ['encerradas', 'Encerradas']], estado)}
    ${lista.length ? listaItens(lista.map(c => ({titulo: esc(c.titulo), ir: contatoHref(c.id), txt: `${esc(contatoTipos[c.tipo])} · ${esc(nomeDe(aluno ? c.para : c.aluno))} · ${dma(c.data)}`, lado: contatoEstado(c)}))) : vazio('Nenhuma solicitação nesta lista.')}</div>`;
});
tela('aluno', 'nova-solicitacao', 'Nova solicitação', ([tipo = '']) => {
  const oferta = ['prof', 'monitor'].includes(tipo);
  const disciplinas = minhasOfertas().filter(o => S.pessoas[o[tipo]]?.ativo);
  const destino = !oferta && contatoDestino(eu(), tipo);
  return `<div class="pilha">${cab('Nova solicitação', {caminho: [['#/contato', 'Falar com a equipe'], ['', 'Nova solicitação']]})}
    <div class="cartao pilha media">${campo('Com quem você quer falar?', escolha('tipo', [['', 'Escolha um assunto'], ...Object.entries(contatoTipos)], tipo, 'data-muda="contato-tipo"'))}
    ${tipo && contatoTipos[tipo] ? `<form class="pilha" data-envia="contato-criar" data-tipo="${esc(tipo)}">
      ${oferta ? campo('Disciplina', escolha('oferta', [['', 'Escolha uma disciplina'], ...disciplinas.map(o => [o.id, `${o.nome} · ${nomeDe(o[tipo])}`])], '', 'required')) : ''}
      ${destino ? aviso('', `Quem recebe: <strong>${esc(nomeDe(destino.para))}</strong> · ${esc(PAPEL_CURTO[destino.papel])}.`) : ''}
      ${tipo === 'apoio' ? aviso('atencao', 'A coordenação recebe somente o pedido de retorno. Se houver serviço de apoio disponível, ela combina o próximo passo em particular.') : `${campo('Assunto', entrada('titulo', '', 'text', 'required maxlength="80"'))}${campo('Mensagem', area('mensagem', '', 5, 'required maxlength="800"'), {ajuda: 'Inclua os detalhes necessários para a equipe entender o pedido.'})}`}
      <div class="acoes">${btn('Cancelar', {href: '#/contato'})}<button class="btn" type="submit">Enviar solicitação</button></div>
    </form>` : ''}</div></div>`;
});
MUDA['contato-tipo'] = v => ir(v in contatoTipos ? '#/nova-solicitacao/' + v : '#/nova-solicitacao');
ENVIA['contato-criar'] = (d, f) => {
  const tipo = f.dataset.tipo, destino = contatoDestino(eu(), tipo, d.oferta);
  if (!destino || !S.pessoas[destino.para]?.ativo) return avisar('A equipe ainda não tem um responsável para este assunto.', {tom: 'erro'});
  const titulo = tipo === 'apoio' ? 'Pedido de contato reservado' : d.titulo?.trim();
  const mensagem = tipo === 'apoio' ? '' : d.mensagem?.trim();
  if (!titulo || (tipo !== 'apoio' && !mensagem)) return avisar('Preencha o assunto e a mensagem.', {tom: 'erro'});
  const c = {id: novoId('cont-'), aluno: euId(), ...destino, tipo, oferta: d.oferta, titulo, mensagem, data: HOJE, respostas: []};
  (S.contatos ||= []).unshift(c);
  notificar(c.para, 'Nova solicitação', contatoTipos[tipo], contatoHref(c.id), c.papel);
  salvar(); ir(contatoHref(c.id)); avisar('Solicitação enviada.');
};

tela(TODOS, 'solicitacao', 'Solicitação', ([id]) => {
  const c = contatoLista().find(item => item.id === id && contatoPodeVer(item));
  if (!c) return cab('Solicitação indisponível', {acoes: btn('Voltar às solicitações', {href: '#/contato'})});
  const aluno = papel() === 'aluno';
  return `<div class="pilha">${cab(esc(c.titulo), {caminho: [['#/contato' + (c.encerrada ? '/encerradas' : ''), 'Solicitações'], ['', 'Detalhes']], acoes: contatoEstado(c)})}
    <div class="cartao pilha">${definicoes([['Assunto', esc(contatoTipos[c.tipo])], [aluno ? 'Responsável' : 'Aluno', esc(nomeDe(aluno ? c.para : c.aluno))], ['Enviada em', dma(c.data)]])}
    ${c.mensagem ? `<p class="texto">${esc(c.mensagem)}</p>` : '<p class="texto">Pedido de retorno reservado.</p>'}</div>
    ${secao('Respostas', c.respostas.length ? listaItens(c.respostas.map(r => ({titulo: `${esc(nomeDe(r.por))} · ${dma(r.data)}`, txt: esc(r.texto)}))) : vazio('Aguardando retorno.'))}
    ${!aluno && !c.encerrada ? `<form class="cartao pilha media" data-envia="contato-responder" data-id="${esc(c.id)}">${campo('Resposta', area('resposta', '', 4, 'required maxlength="800"'))}
      <div class="acoes">${c.respostas.length ? btn('Encerrar solicitação', {ac: 'contato-encerrar', dados: {id: c.id}}) : ''}<button type="submit" class="btn">Enviar resposta</button></div></form>` : ''}</div>`;
});
ENVIA['contato-responder'] = (d, f) => {
  const c = contatoAbertos().find(item => item.id === f.dataset.id), resposta = d.resposta?.trim();
  if (!c || papel() === 'aluno' || !resposta) return;
  c.respostas.push({por: euId(), data: HOJE, texto: resposta});
  notificar(c.aluno, 'Sua solicitação recebeu uma resposta', contatoTipos[c.tipo], contatoHref(c.id), 'aluno');
  refazer(); avisar('Resposta enviada.');
};
ACOES['contato-encerrar'] = async ({id}) => {
  const c = contatoAbertos().find(item => item.id === id);
  if (!c || papel() === 'aluno' || !c.respostas.length) return;
  if (!await confirmar('Encerrar solicitação?', 'A resposta segue disponível no histórico do aluno.', 'Encerrar')) return;
  c.encerrada = true;
  notificar(c.aluno, 'Solicitação encerrada', contatoTipos[c.tipo], contatoHref(c.id), 'aluno');
  refazer(); avisar('Solicitação encerrada.');
};

for (const p of ['prof', 'monitor', 'coord', 'admin']) {
  PENDENCIAS[p].push(() => contatoAbertos().filter(c => !c.respostas.length).map(c => ({
    nivel: 'neutro', titulo: 'Solicitação de aluno', txt: contatoTipos[c.tipo], link: contatoHref(c.id), acao: 'Responder',
  })));
}
Object.assign(PAI, {'nova-solicitacao': 'contato', solicitacao: 'contato'});
BUSCA_FONTES.push(() => papel() ? [{t: papel() === 'aluno' ? 'Falar com a equipe' : 'Solicitações dos alunos', sub: 'Atendimento', ir: '#/contato', tipo: 'Página'}] : []);
MAPA.push({grupo: 'Aluno: Falar com a equipe', quem: ['lucas', 'aluno'], telas: [
  ['contato', 'Solicitações abertas'], ['contato/encerradas', 'Histórico de solicitações'],
  ['nova-solicitacao', 'Escolher um assunto'], ['nova-solicitacao/prof', 'Pedir orientação ao professor'],
  ['nova-solicitacao/monitor', 'Pedir ajuda à monitoria'], ['nova-solicitacao/coord', 'Falar com a coordenação'],
  ['nova-solicitacao/admin', 'Consultar sobre cadastro'], ['nova-solicitacao/apoio', 'Pedir contato reservado'],
  ['solicitacao/cont-1', 'Acompanhar solicitação aguardando resposta'], ['solicitacao/cont-2', 'Acompanhar solicitação respondida'],
  ['solicitacao/cont-4', 'Ler solicitação encerrada'],
]});
for (const [id, p, nome, caso] of [['helena', 'prof', 'Professor', 'cont-1'], ['julia', 'monitor', 'Monitoria', 'cont-2'],
  ['paulo', 'coord', 'Coordenação', 'cont-3'], ['sonia', 'admin', 'Administração', 'cont-4']]) {
  MAPA.push({grupo: nome + ': Solicitações dos alunos', quem: [id, p], telas: [
    ['contato' + (p === 'admin' ? '/encerradas' : ''), 'Ver solicitações do perfil'], ['solicitacao/' + caso, 'Abrir a solicitação'],
  ]});
}
