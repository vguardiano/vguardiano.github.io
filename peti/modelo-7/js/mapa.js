/* Olimpo · protótipo 7 · mapa: todas as telas em miniatura, ao vivo e com os mesmos dados.
   Clicar abre a tela de verdade, já com a pessoa e o perfil certos. */

MAPA.unshift({grupo: 'Entrada e páginas comuns', quem: null, telas: [['entrar', 'Entrar'], ['primeiro-acesso', 'Primeiro acesso'], ['nova-senha/primeiro', 'Criar a senha'], ['senha', 'Esqueci a senha'], ['senha-enviada', 'Link enviado'], ['404', 'Página não encontrada'], ...GUIA_SECOES.map(([id, titulo]) => [id === 'cores' ? 'guia' : 'guia/' + id, 'Guia visual: ' + titulo])]});
MAPA.splice(1, 0, {grupo: 'Comum a todos (como Lucas, aluno)', quem: ['lucas', 'aluno'], telas: [['notificacoes', 'Notificações'], ['conta', 'Minha conta'], ['conta/senha', 'Trocar a senha'], ['conta/avisos', 'Avisos por e-mail'], ['ajuda', 'Ajuda'], ['busca/lista', 'Resultados da busca']]});
MAPA.splice(2, 0, {grupo: 'Quem tem dois perfis (Júlia)', quem: ['julia', 'monitor'], telas: [['escolher', 'Escolher o perfil']]});

/* As telas comuns vistas por cada perfil (o mesmo molde, com o que cada papel pode ver e fazer). */
MAPA.push({grupo: 'Comum: como a equipe vê (Helena, professora)', quem: ['helena', 'prof'], telas: [['notificacoes', 'Notificações'], ['conta', 'Minha conta'], ['ajuda', 'Ajuda'], ['busca/lista', 'Resultados da busca'], ['estatisticas/alg-s1', 'Estatísticas da prova'], ['corrigir/alg-s1/lucas', 'Prova de um aluno (já corrigida)'], ['disciplina/com/provas', 'Disciplina: provas'], ['aluno/diego', 'Desempenho do aluno']]});
MAPA.push({grupo: 'Comum: como a equipe vê (Paulo, coordenação)', quem: ['paulo', 'coord'], telas: [['notificacoes', 'Notificações'], ['conta', 'Minha conta'], ['ajuda', 'Ajuda'], ['busca/lista', 'Resultados da busca'], ['banco', 'Banco de questões'], ['nova-prova', 'Criar prova'], ['montar/alg-s2', 'Montar a prova'], ['corrigir/alg-l3/clara', 'Corrigir um aluno'], ['chamada/alg-13-1', 'Chamada de uma aula'], ['pedidos', 'Pedidos de questão']]});
MAPA.push({grupo: 'Comum: como a administração vê (Sônia)', quem: ['sonia', 'admin'], telas: [['notificacoes', 'Notificações'], ['conta', 'Minha conta'], ['ajuda', 'Ajuda'], ['busca/lista', 'Resultados da busca'], ['aula/alg-13-1', 'Aula (visão do admin)'], ['chamada/alg-13-1', 'Chamada de uma aula'], ['acompanhamento', 'Acompanhamento'], ['nova-mensagem', 'Nova mensagem'], ['familias', 'Contato com as famílias'], ['familia/fm1', 'Família: contatos'], ['mensagem/m1', 'Mensagem enviada'], ['relatorios', 'Relatórios'], ['nova-prova', 'Criar prova'], ['montar/alg-s2', 'Montar a prova'], ['respostas/alg-s1', 'Respostas e notas de uma prova'], ['corrigir/alg-l3/clara', 'Corrigir um aluno'], ['estatisticas/alg-s1', 'Estatísticas da prova'], ['banco', 'Banco de questões']]});
MAPA.push({grupo: 'Quem tem dois perfis: Paulo (professor e coordenação)', quem: ['paulo', 'prof'], telas: [['escolher', 'Escolher o perfil']]});

const rotaMini = r => typeof r === 'function' ? r() : r;
const totalTelas = () => soma(MAPA, g => g.telas.length);
tela('livre', 'mapa', 'Todas as telas', ([filtro = '']) => {
  const grupos = MAPA.map((g, i) => ({...g, i})).filter(g => !filtro || semAcento(g.grupo).includes(semAcento(filtro)));
  return `<div class="guia-pagina"><div class="conteudo" id="conteudo">${cab('Todas as telas', {sub: `${totalTelas()} telas, ao vivo e com os mesmos dados. Clique em uma para abrir no perfil certo. Hoje, na demonstração, é terça, 11/05/2027, às 13h52.`, acoes: `${btn('Guia visual', {href: '#/guia', icone: 'paleta'})}${S.sessao ? btn(`Voltar para ${PAPEL_CURTO[papel()].toLowerCase()}`, {href: '#/inicio'}) : btn('Entrar', {href: '#/entrar'})}`})}
  <nav class="abas" aria-label="Perfis"><a href="#/mapa" ${!filtro ? 'aria-current="page"' : ''}>Todas <span class="contagem">${totalTelas()}</span></a>${unico(MAPA.map(g => g.grupo.split(' ')[0].replace(/[:,]/g, ''))).map(k => `<a href="#/mapa/${k}" ${filtro === k ? 'aria-current="page"' : ''}>${k}</a>`).join('')}</nav>
  ${grupos.map(g => `<section class="mapa-grupo pilha"><div class="secao-cabeca"><h2 class="subtitulo">${esc(g.grupo)}</h2><span class="menor texto-suave">${plural(g.telas.length, 'tela', 'telas')}${g.quem ? ` · como ${esc(nomeDe(g.quem[0]))}` : ''}</span></div><div class="mapa-grade">${g.telas.map(([r, t], i) => `<a class="mini" href="#/${esc(rotaMini(r))}" data-ac="abrir-mini" data-g="${g.i}" data-i="${i}"><span class="tela" data-g="${g.i}" data-i="${i}" aria-hidden="true"></span><p>${esc(t)}<small>/${esc(rotaMini(r))}</small></p></a>`).join('')}</div></section>`).join('')}</div></div>`;
}, {cheia: true, depois: ligarMiniaturas});
ACOES['abrir-mini'] = d => {
  const g = MAPA[+d.g], r = '#/' + rotaMini(g.telas[+d.i][0]);
  if (g.quem) entrarComo(g.quem[0], g.quem[1], r); else { S.sessao = null; salvar(); ultimaRota = ''; ir(r); }
};
let olho = null;
function ligarMiniaturas() {              // desenha cada miniatura só quando ela aparece na tela
  olho?.disconnect();
  olho = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; olho.unobserve(el);
    const g = MAPA[+el.dataset.g], [n, ...ps] = rotaMini(g.telas[+el.dataset.i][0]).split('/'), ui = {...S.ui};
    let html;
    try {
      html = comSessao(g.quem && {pessoa: g.quem[0], papel: g.quem[1]}, () => { S.ui = {trilha: ''}; const t = acharTela(n) || semAcesso; return t.cheia || !g.quem ? t.html(ps) : cascaHTML({nome: n, params: ps}, t); });
    } catch (err) { console.error('Miniatura com erro:', n, err); html = `<p style="padding:24px">Erro ao desenhar ${esc(n)}</p>`; }
    S.ui = ui;
    const d = document.createElement('div'); d.inert = true;
    d.innerHTML = html.replace(/ id="(?!cal|dados)[^"]*"/g, '').replace(/ name="/g, ' data-name="');
    d.style.transform = `scale(${el.clientWidth / 1280})`; el.append(d); if (d.querySelector('#calendario') && typeof iniciarCalendario === 'function') iniciarCalendario(d); tique();
  }), {rootMargin: '400px'});
  $$('.mini .tela').forEach(e => olho.observe(e));
}

/* ---------- Uma notificação chega sozinha, uma vez por perfil, para mostrar o sininho funcionando ---------- */
const CHEGADAS = {
  'lucas.aluno': ['Sua dúvida foi respondida', 'Júlia respondeu: "Na questão 3, posso dividir..."', '#/duvida/d1'],
  'julia.monitor': ['Nova dúvida de aluno', 'Clara Menezes perguntou sobre a Lista 3 de Combinatória', '#/duvidas'],
  'helena.prof': ['Um aluno entregou a Lista 3', 'Clara Menezes · Combinatória', '#/respostas/com-l3'],
  'paulo.coord': ['Retorno marcado para hoje', 'Acompanhamento de Bruna Tavares', '#/caso/k1'],
  'sonia.admin': ['Primeiro acesso', '3 alunos do Pré-PETI criaram a senha hoje', '#/pessoas'],
};
let chegadaDesde = 0, chegadaQuem = '';
setInterval(() => {
  if (!S?.sessao || document.hidden || $('#dlg').open || rotaAtual().nome === 'mapa') return;
  const k = `${S.sessao.pessoa}.${papel()}`, c = CHEGADAS[k];
  if (!c || S.chegou[k]) return;
  if (chegadaQuem !== k) { chegadaDesde = Date.now(); chegadaQuem = k; return; }
  if (Date.now() - chegadaDesde < 15000 || !existeRota(c[2])) return;
  S.chegou[k] = true; notificar(S.sessao.pessoa, c[0], c[1], c[2], papel()); salvar();
  if (!document.activeElement?.matches('input,textarea,select')) { const y = scrollY; desenhar(); scrollTo(0, y); }
  avisar(`${c[0]}: ${c[1]}`, {tom: 'novo', link: c[2], tempo: 7000});
}, 2000);
