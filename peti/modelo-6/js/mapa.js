/* Olimpo · modelo 6 · mapa: todas as telas ao mesmo tempo, em miniatura. Clicar abre a tela de verdade, já no perfil certo. */

const MAPA = [
  ['Entrada', null, [['entrar', 'Entrar'], ['senha', 'Primeiro acesso e senha']]],
  ['Aluno', ['lucas', 'aluno'], [['inicio', 'Início'], ['disciplinas', 'Disciplinas'], ['disciplinas/anteriores', 'Disciplinas anteriores'], ['disciplina/alg', 'Disciplina: mural'], ['disciplina/alg/aulas', 'Disciplina: aulas'], ['disciplina/com/avaliacoes', 'Disciplina: provas'], ['disciplina/valg', 'Disciplina encerrada'], ['aula/alg-13-1', 'Aula'], ['agenda', 'Agenda'], ['avaliacoes', 'Avaliações'], ['prova/alg-l3', 'Prova, uma por vez'], ['prova/com-l3', 'Prova, página inteira'], ['resultado/alg-s1', 'Prova corrigida'], ['resultado/geo-s1', 'PDF corrigido'], ['boletim', 'Boletim'], ['boletim/anteriores', 'Boletim anterior'], ['faltas', 'Faltas e justificativas'], ['mensagens', 'Mensagens'], ['notificacoes', 'Notificações'], ['conta', 'Meus dados']]],
  ['Monitor', ['julia', 'monitor'], [['inicio', 'Início'], ['correcao', 'Fila de correção'], ['corrigir/alg-l2/*', 'Corrigir'], ['respostas/alg-l2', 'Respostas da turma'], ['disciplina/alg', 'Disciplina'], ['escolher', 'Escolher o perfil']]],
  ['Professor', ['helena', 'prof'], [['inicio', 'Início'], ['disciplina/alg', 'Disciplina: mural'], ['disciplina/com/aulas', 'Disciplina: aulas'], ['disciplina/alg/alunos', 'Disciplina: alunos'], ['aula/com-13-1', 'Aula sem tema'], ['agenda', 'Agenda de aulas'], ['avaliacoes', 'Provas e listas'], ['montar/alg-s2', 'Montar a prova'], ['previa/alg-s2', 'Ver como o aluno vê'], ['respostas/alg-s1', 'Notas e liberação'], ['ver-resposta/alg-s1/lucas', 'Prova de um aluno'], ['correcao', 'Fila de correção'], ['banco', 'Banco de questões'], ['frequencia', 'Frequência'], ['justificativas', 'Justificativas'], ['pessoa/diego', 'Desempenho do aluno']]],
  ['Coordenação (professor de trilha)', ['paulo', 'coord'], [['inicio', 'Início'], ['alunos', 'Alunos'], ['pessoa/bruna', 'Ficha do aluno'], ['pessoa/bruna/desempenho', 'Ficha: notas e frequência'], ['pessoa/bruna/anotacoes', 'Ficha: anotações'], ['equipe', 'Professores e monitores'], ['pessoa/helena', 'Ficha do professor'], ['frequencia', 'Frequência'], ['justificativas', 'Justificativas'], ['agenda', 'Agenda da trilha'], ['notas', 'Notas'], ['mensagens', 'Mensagens aos alunos'], ['disciplina/tn/aulas', 'Disciplina']]],
  ['Administração', ['sonia', 'admin'], [['inicio', 'Início'], ['trilhas', 'Trilhas'], ['trilha/p2a', 'Trilha'], ['nova-trilha', 'Criar trilha'], ['pessoas', 'Pessoas'], ['pessoas/incompletas', 'Fichas incompletas'], ['pessoa/ravi', 'Ficha do aluno'], ['nova-pessoa', 'Cadastrar pessoa'], ['catalogo', 'Disciplinas'], ['pedidos', 'Pedidos de questão'], ['importar', 'Importar alunos'], ['migrar', 'Mudar de trilha'], ['notas', 'Notas'], ['ver-como', 'Visualizar como'], ['log', 'Registro de ações']]],
];
const resolve = r => r.replace('*', () => porCorrigir(aval('alg-l2'))[0] || Object.keys(S.respostas['alg-l2'])[0]);
tela('livre', 'mapa', 'Todas as telas', () => `<main class="mapa" id="conteudo">${cab('Todas as telas', `${soma(MAPA, g => g[2].length)} telas, ao vivo e com os mesmos dados. Clique em uma para abrir no perfil certo.`, S.sessao ? `<a class="btn sec" href="#/inicio">Voltar para ${PAPEL_CURTO[papel()].toLowerCase()}</a>` : '')}${MAPA.map(([nome, s, ts], g) => `<section class="secao"><header><h2>${nome}</h2>${s ? `<small>${nomeDe(s[0])}</small>` : ''}</header><div class="mini-grade">${ts.map(([r, t], i) => `<a class="mini" href="#/${r}" data-ac="abrir-mini" data-g="${g}" data-i="${i}"><span class="tela" style="display:block" data-g="${g}" data-i="${i}" aria-hidden="true"></span><strong>${t}</strong><small>${nome.split(' (')[0]}</small></a>`).join('')}</div></section>`).join('')}</main>`, {cheia: true, depois: ligarMiniaturas});
ACOES['abrir-mini'] = d => { const [, s, ts] = MAPA[+d.g], r = '#/' + resolve(ts[+d.i][0]); if (s) entrarComo(s[0], s[1], r); else { S.sessao = null; salvar(); ir(r); } };
let olho = null;
function ligarMiniaturas() {              // desenha cada miniatura só quando ela aparece na tela
  olho?.disconnect();
  olho = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; olho.unobserve(el);
    const [, s, ts] = MAPA[+el.dataset.g], [n, ...ps] = resolve(ts[+el.dataset.i][0]).split('/'), ui = {...S.ui};
    const html = comSessao(s && {pessoa: s[0], papel: s[1]}, () => { const t = acharTela(n); return t.cheia ? t.html(ps) : cascaHTML({nome: n, params: ps}, t); }); S.ui = ui;
    const d = document.createElement('div'); d.inert = true; d.innerHTML = html.replace(/ id="[^"]*"/g, '').replace(/ name="/g, ' data-name="');
    d.style.transform = `scale(${el.clientWidth / 1240})`; el.append(d); tique();
  }), {rootMargin: '300px'});
  $$('.mini .tela').forEach(e => olho.observe(e));
}

/* ---------- Uma notificação chega sozinha, uma vez por perfil, para mostrar o sininho funcionando ---------- */
const CHEGADAS = {
  'lucas.aluno': ['Novo material em Combinatória', 'A lista de problemas da semana já está no mural', '#/disciplina/com'],
  'julia.monitor': ['Dúvida de um aluno', 'Mateus Falcão perguntou sobre a questão 2 da Lista 2', '#/disciplina/alg'],
  'julia.aluno': ['Novo recado em Álgebra', 'Renato Lemos respondeu no mural', '#/disciplina/alga'],
  'helena.prof': ['Um aluno entregou a Lista 3', 'Clara Menezes · Combinatória', '#/respostas/com-l3'],
  'paulo.coord': ['Simulado de sábado', 'Mais 2 alunos confirmaram que leram a mensagem', '#/mensagens'],
  'paulo.prof': ['Um aluno entregou a resolução', 'Geometria · Lista 2', '#/respostas/geo-l2'],
  'sonia.admin': ['Primeiro acesso', '3 alunos do Pré-PETI criaram a senha hoje', '#/pessoas/alunos'],
};
setInterval(() => {
  if (!S.sessao || document.hidden || $('#dlg').open) return;
  const k = `${S.sessao.pessoa}.${papel()}`, c = CHEGADAS[k]; if (!c || S.chegou[k]) return;
  if (!tela.desde || tela.quem !== k) { tela.desde = Date.now(); tela.quem = k; return; }
  if (Date.now() - tela.desde < 12000 || rotaAtual().nome === 'mapa') return;
  S.chegou[k] = true; notificar(S.sessao.pessoa, c[0], c[1], c[2], papel()); salvar();
  const b = $('.sino'); if (b) { b.classList.add('tem', 'toca'); const n = $('b', b); if (n) n.textContent = naoLidas(); else b.insertAdjacentHTML('beforeend', `<b>${naoLidas()}</b>`); b.setAttribute('aria-label', `Notificações: ${plural(naoLidas(), 'nova', 'novas')}`); setTimeout(() => b.classList.remove('toca'), 2200); }
  avisar(`${c[0]}: ${c[1]}`, {tom: 'novo', link: c[2], tempo: 7000});
}, 1500);

/* ---------- Começar ---------- */
carregar();
desenhar();
