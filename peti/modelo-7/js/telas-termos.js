/* Olimpo · protótipo 7 · Termos do aluno (envio, análise e recusa) e Medalhas na ficha.
   Prefixo dos nomes: te. Estados do termo: nao (não enviado), analise (em análise), aceito.
   Recusar volta o termo para "nao" e guarda o motivo, que o aluno lê na própria tela. */

const TE_TIPOS = [
  ['imagem', 'Termo de uso de imagem', 'Autoriza o NES a usar fotos e vídeos do aluno nas atividades do programa.', ['Eu, responsável legal pelo aluno, autorizo o uso de fotos e vídeos feitos nas aulas, nos simulados e nos eventos do programa, só para divulgar as atividades do próprio NES.']],
  ['responsavel', 'Termo de concordância do responsável', 'O responsável concorda com a participação no programa e com as regras de frequência.', ['Declaro que li as regras do programa, que concordo com a participação do aluno e que me comprometo a acompanhar a frequência e os avisos da coordenação.']],
  ['escola', 'Termo de concordância da escola', 'A escola do aluno sabe da participação e concorda com ela.', ['A escola declara ciência da participação do aluno no programa e concorda com a sua frequência nas atividades.']],
];
const TE_SIT = {nao: ['Não enviado', 'atencao'], analise: ['Em análise', 'info'], aceito: ['Aceito', 'ok']};
const teAlunos = () => Object.values(S.pessoas).filter(p => p.ativo && p.trilha && p.papeis.includes('aluno')).sort((a, b) => a.nome.localeCompare(b.nome));
const teDe = p => p.termos || (p.termos = Object.fromEntries(TE_TIPOS.map(([k]) => [k, {st: 'nao', arq: '', em: '', recusa: null}])));
const tePend = p => TE_TIPOS.filter(([k]) => teDe(p)[k].st !== 'aceito').length;
const teSelo = t => selo(...TE_SIT[t.st]);
const teNomeTipo = k => TE_TIPOS.find(t => t[0] === k)[1];
const teSituacoes = p => TE_TIPOS.map(([k, n]) => `<span class="linha-p"><span class="menor texto-suave">${n.replace('Termo de ', '').replace('concordância do ', 'concordância: ').replace('concordância da ', 'concordância: ')}</span>${teSelo(teDe(p)[k])}</span>`).join('');
const teNomeArq = (p, k) => `termo-${k}-${p.id}.pdf`;
const teFolha = (p, k) => { const t = TE_TIPOS.find(x => x[0] === k), d = teDe(p)[k]; return visorPdf({nome: d.arq || teNomeArq(p, k), titulo: t[1], paginas: 1, linhas: [...t[3], `Aluno: ${p.nome}. Responsável: ${p.respNome || '—'}.`], assinatura: d.st === 'nao' ? '' : (k === 'escola' ? 'Direção da escola' : p.respNome || p.nome), altura: 330}); };

EXTRAS.push(s => {
  const ps = Object.values(s.pessoas).filter(p => p.trilha && p.papeis.includes('aluno'));
  for (const p of ps) {
    p.termos = {};
    for (const [k] of TE_TIPOS) {
      const r = sorte(p.id + 'termo' + k);
      const st = r < .66 ? 'aceito' : r < .8 ? 'analise' : 'nao';
      p.termos[k] = {st, arq: st === 'nao' ? '' : `termo-${k}-${p.id}.pdf`, em: st === 'nao' ? '' : '2027-03-' + String(10 + Math.floor(sorte(p.id + k) * 15)).padStart(2, '0'), recusa: null,
        ...(st === 'aceito' ? {aceitoEm: '2027-03-28', aceitoPor: 'sonia'} : {})};
    }
  }
  /* Cenários de demonstração: o Lucas tem um termo em cada estado; a Bruna teve um recusado; o Leo não mandou nenhum. */
  const L = s.pessoas.lucas.termos;
  L.imagem = {st: 'aceito', arq: 'termo-imagem-lucas.pdf', em: '2027-03-12', recusa: null, aceitoEm: '2027-03-15', aceitoPor: 'sonia'};
  L.responsavel = {st: 'analise', arq: 'termo-responsavel-lucas.pdf', em: '2027-05-10', recusa: null};
  L.escola = {st: 'nao', arq: '', em: '', recusa: null};
  s.pessoas.bruna.termos.escola = {st: 'nao', arq: '', em: '', recusa: {motivo: 'A página com o carimbo da escola está cortada. Fotografe de novo, com a folha inteira.', em: '2027-05-06', por: 'sonia'}};
  if (s.pessoas.leo) for (const [k] of TE_TIPOS) s.pessoas.leo.termos[k] = {st: 'nao', arq: '', em: '', recusa: null};
  /* Medalhas e prêmios: campo da ficha, preenchido pelo aluno ou pela coordenação. */
  for (const p of Object.values(s.pessoas)) p.medalhas = [];
  s.pessoas.lucas.medalhas = [{olimp: 'OBMEP', ano: 2026, premio: 'Menção honrosa'}];
  s.pessoas.julia.medalhas = [{olimp: 'OBMEP', ano: 2026, premio: 'Medalha de ouro'}, {olimp: 'Olimpíada Alagoana de Matemática', ano: 2026, premio: 'Medalha de prata'}];
  if (s.pessoas.diego) s.pessoas.diego.medalhas = [{olimp: 'Canguru de Matemática', ano: 2027, premio: 'Medalha de bronze'}];
  if (s.pessoas.helena) s.pessoas.helena.medalhas = [{olimp: 'OBM', ano: 2012, premio: 'Medalha de prata'}];
});

/* ---------- Aluno: Termos ---------- */
tela('aluno', 'termos', 'Termos', () => {
  const p = eu(), n = tePend(p);
  return `<div class="pilha-g">${cab('Termos', {sub: 'Três documentos assinados. Envie uma foto ou um PDF de cada um. A administração confere e avisa aqui.', caminho: [['#/boletim', 'Boletim'], [null, 'Termos']]})}
  ${n ? aviso('atencao', `<strong>${plural(n, 'termo falta', 'termos faltam')} ser aceito${n > 1 ? 's' : ''}.</strong> Sem eles a matrícula fica incompleta.`) : aviso('ok', '<strong>Tudo certo.</strong> Os três termos foram aceitos.')}
  <div class="pilha">${TE_TIPOS.map(([k, nome, txt]) => {
    const t = teDe(p)[k];
    const detalhe = t.st === 'aceito' ? `Aceito em ${dma(t.aceitoEm)} por ${esc(nomeDe(t.aceitoPor))}. Enviado em ${dma(t.em)}.` : t.st === 'analise' ? `Enviado em ${dma(t.em)}. A administração ainda não conferiu.` : 'Ainda não foi enviado.';
    const acoes = t.st === 'nao' ? `${btn('Enviar o termo assinado', {ac: 'te-enviar', dados: {k}, tipo: 'principal', icone: 'clipe'})}${btn('Baixar o modelo', {ac: 'te-modelo', dados: {k}, icone: 'download'})}`
      : t.st === 'analise' ? `${btn('Ver o que enviei', {ac: 'te-ver', dados: {k, id: p.id}})}${btn('Trocar o arquivo', {ac: 'te-enviar', dados: {k}})}` : btn('Ver o termo', {ac: 'te-ver', dados: {k, id: p.id}});
    return `<article class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">${nome}</h2>${teSelo(t)}</div><p class="menor texto-suave">${txt}</p>
      ${t.recusa ? aviso('erro', `<strong>A administração recusou o arquivo enviado em ${dma(t.recusa.em)}.</strong> ${esc(t.recusa.motivo)} Envie de novo.`) : ''}
      <p class="menor">${detalhe}</p><div class="acoes">${acoes}</div></article>`; }).join('')}</div></div>`;
});
ACOES['te-modelo'] = d => { avisar(`Modelo do ${teNomeTipo(d.k).toLowerCase()} baixado (simulação).`); };
ACOES['te-ver'] = async d => {
  const p = S.pessoas[d.id], t = teDe(p)[d.k];
  await janela({titulo: teNomeTipo(d.k), largo: true, ok: 'Fechar', cancelar: '', corpo: `${teFolha(p, d.k)}<p class="menor texto-suave">${t.st === 'aceito' ? `Aceito em ${dma(t.aceitoEm)}.` : `Enviado em ${dma(t.em)}, em análise.`}</p>`});
};
ACOES['te-enviar'] = async d => {
  const p = eu(), t = teDe(p)[d.k];
  const r = await janela({titulo: `Enviar: ${teNomeTipo(d.k).toLowerCase()}`, ok: 'Enviar para análise', corpo: `<div class="pilha">${t.st === 'analise' ? aviso('', 'Você já enviou este termo. O novo arquivo substitui o anterior.') : ''}${campo('Termo assinado', arquivo('arq', 'Escolher o arquivo'), {ajuda: 'PDF, JPG ou PNG, até 10 MB. A folha inteira, com a assinatura e o carimbo (no da escola).'})}</div>`,
    valida: x => x.arq ? '' : 'Escolha o arquivo do termo antes de enviar.'});
  if (!r) return;
  teDe(p)[d.k] = {st: 'analise', arq: r.arq, em: HOJE, recusa: null};
  for (const a of Object.values(S.pessoas).filter(x => x.papeis.includes('admin'))) notificar(a.id, 'Termo para conferir', `${p.nome}: ${teNomeTipo(d.k).toLowerCase()}`, `#/termo/${p.id}`, 'admin');
  registrar('Termos', `Enviou o ${teNomeTipo(d.k).toLowerCase()}`); refazer(); avisar('Termo enviado. Agora ele está em análise.');
};
PENDENCIAS.aluno.push(() => { const n = tePend(eu()); return n ? [{nivel: 'atencao', titulo: `${plural(n, 'termo falta', 'termos faltam')} no seu cadastro`, txt: 'Envie o termo assinado. A administração confere.', link: '#/termos', acao: 'Enviar'}] : []; });

/* ---------- Administração: Termos dos alunos ---------- */
const TE_ABAS = [['', 'Todos'], ['analise', 'Em análise'], ['nao', 'Não enviados'], ['aceito', 'Aceitos']];
const teContar = st => soma(teAlunos(), p => TE_TIPOS.filter(([k]) => teDe(p)[k].st === st).length);
tela('admin', 'termos', 'Termos dos alunos', ([f = '']) => {
  const al = teAlunos().filter(p => !f || TE_TIPOS.some(([k]) => teDe(p)[k].st === f));
  return `<div class="pilha-g">${cab('Termos dos alunos', {sub: 'Cada aluno envia três termos assinados. As abas mostram alunos; os números do alto, termos. Confira o arquivo e aceite ou recuse com o motivo.'})}
  ${numeros([{valor: teContar('analise'), rotulo: 'Termos em análise', href: '#/termos/analise'}, {valor: teContar('nao'), rotulo: 'Termos não enviados', href: '#/termos/nao'}, {valor: teContar('aceito'), rotulo: 'Termos aceitos', href: '#/termos/aceito'}])}
  ${abas('#/termos', TE_ABAS.map(([id, t]) => [id, t, id ? teAlunos().filter(p => TE_TIPOS.some(([k]) => teDe(p)[k].st === id)).length : teAlunos().length]), f)}
  ${buscador('Buscar aluno')}
  ${tabela(['Aluno', 'Trilha', 'Imagem', 'Responsável', 'Escola'], al.map(p => ({ir: `#/termo/${p.id}`, busca: p.nome, c: [esc(p.nome), esc(trilhaNome(p.trilha)), ...TE_TIPOS.map(([k]) => teSelo(teDe(p)[k]))]})), {vazioTxt: 'Nenhum aluno com este filtro.'})}${semResultado()}</div>`;
});
tela('admin', 'termo', 'Termos do aluno', ([id]) => {
  const p = S.pessoas[id]; if (!p?.trilha) return `<div class="estreita">${vazio('Aluno não encontrado', '', btn('Voltar', {href: '#/termos'}))}</div>`;
  return `<div class="pilha-g">${cab(esc(p.nome), {rotulo: 'Termos do aluno', sub: `${esc(trilhaNome(p.trilha))} · responsável: ${esc(p.respNome || '—')}`, caminho: [['#/termos', 'Termos dos alunos'], [null, p.nome]], acoes: btn('Abrir a ficha', {href: `#/pessoa/${p.id}`})})}
  <div class="pilha">${TE_TIPOS.map(([k, nome]) => {
    const t = teDe(p)[k];
    const corpo = t.st === 'nao' ? `<p class="texto texto-suave">O aluno ainda não enviou este termo.</p>${t.recusa ? aviso('erro', `Recusado em ${dma(t.recusa.em)}: ${esc(t.recusa.motivo)}`) : ''}<div>${btn('Lembrar o aluno', {ac: 'te-lembrar', dados: {id, k}})}</div>`
      : `<div class="lado"><div>${teFolha(p, k)}</div><div class="pilha"><p class="menor">Enviado em ${dma(t.em)}</p>${t.st === 'aceito' ? `<p class="menor">Aceito em ${dma(t.aceitoEm)} por ${esc(nomeDe(t.aceitoPor))}.</p>${btn('Voltar para análise', {ac: 'te-reabrir', dados: {id, k}})}` : `<div class="acoes">${btn('Aceitar o termo', {ac: 'te-aceitar', dados: {id, k}, tipo: 'principal', icone: 'ok'})}${btn('Recusar', {ac: 'te-recusar', dados: {id, k}, tipo: 'perigo'})}</div>`}</div></div>`;
    return `<article class="cartao pilha"><div class="linha-entre"><h2 class="titulo-3">${nome}</h2>${teSelo(t)}</div>${corpo}</article>`; }).join('')}</div></div>`;
});
ACOES['te-aceitar'] = d => {
  const p = S.pessoas[d.id], t = teDe(p)[d.k]; Object.assign(t, {st: 'aceito', aceitoEm: HOJE, aceitoPor: euId(), recusa: null});
  notificar(p.id, 'Termo aceito', `${teNomeTipo(d.k)}: a administração aceitou o arquivo.`, '#/termos', 'aluno');
  registrar('Termos', `Aceitou o ${teNomeTipo(d.k).toLowerCase()} de ${p.nome}`); refazer(); avisar('Termo aceito. O aluno foi avisado.');
};
ACOES['te-recusar'] = async d => {
  const p = S.pessoas[d.id];
  const r = await janela({titulo: `Recusar: ${teNomeTipo(d.k).toLowerCase()}`, ok: 'Recusar e avisar o aluno', perigoBotao: true, corpo: `<div class="pilha"><p class="texto">${esc(p.nome)} vai ver o motivo e precisa enviar de novo.</p>${campo('Motivo', area('motivo', '', 3, 'placeholder="Ex.: a página está cortada; falta a assinatura"'))}</div>`, valida: x => String(x.motivo || '').trim().length < 5 ? 'Escreva o motivo, para o aluno saber o que corrigir.' : ''});
  if (!r) return;
  teDe(p)[d.k] = {st: 'nao', arq: '', em: '', recusa: {motivo: r.motivo.trim(), em: HOJE, por: euId()}};
  notificar(p.id, 'Termo recusado', `${teNomeTipo(d.k)}: ${r.motivo.trim()}`, '#/termos', 'aluno');
  registrar('Termos', `Recusou o ${teNomeTipo(d.k).toLowerCase()} de ${p.nome}`); refazer(); avisar('Termo recusado. O aluno foi avisado.');
};
ACOES['te-reabrir'] = async d => {
  if (!await confirmar('Voltar este termo para análise?', 'Ele deixa de contar como aceito até você decidir de novo.', 'Voltar para análise')) return;
  const t = teDe(S.pessoas[d.id])[d.k]; t.st = 'analise'; delete t.aceitoEm; delete t.aceitoPor; refazer(); avisar('O termo voltou para análise.');
};
ACOES['te-lembrar'] = d => { notificar(d.id, 'Falta enviar um termo', `${teNomeTipo(d.k)}: envie o arquivo assinado.`, '#/termos', 'aluno'); registrar('Termos', `Lembrou ${nomeDe(d.id)} do ${teNomeTipo(d.k).toLowerCase()}`); salvar(); avisar('Lembrete enviado ao aluno.'); };
PENDENCIAS.admin.push(() => { const n = teContar('analise'); return n ? [{nivel: 'atencao', titulo: `${plural(n, 'termo para conferir', 'termos para conferir')}`, txt: 'Os alunos enviaram os arquivos assinados.', link: '#/termos/analise', acao: 'Conferir'}] : []; });
PAI.termo = 'termos';

/* ---------- Medalhas e prêmios (campo da ficha) ---------- */
const TE_PREMIOS = ['Medalha de ouro', 'Medalha de prata', 'Medalha de bronze', 'Menção honrosa', 'Classificado para a próxima fase', 'Outro prêmio'];
const teMedalhas = (p, editavel) => secao('Medalhas e prêmios', (p.medalhas || []).length ? `<ul class="lista-itens">${p.medalhas.map((m, i) => `<li><div><strong>${esc(m.premio)}</strong><p class="menor texto-suave">${esc(m.olimp)} · ${m.ano}</p></div>${editavel ? btn('Remover', {ac: 'te-medalha-del', dados: {id: p.id, i}, peq: true, tipo: 'perigo'}) : ''}</li>`).join('')}</ul>` : `<div class="cartao"><p class="texto texto-suave">Nenhuma medalha registrada ainda.</p></div>`,
  {acao: editavel ? btn('Adicionar', {ac: 'te-medalha-add', dados: {id: p.id}, peq: true, icone: 'mais'}) : ''});
ACOES['te-medalha-add'] = async d => {
  const p = S.pessoas[d.id];
  const r = await janela({titulo: 'Adicionar medalha ou prêmio', corpo: `<div class="pilha">${campo('Olimpíada', entrada('olimp', '', 'text', 'placeholder="Ex.: OBMEP"'))}${campo('Ano', entrada('ano', '2027', 'number', 'min="2000" max="2027"'))}${campo('Prêmio', escolha('premio', TE_PREMIOS.map(x => [x, x]), TE_PREMIOS[0]))}</div>`,
    valida: x => !String(x.olimp || '').trim() ? 'Escreva o nome da olimpíada.' : ''});
  if (!r) return;
  (p.medalhas ||= []).push({olimp: r.olimp.trim(), ano: +r.ano, premio: r.premio}); registrar('Ficha', `Adicionou uma medalha na ficha de ${p.nome}`); refazer(); avisar('Medalha salva na ficha.');
};
ACOES['te-medalha-del'] = async d => { if (!await confirmar('Remover esta medalha da ficha?', 'Você pode adicionar de novo depois.', 'Remover', {perigo: true})) return; S.pessoas[d.id].medalhas.splice(+d.i, 1); refazer(); avisar('Medalha removida.'); };

MAPA.push({grupo: 'Termos e medalhas', quem: ['lucas', 'aluno'], telas: [['termos', 'Aluno: termos (um em cada estado)'], ['ficha', 'Aluno: ficha com medalhas']]});
MAPA.push({grupo: 'Termos: Bruna (um termo recusado)', quem: ['bruna', 'aluno'], telas: [['termos', 'Bruna: termo recusado com o motivo']]});
MAPA.push({grupo: 'Termos: administração', quem: ['sonia', 'admin'], telas: [['termos', 'Termos dos alunos'], ['termos/analise', 'Em análise'], ['termos/nao', 'Não enviados'], ['termos/aceito', 'Aceitos'], ['termo/lucas', 'Conferir os termos do Lucas'], ['termo/bruna', 'Termos da Bruna (recusado)'], ['pessoa/julia', 'Ficha com medalhas']]});
