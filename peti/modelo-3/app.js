/* PETI · protótipo visual. Não salva nada: só navega e mostra o resultado esperado.
   Rotas: #papel/tela/parametro (ex.: #aluno/disciplina/alg). */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = n => `<span class="pino" aria-hidden="true">${n}</span>`;
const DEC = t => `<span class="decidir" title="Decisão do time ainda em aberto">a decidir${t ? ': ' + t : ''}</span>`;

/* ---------- Dados fictícios ---------- */
const DISC = {
  alg: {nome: 'Álgebra', prof: 'Helena Duarte', c: 'var(--d-alg)', freq: 92, prox: 'Qua 13/01, 14:00', pend: 1, nota: 85, aviso: 'Lista 2 liberada'},
  geo: {nome: 'Geometria', prof: 'Ricardo Lemos', c: 'var(--d-geo)', freq: 78, prox: 'Qui 14/01, 14:00', pend: 1, nota: 72, aviso: 'Prova 1 em PDF: entrega até quinta'},
  cal: {nome: 'Cálculo 1', prof: 'Marina Teixeira', c: 'var(--d-cal)', freq: 100, prox: 'Hoje, 16:00', pend: 0, nota: 91, aviso: 'Material novo: limites laterais'},
  prg: {nome: 'Programação', prof: 'André Sales', c: 'var(--d-prg)', freq: 88, prox: 'Sex 15/01, 10:00', pend: 0, nota: 79, aviso: 'Notas da Lista 1 lançadas'},
};
const SEMANA = [
  {d: 'Seg 11/01', aulas: [['alg', '14:00', 'Funções do 2º grau', 'passada'], ['prg', '16:00', 'Laços e listas', 'passada']]},
  {d: 'Ter 12/01', hoje: true, aulas: [['geo', '10:00', 'Semelhança de triângulos', 'passada'], ['cal', '16:00', 'Limites laterais', '']]},
  {d: 'Qua 13/01', aulas: [['alg', '14:00', 'Inequações', ''], ['geo', '16:00', 'Teorema de Tales', 'remarcada']]},
  {d: 'Qui 14/01', aulas: [['cal', '14:00', 'Continuidade', '']]},
  {d: 'Sex 15/01', aulas: [['prg', '10:00', 'Funções em Python', ''], ['alg', '14:00', 'Plantão de dúvidas (monitoria)', '']]},
];
const AVISOS = {
  aluno: [
    ['Agora', 'Helena Duarte postou um material da aula de 11/01', 'Álgebra', true],
    ['Hoje, 08:00', 'Lista 2 de Álgebra liberada. Fecha amanhã, 23:59.', 'Álgebra', true],
    ['Ontem', 'Notas da Lista 1 de Programação lançadas', 'Programação', false],
  ],
  prof: [
    ['Hoje, 09:12', 'Júlia Prado (monitora) postou no mural de Álgebra · Turma A', 'Mural', true],
    ['Ontem', '3 alunos de Álgebra · Turma A entraram em alerta de frequência', 'Frequência', true],
  ],
  monitor: [['Hoje, 07:40', 'Helena Duarte autorizou você como monitora de Álgebra · Turma A', 'Monitoria', true]],
  aval: [
    ['Agora', '6 entregas em PDF chegaram para a Prova 1 de Geometria', 'Correção', true],
    ['Hoje, 10:02', 'Sônia Ribeiro aceitou seu pedido de edição da Q15', 'Banco', true],
    ['Ontem', 'A Lista 2 de Álgebra fecha amanhã: 12 respostas ainda sem correção', 'Correção', false],
  ],
  trilha: [['Hoje, 11:00', '3 alunos da trilha estão em alerta de frequência', 'Frequência', true]],
  admin: [
    ['Agora', 'Carla Menezes pediu para editar a Q15 (usada em 2 provas)', 'Pedidos', true],
    ['Hoje, 09:00', 'Importação de 12 alunos concluída: 11 criados, 1 com erro', 'Alunos', true],
    ['Ontem', '5 alunos ainda não fizeram o primeiro acesso', 'Contas', false],
  ],
};

/* ---------- Menus por papel ---------- */
const MENU = {
  aluno: {quem: ['Lucas Andrade', 'Aluno · Turma A'], itens: [['inicio', 'Início'], ['aulas', 'Minhas aulas'], ['avaliacoes', 'Avaliações', 2], ['boletim', 'Boletim'], ['frequencia', 'Frequência'], '|Disciplinas', ['disciplina/alg', 'Álgebra'], ['disciplina/geo', 'Geometria'], ['disciplina/cal', 'Cálculo 1'], ['disciplina/prg', 'Programação']]},
  prof: {quem: ['Helena Duarte', 'Prof. de disciplina · Álgebra'], itens: [['inicio', 'Início'], ['grade', 'Minhas aulas'], ['mural', 'Mural'], ['conteudo', 'Conteúdo'], ['alerta', 'Alunos em alerta', 3]]},
  monitor: {quem: ['Júlia Prado', 'Monitora · Álgebra · Turma A'], itens: [['inicio', 'Início'], ['mural', 'Mural'], ['conteudo', 'Conteúdo'], ['grade', 'Aulas']]},
  aval: {quem: ['Carla Menezes', 'Prof. de avaliações'], itens: [['inicio', 'Início'], ['correcao', 'Corrigir', 20], ['provas', 'Avaliações'], ['montar', 'Montar prova'], ['banco', 'Banco de questões'], ['notas', 'Gabarito e notas']]},
  trilha: {quem: ['Paulo Viana', 'Prof. de trilha'], itens: [['inicio', 'Início'], ['trilha', 'Trilha e grade'], ['permissoes', 'Permissões e monitores'], ['mural', 'Aviso geral'], ['pesos', 'Pesos e notas'], ['alerta', 'Alunos em alerta', 3]]},
  admin: {quem: ['Sônia Ribeiro', 'Administração · NES'], itens: [['inicio', 'Início'], '|Pessoas', ['pessoas', 'Pessoas e papéis'], ['importar', 'Importar alunos'], ['migrar', 'Migrar de trilha'], ['permissoes', 'Permissões e monitores'], '|Trilha', ['trilha', 'Trilha e grade'], ['pesos', 'Pesos e notas'], ['mural', 'Aviso geral'], '|Controle', ['pedidos', 'Pedidos de questão', 2], ['log', 'Registro de ações']]},
};

/* ---------- Pedaços reaproveitados ---------- */
const cab = (titulo, sub, acoes = '', caminho = '') => `
  <div class="cabeca"><div>${caminho ? `<div class="trilha-caminho">${caminho}</div>` : ''}<h1>${titulo}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${acoes ? `<div class="acoes">${acoes}</div>` : ''}</div>`;
const selo = (t, k = '') => `<span class="selo ${k}">${t}</span>`;
const barra = (v, ruim) => `<div class="nota-faixa"><div class="barra-h ${ruim ? 'ruim' : ''}" style="width:90px"><div style="width:${v}%"></div></div><span>${v}%</span></div>`;

function semanaHTML(filtro, papel) {
  return `<div class="rolar-semana"><div class="semana">${SEMANA.map(dia => `
    <div class="dia ${dia.hoje ? 'hoje' : ''}"><h4>${dia.d}${dia.hoje ? ' · hoje' : ''}</h4>
    ${dia.aulas.filter(a => !filtro || a[0] === filtro).map(([k, h, t, s]) => `
      <a class="aula ${s}" style="--c:${DISC[k].c}" href="#${papel}/${papel === 'aluno' ? 'aula' : 'editar-aula'}/${k}">
        <b>${h} · ${DISC[k].nome}</b>${t}${s === 'remarcada' ? '<br><small>Remarcada de Ter 12/01</small>' : ''}</a>`).join('')}
    </div>`).join('')}</div></div>`;
}

function muralHTML(papel, podePostar) {
  const itens = [
    {quem: 'Júlia Prado', papel: 'monitora', quando: 'Hoje, 09:12', t: 'Plantão de dúvidas na sexta', x: 'Sexta, 14:00, no link de sempre. Tragam a Lista 2 começada.'},
    {auto: true, quando: 'Hoje, 08:00', t: 'Lista 2 liberada', x: 'Fecha amanhã, 13/01, às 23:59.', link: ['Abrir a Lista 2', '#aluno/prova/alg']},
    {auto: true, quando: 'Ontem, 16:05', t: 'Helena Duarte postou um material da aula de 11/01', x: 'Slides: Funções do 2º grau (PDF, 2,1 MB).', link: ['Ver o material', '#aluno/aula/alg']},
    {quem: 'Helena Duarte', papel: 'professora', quando: 'Seg 11/01', t: 'Bem-vindos à semana 2', x: 'Nesta semana: funções do 2º grau e inequações. A Lista 2 sai amanhã cedo.'},
  ];
  return `<ul class="lista mural">${itens.map(a => `<li class="${a.auto ? 'aviso-auto' : ''}">
    <div class="aviso-meta">${a.auto ? selo('automático', 'cor') : `<strong style="color:var(--tinta)">${a.quem}</strong> ${selo(a.papel)}`}<span>${a.quando}</span></div>
    <h3>${a.t}</h3><p>${a.x}</p>
    <div class="acoes">${a.link && papel === 'aluno' ? `<a href="${a.link[1]}">${a.link[0]}</a>` : ''}
    ${podePostar ? `<button class="btn sec peq" data-toast="No protótipo, a edição não é salva.">Editar</button><button class="btn perigo peq" data-toast="Aviso removido. Um aviso automático removido não volta sozinho.">Remover</button>` : ''}</div>
  </li>`).join('')}</ul>`;
}

function postarHTML(rotulo) {
  return `<div class="bloco" style="margin-bottom:22px"><h3>${rotulo}</h3>
    <div class="campo" style="margin-top:12px"><label for="av-t">Título</label><input id="av-t" type="text" placeholder="Ex.: Plantão de dúvidas na sexta"></div>
    <div class="campo"><label for="av-x">Mensagem</label><textarea id="av-x" placeholder="Escreva o aviso. Fórmulas entre $...$ aparecem desenhadas."></textarea></div>
    <div class="acoes"><button class="btn" data-toast="Aviso publicado para a turma. (Protótipo: nada foi salvo.)">Publicar</button><label style="display:flex;gap:8px;align-items:center;margin:0;font-weight:400"><input type="checkbox"> Fixar no topo</label></div></div>`;
}

function arquivosHTML() {
  const arqs = [['PDF', 'Slides · Funções do 2º grau.pdf', '2,1 MB'], ['LINK', 'GeoGebra: gráfico da parábola', 'geogebra.org'], ['VÍDEO', 'Gravação da aula de 11/01', '1h32']];
  return `<div id="arqs">${arqs.map(a => `<div class="arquivo"><span class="tipo">${a[0]}</span><span style="flex:1">${a[1]}<br><small>${a[2]}</small></span><button class="btn perigo peq" data-remove>Tirar</button></div>`).join('')}</div>
  <div class="soltar" data-envia tabindex="0" role="button">Arraste um arquivo aqui ou <u>escolha no computador</u><br><small>Um de cada vez. Cada envio aparece na lista acima antes de liberar o próximo.</small></div>
  <div class="linha-campos" style="margin-top:12px"><div><label for="lnk">Ou cole um link</label><input id="lnk" type="text" placeholder="https://"></div><div style="align-self:end"><button class="btn sec" data-addlink>Adicionar link</button></div></div>`;
}

/* ---------- Telas ---------- */
const T = {};

/* Entrar e primeiro acesso */
T['entrar'] = {cheia: true, notas: [
  ['RF-01 · 033', 'Entrar com e-mail e senha. "Primeiro acesso" e "Esqueci minha senha" ficam visíveis, sem precisar pedir ao admin.', 'Já existe; aqui só muda o visual.'],
  ['RF-24', 'Depois de 5 tentativas erradas, a conta trava por um tempo, e a mensagem diz quanto falta.', 'Já existe (bloqueio por tentativas).'],
], html: () => `<div class="tela-entrar">
  <div class="lado"><h1>Curso de Verão NES 2027</h1><p>Aulas, listas, provas e notas num lugar só.</p></div>
  <form onsubmit="return false">${P(1)}<h2 style="margin-top:0">Entrar</h2>
    <div class="campo"><label for="em">E-mail</label><input id="em" type="email" value="lucas.andrade@exemplo.com"></div>
    <div class="campo"><label for="se">Senha</label><input id="se" type="password" value="........"></div>
    <div class="acoes"><button class="btn" data-ir="#aluno/inicio">Entrar</button><a href="#primeiro-acesso">Primeiro acesso ou esqueci a senha</a></div>
    <p class="fraco" style="margin-top:18px">${P(2)}Muitas tentativas erradas travam a conta por 15 minutos.</p>
    <p class="fraco">Protótipo: use o seletor "Entrar como" no topo para ver cada papel.</p></form></div>`};

T['primeiro-acesso'] = {cheia: true, notas: [
  ['RF-01 · 033', 'O link do e-mail abre esta tela, cria a senha e expira em 7 dias. Link vencido mostra como pedir outro.', 'Já existe; aqui só muda o visual.'],
  ['053', 'O e-mail chega de verdade, enviado pela conta do NES.', 'Hoje o envio depende da conta de e-mail, que ainda não foi definida.'],
], html: () => `<div class="tela-entrar"><div class="lado"><h1>Crie sua senha</h1><p>Este link vale até 19/01/2027.</p></div>
  <form onsubmit="return false">${P(1)}<h2 style="margin-top:0">Primeiro acesso</h2><p class="fraco">Lucas Andrade · lucas.andrade@exemplo.com</p>
  <div class="campo"><label for="s1">Nova senha</label><input id="s1" type="password"><div class="ajuda">Pelo menos 8 caracteres, e não pode ser só números.</div></div>
  <div class="campo"><label for="s2">Repita a senha</label><input id="s2" type="password"></div>
  <div class="acoes"><button class="btn" data-ir="#aluno/inicio">Salvar e entrar</button></div>
  <p class="fraco" style="margin-top:18px">${P(2)}Não recebeu o e-mail? <a href="#" data-toast="Um novo link foi enviado. (Protótipo)">Enviar de novo</a></p></form></div>`};

/* ----- Aluno ----- */
T['aluno/inicio'] = {notas: [
  ['RF-26 · 059', '"Para fazer agora" no topo: o que vence primeiro, com data e um botão que leva direto à tarefa.', 'Hoje o painel do aluno repete botões da barra lateral e não mostra prazos.'],
  ['RF-26 · 059', 'Cada disciplina é um cartão que abre a página dela, com próxima aula, pendências e frequência.', 'Hoje não existe página da disciplina.'],
  ['RF-30', 'Alerta de frequência aparece para o próprio aluno, antes de virar problema.', 'Hoje o alerta só aparece para o professor e a coordenação.'],
  ['RF-20 · 047', 'Avisos recentes de todas as disciplinas, inclusive os automáticos (material novo, lista liberada).', 'Os avisos automáticos já existem (047); falta este resumo no início.'],
], html: () => `${cab('Boa tarde, Lucas', 'Terça, 12 de janeiro · semana 2 de 4')}
  <div class="aviso-caixa">${P(3)}Sua frequência em <strong>Geometria</strong> está em 78%. O mínimo é 75%: se faltar mais uma aula, você entra em alerta. <a href="#aluno/frequencia">Ver frequência</a></div>
  <div class="duas"><div>
    <h2 style="margin-top:0">${P(1)}Para fazer agora</h2>
    <ul class="lista">
      <li><div class="q"><strong>Lista 2 · Álgebra</strong><small>5 questões · você respondeu 3</small></div><div class="data">fecha amanhã, 23:59<br><a class="btn peq" href="#aluno/prova/alg">Continuar</a></div></li>
      <li><div class="q"><strong>Prova 1 · Geometria</strong><small>Prova em PDF: baixe, resolva e envie a resposta</small></div><div class="data">fecha qui 14/01, 23:59<br><a class="btn sec peq" href="#aluno/entrega/geo">Enviar resposta</a></div></li>
      <li><div class="q"><strong>Aula de Cálculo 1, hoje às 16:00</strong><small>Limites laterais · Marina Teixeira</small></div><div class="data">em 2 horas<br><a class="btn sec peq" href="#aluno/aula/cal">Ver a aula</a></div></li>
    </ul>
    <h2>${P(2)}Minhas disciplinas</h2>
    <div class="grade">${Object.entries(DISC).map(([k, d]) => `<a class="cartao" style="--c:${d.c}" href="#aluno/disciplina/${k}">
      <h3>${d.nome}</h3><span class="prof">${d.prof}</span>
      <div class="linhas"><span>Próxima aula: <strong>${d.prox}</strong></span><span>${d.pend ? `<strong style="color:var(--alerta)">${d.pend} pendente</strong>` : 'Nada pendente'} · frequência ${d.freq}%</span><span class="fraco">${d.aviso}</span></div></a>`).join('')}</div>
  </div><aside>
    <h2 style="margin-top:0">${P(4)}Avisos recentes</h2>
    <ul class="lista mural">${AVISOS.aluno.map(a => `<li class="${a[3] ? 'aviso-auto' : ''}"><div class="aviso-meta">${selo(a[2])}<span>${a[0]}</span></div>${a[1]}</li>`).join('')}</ul>
    <p style="margin-top:12px"><a href="#aluno/disciplina/alg">Ver o mural de cada disciplina</a></p>
  </aside></div>`};

T['aluno/disciplina'] = {notas: [
  ['RF-20 · RF-37 · 063', 'Página da disciplina com três abas: Mural, Atividades e Conteúdo. Abre pelo cartão do início.', 'Hoje não existe; mural, listas e materiais ficam em telas separadas.'],
  ['RF-20 · 047', 'Os avisos automáticos ficam marcados como "automático" e levam direto ao material ou à lista.', 'Já existe (047).'],
  ['037 · 043', 'A monitora posta no mural da oferta, com o papel dela visível.', 'Hoje não existe monitor.'],
  ['063', 'Atividades por semana, a mais recente em cima, com a situação de cada uma.', 'Hoje as listas aparecem numa lista única.'],
  ['RF-09 · 055', 'Conteúdo agrupado por aula, de uma fonte só: o que o professor tirou some para o aluno.', 'Hoje a tela lê duas fontes, e material removido continua aparecendo (B011).'],
], html: k => { const d = DISC[k] || DISC.alg; return `${cab(d.nome, `${d.prof} · Turma A${k === 'alg' ? ' · monitora: Júlia Prado' : ''}`, `<a class="btn sec" href="#aluno/aulas">Ver aulas na grade</a>`, `<a href="#aluno/inicio">Início</a> / ${d.nome}`)}
  ${P(1)}<div class="abas" role="tablist"><button role="tab" aria-selected="true" data-aba="mural">Mural</button><button role="tab" aria-selected="false" data-aba="ativ">Atividades</button><button role="tab" aria-selected="false" data-aba="cont">Conteúdo</button></div>
  <section data-painel="mural">${P(2)}${P(3)}${muralHTML('aluno', false)}</section>
  <section data-painel="ativ" hidden>${P(4)}
    <h2 style="margin-top:0">Semana 2 · 11 a 15/01</h2><ul class="lista">
      <li><div class="q"><strong>Lista 2 · Funções do 2º grau</strong><small>Lista · 5 questões · responder online</small></div><div class="data">${selo('pendente', 'alerta')}<br>fecha 13/01, 23:59</div></li></ul>
    <h2>Semana 1 · 04 a 08/01</h2><ul class="lista">
      <li><div class="q"><strong>Lista 1 · Conjuntos e funções</strong><small>Lista · 6 questões</small></div><div class="data">${selo('corrigida · 85', 'ok')}<br><a href="#aluno/boletim">ver correção</a></div></li>
      <li><div class="q"><strong>Simulado diagnóstico</strong><small>Simulado · 10 questões</small></div><div class="data">${selo('corrigida · 70', 'ok')}</div></li></ul></section>
  <section data-painel="cont" hidden>${P(5)}
    <h2 style="margin-top:0">Aula de 11/01 · Funções do 2º grau</h2>
    <div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">Slides · Funções do 2º grau.pdf<br><small>2,1 MB</small></span><a href="#aluno/aula/alg">abrir</a></div>
    <div class="arquivo"><span class="tipo">VÍDEO</span><span style="flex:1">Gravação da aula<br><small>1h32</small></span><a href="#aluno/aula/alg">assistir</a></div>
    <h2>Aula de 06/01 · Conjuntos</h2>
    <div class="arquivo"><span class="tipo">LINK</span><span style="flex:1">Exercícios extras (Khan Academy)<br><small>link externo</small></span><a href="#" data-toast="Abriria o link externo.">abrir</a></div>
    <h2>Material avulso</h2>
    <div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">Resumo de fórmulas da disciplina<br><small>480 KB</small></span><a href="#" data-toast="Baixaria o arquivo.">baixar</a></div>
  </section>`; }};

T['aluno/aulas'] = {notas: [
  ['RF-37 · 067', 'Minhas aulas em grade semanal: a semana inteira cabe numa tela, e hoje fica destacado.', 'Hoje as aulas aparecem numa lista longa.'],
  ['RF-27', 'Aula remarcada aparece com outra cor e diz de onde veio.', 'A remarcação já existe; falta mostrar ao aluno.'],
], html: () => `${cab('Minhas aulas', 'Semana 2 · 11 a 15 de janeiro', `<button class="btn sec" data-toast="Mostraria a semana 1.">Semana anterior</button><button class="btn sec" data-toast="Mostraria a semana 3.">Próxima semana</button>`)}
  ${P(1)}${P(2)}${semanaHTML(null, 'aluno')}
  <p class="fraco" style="margin-top:12px">Cores por disciplina: ${Object.values(DISC).map(d => `<span><span class="amostra" style="background:${d.c}"></span>${d.nome}</span>`).join(' · ')}</p>`};

T['aluno/aula'] = {notas: [
  ['RF-37 · 055', 'A aula abre com título, vídeo e materiais relacionados embaixo.', 'Hoje a aula não tem título próprio nem vídeo.'],
  ['RF-28', 'Botão do Meet só aparece perto do horário; depois, a gravação ocupa o lugar dele.', 'O link do Meet já existe.'],
  ['RF-09 · 055', 'Materiais vêm de uma fonte só (app de conteúdo).', 'Hoje há duas fontes de material (B011, B022, B023).'],
], html: k => { const d = DISC[k] || DISC.alg; return `${cab('Funções do 2º grau: gráfico e raízes', `${d.nome} · ${d.prof} · Seg 11/01, 14:00 às 15:40`, selo('Você esteve presente', 'ok'), `<a href="#aluno/aulas">Minhas aulas</a> / ${d.nome}`)}
  <div class="duas"><div>${P(1)}${P(2)}
    <div style="aspect-ratio:16/9;background:#16191d;border-radius:6px;display:grid;place-items:center;color:#fff;cursor:pointer" data-toast="Tocaria a gravação.">
      <div style="text-align:center"><div style="width:0;height:0;border-left:26px solid #fff;border-top:16px solid transparent;border-bottom:16px solid transparent;margin:0 auto 10px"></div>Gravação da aula · 1h32</div></div>
    <h2>Sobre a aula</h2><p>Gráfico da parábola, vértice e raízes. Como saber, pelo discriminante, quantas raízes reais a função tem: <span class="formula">Δ = b² − 4ac</span>.</p>
  </div><aside><h2 style="margin-top:0">${P(3)}Materiais da aula</h2>
    <div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">Slides · Funções do 2º grau.pdf<br><small>2,1 MB</small></span><a href="#" data-toast="Baixaria o arquivo.">baixar</a></div>
    <div class="arquivo"><span class="tipo">LINK</span><span style="flex:1">GeoGebra: gráfico da parábola</span><a href="#" data-toast="Abriria o link.">abrir</a></div>
    <h2>Atividade desta aula</h2><ul class="lista"><li><div class="q"><strong>Lista 2</strong><small>fecha amanhã, 23:59</small></div><a class="btn peq" href="#aluno/prova/alg">Abrir</a></li></ul>
  </aside></div>`; }};

T['aluno/avaliacoes'] = {notas: [
  ['RF-36 · 071', 'Uma lista só, com a disciplina, o tipo, como responder e até quando. Filtro por situação.', 'Já existe em parte (cartões e filtro feitos pelo Victor em 11/12). Aqui a lista fica numa tela, sem precisar entrar em trilha e disciplina.'],
  ['RF-35', 'Quem tem horário especial vê o próprio prazo, com a marcação "horário especial".', 'O horário especial já existe; falta mostrar o prazo de cada aluno nesta lista.'],
  ['034 · 071', 'A coluna "Como responder" mostra o modo escolhido pelo professor.', 'Hoje são 2 modos; o plano pede 3. Decisão em aberto.'],
], html: () => `${cab('Avaliações', 'Listas, simulados e provas de todas as disciplinas')}
  ${P(1)}<div class="filtros" data-filtros="av"><button aria-pressed="true" data-f="todas">Todas</button><button aria-pressed="false" data-f="pendente">Pendentes (2)</button><button aria-pressed="false" data-f="entregue">Entregues</button><button aria-pressed="false" data-f="corrigida">Corrigidas</button></div>
  <div class="rolar"><table><thead><tr><th>Avaliação</th><th>Disciplina</th><th>${P(3)}Como responder</th><th>Prazo</th><th>Situação</th><th></th></tr></thead><tbody data-lista="av">
    <tr data-s="pendente"><td><strong>Lista 2</strong></td><td>Álgebra</td><td>Online, numa página ${DEC()}</td><td>13/01, 23:59</td><td>${selo('pendente', 'alerta')}</td><td><a class="btn peq" href="#aluno/prova/alg">Continuar</a></td></tr>
    <tr data-s="pendente"><td><strong>Prova 1</strong></td><td>Geometria</td><td>PDF inteiro</td><td>14/01, 23:59</td><td>${selo('pendente', 'alerta')}</td><td><a class="btn sec peq" href="#aluno/entrega/geo">Enviar</a></td></tr>
    <tr data-s="entregue"><td><strong>Lista 1</strong></td><td>Cálculo 1</td><td>Questão por questão</td><td>${P(2)}10/01, 23:59 ${selo('horário especial', 'cor')}</td><td>${selo('entregue')}</td><td><a href="#" data-toast="Abriria as respostas enviadas.">ver</a></td></tr>
    <tr data-s="corrigida"><td><strong>Lista 1</strong></td><td>Álgebra</td><td>Online, numa página</td><td>08/01, 23:59</td><td>${selo('corrigida · 85', 'ok')}</td><td><a href="#aluno/boletim">ver nota</a></td></tr>
    <tr data-s="corrigida"><td><strong>Lista 1</strong></td><td>Programação</td><td>Questão por questão</td><td>09/01, 23:59</td><td>${selo('corrigida · 79', 'ok')}</td><td><a href="#aluno/boletim">ver nota</a></td></tr>
  </tbody></table></div>`};

T['aluno/prova'] = {notas: [
  ['RF-36 · 071', 'Modo "uma página": todas as questões numa tela, com a barra de progresso e o prazo sempre à vista.', 'Este modo não existe hoje. Decisão em aberto: ficar com 2 modos ou criar o terceiro.'],
  ['RF-36', 'Salva sozinho a cada resposta e diz a hora do último salvamento.', 'Hoje cada questão é salva numa tela separada.'],
  ['RF-40', 'Fórmulas aparecem desenhadas no enunciado e nas alternativas.', 'Já existe (KaTeX).'],
  ['RF-36', 'Questão dissertativa aceita texto ou foto/PDF da resolução.', 'Já existe.'],
], html: () => `${cab('Lista 2 · Funções do 2º grau', 'Álgebra · Helena Duarte', '', `<a href="#aluno/avaliacoes">Avaliações</a> / Lista 2`)}
  <div class="fixo-prova">${P(1)}${P(2)}<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:14.5px;margin-bottom:8px"><strong>3 de 5 respondidas</strong><span>Fecha amanhã, 13/01, às 23:59</span><span class="fraco">Salvo automaticamente às 15:42</span></div><div class="progresso"><div style="width:60%"></div></div></div>
  ${P(3)}
  ${[['1', 'Qual é o vértice da parábola <span class="formula">f(x) = x² − 4x + 3</span>?', ['(2, −1)', '(−2, 15)', '(4, 3)', '(1, 0)'], 0],
     ['2', 'Quantas raízes reais tem <span class="formula">g(x) = 2x² + 3x + 5</span>?', ['Nenhuma', 'Uma', 'Duas', 'Infinitas'], 0],
     ['3', 'Para quais valores de <span class="formula">x</span> vale <span class="formula">x² − 9 &lt; 0</span>?', ['−3 &lt; x &lt; 3', 'x &lt; 3', 'x &gt; −3', 'x &gt; 9'], 0]]
    .map(([n, e, alts, m]) => `<div class="questao"><div class="topo-q"><span>Questão ${n} · objetiva</span><span>20 pontos ${selo('respondida', 'ok')}</span></div><p>${e}</p>
      ${alts.map((a, i) => `<label class="opcao"><input type="radio" name="q${n}" ${i === m ? 'checked' : ''}> ${a}</label>`).join('')}</div>`).join('')}
  <div class="questao"><div class="topo-q"><span>Questão 4 · dissertativa</span><span>20 pontos ${selo('em branco', 'alerta')}</span></div>
    <p>Mostre que, se <span class="formula">a &gt; 0</span>, a função <span class="formula">f(x) = ax² + bx + c</span> tem valor mínimo em <span class="formula">x = −b/2a</span>.</p>${P(4)}
    <textarea placeholder="Escreva a resolução. Use $...$ para fórmulas."></textarea>
    <p class="fraco" style="margin-top:8px">ou <a href="#" data-toast="Abriria a câmera ou os arquivos.">envie foto ou PDF da resolução</a></p></div>
  <div class="questao"><div class="topo-q"><span>Questão 5 · objetiva</span><span>20 pontos ${selo('em branco', 'alerta')}</span></div><p>A soma das raízes de <span class="formula">x² − 5x + 6 = 0</span> é:</p>
    ${['5', '6', '−5', '1'].map(a => `<label class="opcao"><input type="radio" name="q5"> ${a}</label>`).join('')}</div>
  <div class="acoes" style="justify-content:space-between;border-top:1px solid var(--linha);padding-top:16px"><span class="fraco">Você pode mudar as respostas até o prazo.</span><button class="btn" data-dlg="enviar-lista">Revisar e enviar</button></div>`};

T['aluno/entrega'] = {notas: [
  ['RF-36 · 048', 'Prova em PDF: o aluno baixa o enunciado, envia a resposta e pode trocar até o prazo.', 'Já existe; falta o comprovante.'],
  ['048', 'Comprovante com data, hora e código do arquivo, que o aluno pode guardar.', 'Não existe hoje.'],
  ['052', 'Fotos do celular viram um PDF só, na ordem escolhida pelo aluno.', 'Não existe hoje (precisa de biblioteca nova).'],
  ['RF-35 · 048', 'Prazo do aluno com horário especial e regra de atraso visíveis antes de enviar.', 'Regra de atraso ainda sem decisão (B005).'],
], html: () => `${cab('Prova 1 · Geometria', 'Ricardo Lemos · Prova em PDF', '', `<a href="#aluno/avaliacoes">Avaliações</a> / Prova 1`)}
  <div class="duas"><div>
    <div class="bloco" style="margin-bottom:18px"><h3>1. Baixe a prova</h3><div class="arquivo" style="margin-top:10px"><span class="tipo">PDF</span><span style="flex:1">Prova 1 · Geometria.pdf<br><small>4 páginas · 380 KB</small></span><a class="btn sec peq" href="#" data-toast="Baixaria o PDF da prova.">Baixar</a></div></div>
    <div class="bloco"><h3>${P(1)}2. Envie a sua resposta</h3>
      <div class="abas" role="tablist" style="margin-top:8px"><button role="tab" aria-selected="true" data-aba="pdf">Um arquivo PDF</button><button role="tab" aria-selected="false" data-aba="fotos">${P(3)}Fotos do celular</button></div>
      <section data-painel="pdf"><div class="soltar" tabindex="0" role="button" data-toast="Abriria a escolha de arquivo.">Arraste o PDF aqui ou <u>escolha no computador</u><br><small>Até 20 MB</small></div></section>
      <section data-painel="fotos" hidden><p class="fraco">As fotos viram um PDF só, nesta ordem. Use as setas para mudar a ordem.</p>
        <ul class="lista" data-ordenavel>${['Página 1 · IMG_2041.jpg', 'Página 2 · IMG_2042.jpg', 'Página 3 · IMG_2044.jpg'].map(f => `<li><span class="q">${f}</span><span class="ordem"><button data-sobe aria-label="Subir">↑</button><button data-desce aria-label="Descer">↓</button></span></li>`).join('')}</ul>
        <p style="margin-top:10px"><a href="#" data-toast="Abriria a câmera.">Tirar mais uma foto</a></p></section>
      <div class="acoes" style="margin-top:16px"><button class="btn" data-mostra="recibo">Enviar resposta</button></div></div>
    <div id="recibo" hidden style="margin-top:22px">${P(2)}<div class="recibo"><strong style="font-family:var(--serifa);font-size:20px">Comprovante de entrega</strong>
      <dl><dt>Aluno</dt><dd>Lucas Andrade</dd><dt>Avaliação</dt><dd>Prova 1 · Geometria</dd><dt>Recebido em</dt><dd>12/01/2027, 15:47:12</dd><dt>Arquivo</dt><dd>resposta_prova1.pdf (3 páginas)</dd><dt>Código</dt><dd><code>7f3a·91c2·04be</code></dd></dl>
      <p class="fraco" style="margin:14px 0 0">Você pode trocar o arquivo até 14/01, 23:59. Uma cópia foi para o seu e-mail.</p></div></div>
  </div><aside><h2 style="margin-top:0">${P(4)}Prazo</h2><p class="numero" style="font-size:28px">Qui 14/01, 23:59</p><p class="fraco">Faltam 2 dias e 8 horas.</p>
    <div class="aviso-caixa">Entrega depois do prazo: ${DEC('aceita? até quando?')}</div>
    <p class="fraco">Tem horário especial? O seu prazo aparece aqui, já ajustado.</p></aside></div>`};

T['aluno/boletim'] = {notas: [
  ['RF-18 · 075', 'Boletim por disciplina, com cada avaliação, o peso e a nota da disciplina. Média geral em destaque.', 'O boletim por disciplina já existe; muda a leitura.'],
  ['075', 'Baixar o boletim em PDF, igual à tela.', 'Não existe hoje.'],
  ['RF-18 · 036', 'Escala da média: o RF-18 diz de 0 a 10; o código usa de 0 a 100.', 'Decisão em aberto.'],
  ['076 · B021', 'Mesmo arredondamento em todas as telas.', 'Hoje cada tela arredonda de um jeito (B021).'],
], html: () => `${cab('Boletim', 'Curso de Verão NES 2027 · até 12/01', `${P(2)}<button class="btn sec" data-toast="Baixaria o boletim em PDF, igual a esta tela.">Baixar PDF</button>`)}
  <div class="numeros" style="margin-bottom:24px"><div>${P(1)}<span class="numero">81,8</span><span>Média geral ${P(3)}${DEC('escala 0–10 ou 0–100')}</span></div><div><span class="numero">89%</span><span>Frequência geral</span></div><div><span class="numero">7</span><span>Avaliações corrigidas</span></div></div>
  ${Object.values(DISC).map(d => `<h2 style="border-left:4px solid ${d.c};padding-left:10px">${d.nome} <small class="fraco" style="font-family:var(--sans);font-size:15px">· nota da disciplina ${d.nota}</small></h2>
    <div class="rolar"><table><thead><tr><th>Avaliação</th><th class="num">Peso</th><th class="num">Nota</th><th>Situação</th></tr></thead><tbody>
    <tr><td>Simulado diagnóstico</td><td class="num">0</td><td class="num">70</td><td>${selo('não conta na média')}</td></tr>
    <tr><td>Lista 1</td><td class="num">1</td><td class="num">${d.nota}</td><td>${selo('corrigida', 'ok')}</td></tr>
    <tr><td>Lista 2</td><td class="num">1</td><td class="num">–</td><td>${selo('aberta')}</td></tr></tbody></table></div>`).join('')}
  <p class="fraco" style="margin-top:16px">${P(4)}Notas com uma casa decimal, arredondadas da mesma forma em todo o sistema.</p>`};

T['aluno/frequencia'] = {notas: [
  ['RF-30', 'Frequência por disciplina, com o mínimo marcado e quantas faltas ainda cabem.', 'O cálculo já existe; o aluno ainda não vê assim.'],
  ['RF-19', 'Justificar a falta direto da aula em que faltou, com anexo.', 'Já existe; muda o caminho até ela.'],
], html: () => `${cab('Frequência', 'Mínimo de 75% em cada disciplina')}
  ${P(1)}<div class="rolar"><table><thead><tr><th>Disciplina</th><th>Presença</th><th class="num">Aulas</th><th>Ainda pode faltar</th></tr></thead><tbody>
  ${Object.values(DISC).map(d => `<tr class="${d.freq < 80 ? 'destaque' : ''}"><td><strong>${d.nome}</strong></td><td>${barra(d.freq, d.freq < 80)}</td><td class="num">${Math.round(9 * d.freq / 100)} de 9</td><td>${d.freq < 80 ? '<strong style="color:var(--alerta)">nenhuma aula</strong>' : '2 aulas'}</td></tr>`).join('')}
  </tbody></table></div>
  <h2>${P(2)}Faltas</h2><ul class="lista">
  <li><div class="q"><strong>Geometria · Qua 06/01</strong><small>Semelhança de triângulos</small></div><div class="data">${selo('sem justificativa', 'alerta')}<br><button class="btn sec peq" data-dlg="justificar">Justificar</button></div></li>
  <li><div class="q"><strong>Geometria · Seg 04/01</strong><small>Ângulos</small></div><div class="data">${selo('justificativa em análise', 'atencao')}</div></li>
  <li><div class="q"><strong>Programação · Sex 08/01</strong><small>Variáveis</small></div><div class="data">${selo('justificada', 'ok')}</div></li></ul>`};

/* ----- Prof. de disciplina e monitor ----- */
function profInicio(monitor) {
  return `${cab(monitor ? 'Olá, Júlia' : 'Boa tarde, Helena', monitor ? 'Você é monitora de Álgebra · Turma A, autorizada por Helena Duarte em 05/01.' : 'Terça, 12 de janeiro · semana 2 de 4')}
  ${monitor ? `<div class="aviso-caixa info">${P(1)}Você também é aluna da Turma B. Para ver suas aulas e provas, troque o papel no topo da página.</div>` : ''}
  <div class="duas"><div>
    <h2 style="margin-top:0">Hoje</h2><ul class="lista"><li><div class="q"><strong>Nenhuma aula de Álgebra hoje</strong><small>Próxima: Qua 13/01, 14:00 · Inequações · Turma A</small></div><a class="btn sec peq" href="#${monitor ? 'monitor' : 'prof'}/editar-aula/alg">Preparar a aula</a></li></ul>
    <h2>${P(monitor ? 2 : 1)}${monitor ? 'Onde você é monitora' : 'Minhas turmas'}</h2>
    <div class="grade">${(monitor ? [['Álgebra · Turma A', '38 alunos · Helena Duarte']] : [['Álgebra · Turma A', '38 alunos · monitora Júlia Prado'], ['Álgebra · Turma B', '35 alunos · sem monitor']]).map(o => `
      <a class="cartao" href="#${monitor ? 'monitor' : 'prof'}/mural"><h3>${o[0]}</h3><span class="prof">${o[1]}</span><div class="linhas"><span>Último aviso: Lista 2 liberada</span><span>Próxima aula: Qua 13/01, 14:00</span></div></a>`).join('')}</div>
    ${monitor ? `<h2>O que você pode fazer</h2><ul class="lista"><li><span class="q">Postar avisos no mural da turma</span><a href="#monitor/mural">Mural</a></li><li><span class="q">Enviar materiais e organizar o conteúdo das aulas</span><a href="#monitor/conteudo">Conteúdo</a></li><li><span class="q">Ver a grade de aulas</span><a href="#monitor/grade">Aulas</a></li></ul><p class="fraco" style="margin-top:10px">Você não vê notas, respostas nem dados pessoais dos alunos.</p>` : ''}
  </div><aside>${monitor ? '' : `<h2 style="margin-top:0">${P(2)}Alunos em alerta</h2><ul class="lista">
    ${[['Bruna Castro', 'Turma A', 72], ['Diego Rocha', 'Turma A', 74], ['Igor Matos', 'Turma B', 70]].map(a => `<li><div class="q"><strong>${a[0]}</strong><small>Álgebra · ${a[1]}</small></div><div class="data"><strong style="color:var(--alerta)">${a[2]}%</strong></div></li>`).join('')}</ul>
    <p style="margin-top:10px"><a href="#prof/alerta">Ver todos e as faltas de cada um</a></p>`}</aside></div>`;
}
T['prof/inicio'] = {notas: [
  ['RF-26 · 060', 'As turmas viram cartões que abrem o mural, com o mesmo visual que o aluno vê.', 'Hoje o cartão abre a lista de aulas.'],
  ['RF-30 · 072', 'Alunos em alerta só da disciplina dele, clicáveis. "Justificativas pendentes" sai daqui e vai para quem avalia.', 'O cartão existe; falta levar a todas as disciplinas e tirar as justificativas do painel.'],
], html: () => profInicio(false)};
T['monitor/inicio'] = {notas: [
  ['037 · 069', 'O monitor tem papel próprio no seletor, com menu e painel só das ofertas que monitora.', 'Hoje não existe monitor.'],
  ['037', 'Qualquer pessoa pode ser monitor: aluno de outra trilha, professor ou alguém de fora. O painel diz quem autorizou e quando.', 'Não existe hoje.'],
], html: () => profInicio(true)};

const muralProf = monitor => `${cab('Mural · Álgebra · Turma A', 'O que você publica aqui aparece para os 38 alunos da turma.', '', monitor ? 'Monitoria' : '<a href="#prof/inicio">Início</a> / Mural')}
  ${P(1)}${postarHTML(monitor ? 'Novo aviso (como monitora)' : 'Novo aviso')}${P(2)}${muralHTML('prof', true)}`;
T['prof/mural'] = {notas: [
  ['RF-20 · 043 · 060', 'Postar aviso direto do mural da turma, com o mesmo visual que o aluno vê.', 'O mural existe (043); muda o caminho e o visual.'],
  ['047 · B014', 'Avisos automáticos podem ser editados ou removidos. Removido, não volta sozinho.', 'Hoje o aviso de lista removido volta no próximo acesso (B014).'],
], html: () => muralProf(false)};
T['monitor/mural'] = {notas: [
  ['037 · 043', 'A monitora posta no mural só da oferta que monitora; o aviso mostra que veio da monitora.', 'Hoje o monitor não existe.'],
  ['041', 'Prof. de avaliações sem marcação de monitor recebe 403 aqui.', 'Já recebe hoje; com a marcação, passa a ter acesso.'],
], html: () => muralProf(true)};

const conteudoTela = papel => `${cab('Conteúdo · Álgebra · Turma A', 'Materiais por aula e avulsos. O aluno vê exatamente esta lista.', '', papel === 'monitor' ? 'Monitoria' : '')}
  ${P(1)}<h2 style="margin-top:0">Aula de 11/01 · Funções do 2º grau</h2>${arquivosHTML()}
  <h2>${P(2)}Material avulso</h2><div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">Resumo de fórmulas da disciplina<br><small>480 KB · enviado por Helena Duarte</small></span><button class="btn perigo peq" data-remove>Tirar</button></div>`;
T['prof/conteudo'] = {notas: [
  ['RF-09 · 039', 'Envio um por um: cada arquivo aparece na lista antes de liberar o próximo.', 'Já existe (039).'],
  ['047', 'Cada material novo gera um aviso automático no mural, com link.', 'Já existe (047).'],
], html: () => conteudoTela('prof')};
T['monitor/conteudo'] = {notas: T['prof/conteudo'].notas, html: () => conteudoTela('monitor')};

const gradeProf = papel => `${cab('Minhas aulas', 'Álgebra · Turmas A e B · semana 2', `<button class="btn sec" data-toast="Mostraria a semana 1.">Semana anterior</button><button class="btn sec" data-toast="Mostraria a semana 3.">Próxima semana</button>`)}
  ${P(1)}${semanaHTML('alg', papel)}
  <div class="acoes" style="margin-top:16px">${P(2)}<button class="btn" data-dlg="remarcar">Remarcar uma aula</button>${papel === 'prof' ? `<span class="fraco">${P(3)}Remarcar sem pedir ao prof. de trilha? ${DEC('RF-07 × 045')}</span>` : ''}</div>`;
T['prof/grade'] = {notas: [
  ['RF-26 · 068', 'Grade semanal no lugar da lista gigante de aulas. Clicar abre a edição da aula.', 'Hoje é uma lista longa.'],
  ['RF-27 · 016', 'Remarcar olhando a agenda dos alunos: o sistema avisa quem tem outra aula no novo horário.', 'Já existe (016); muda o caminho.'],
  ['RF-07 · 045', 'Delegação: o prof. de disciplina só remarca com permissão do prof. de trilha?', 'Hoje ele remarca sem permissão, como o RF-07 diz. A 045 pede o contrário. Decisão em aberto.'],
], html: () => gradeProf('prof')};
T['monitor/grade'] = {notas: [['037', 'A monitora vê e prepara as aulas da oferta dela; remarcar fica com o professor.', 'Não existe hoje.']], html: () => gradeProf('monitor')};

const editarAula = papel => `${cab('Editar aula · Qua 13/01, 14:00', 'Álgebra · Turma A', `<button class="btn" data-toast="Aula salva. (Protótipo)">Salvar</button>`, `<a href="#${papel}/grade">Minhas aulas</a> / Qua 13/01`)}
  <div class="duas"><div>${P(1)}
    <div class="campo"><label for="ta">Título da aula</label><input id="ta" type="text" value="Inequações do 2º grau"></div>
    <div class="campo"><label for="tv">Vídeo (gravação ou vídeo de apoio)</label><input id="tv" type="text" placeholder="Link do YouTube ou do Drive"><div class="ajuda">Depois da aula, a gravação entra aqui.</div></div>
    <div class="campo"><label for="tr">Resumo para o aluno</label><textarea id="tr">Estudo do sinal da função do 2º grau e resolução de inequações como $x^2 - 9 &lt; 0$.</textarea></div>
    <h2>${P(2)}Arquivos relacionados à aula</h2>${arquivosHTML()}
  </div><aside><h2 style="margin-top:0">Esta aula</h2><dl style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0"><dt class="fraco">Horário</dt><dd style="margin:0">14:00 às 15:40</dd><dt class="fraco">Meet</dt><dd style="margin:0">meet.google.com/abc-defg-hij</dd><dt class="fraco">Situação</dt><dd style="margin:0">Programada</dd></dl>
    <div class="aviso-caixa" style="margin-top:18px">${P(3)}Mudar o dia do horário fixo nunca move aula que já começou nem aula remarcada à mão.</div></aside></div>`;
T['prof/editar-aula'] = {notas: [
  ['RF-09 · 055 · 064', 'A aula tem título, vídeo e resumo próprios.', 'Hoje não tem título nem vídeo próprios.'],
  ['064 · 039', 'Arquivos relacionados um por um, também em aulas passadas. Nenhum arquivo some ao enviar outro.', 'Hoje é uma caixa de links na edição da aula.'],
  ['B003 · B016', 'Regra visível: a grade nunca joga aula para o passado.', 'Hoje mudar o dia pode mover a aula para um dia que já passou (B003).'],
], html: () => editarAula('prof')};
T['monitor/editar-aula'] = {notas: T['prof/editar-aula'].notas, html: () => editarAula('monitor')};

const alertaTela = papel => `${cab('Alunos em alerta', papel === 'prof' ? 'Álgebra · só as suas turmas' : 'Toda a trilha')}
  ${P(1)}<div class="rolar"><table><thead><tr><th>Aluno</th><th>Turma</th><th>Disciplina</th><th>Presença</th><th>Faltas sem justificativa</th><th></th></tr></thead><tbody>
  ${[['Bruna Castro', 'A', 'Álgebra', 72, 2], ['Diego Rocha', 'A', 'Álgebra', 74, 1], ['Igor Matos', 'B', 'Álgebra', 70, 3]].concat(papel === 'prof' ? [] : [['Lucas Andrade', 'A', 'Geometria', 78, 1]])
    .map(a => `<tr><td><strong>${a[0]}</strong></td><td>${a[1]}</td><td>${a[2]}</td><td>${barra(a[3], a[3] < 75)}</td><td class="num">${a[4]}</td><td><a href="#" data-toast="Abriria as presenças deste aluno nesta disciplina.">ver faltas</a></td></tr>`).join('')}
  </tbody></table></div>`;
T['prof/alerta'] = {notas: [['RF-30 · 072', 'Lista clicável dos alunos em alerta, só nas disciplinas do professor. Cada linha abre as faltas.', 'Hoje o link leva só à primeira disciplina com alerta.']], html: () => alertaTela('prof')};

/* ----- Prof. de avaliações ----- */
T['aval/inicio'] = {notas: [
  ['RF-26 · 058', 'O que falta corrigir, por disciplina e turma, com contador. Corrigidas ficam embaixo.', 'Hoje não há painel por disciplina.'],
  ['062', 'O número do menu bate com a lista e soma respostas online, entregas em PDF e justificativas.', 'Hoje entregas em PDF e respostas ficam em telas separadas.'],
  ['RF-19 · 072', 'Justificativas de falta pendentes ficam aqui, não no painel do prof. de disciplina.', 'Mudança de lugar (072).'],
], html: () => `${cab('Boa tarde, Carla', 'O que falta corrigir hoje')}
  <div class="numeros" style="margin-bottom:24px"><div>${P(2)}<span class="numero">12</span><span>respostas online</span></div><div><span class="numero">6</span><span>entregas em PDF</span></div><div><span class="numero">2</span><span>${P(3)}justificativas de falta</span></div><div><span class="numero">1</span><span>prova para gravar nota</span></div></div>
  <h2>${P(1)}Pendentes por disciplina</h2>
  <div class="rolar"><table><thead><tr><th>Disciplina e turma</th><th>Avaliação</th><th class="num">Para corrigir</th><th>Fecha</th><th></th></tr></thead><tbody>
    <tr><td><strong>Geometria · A</strong></td><td>Prova 1 (PDF inteiro)</td><td class="num">6</td><td>14/01</td><td><a class="btn peq" href="#aval/correcao">Corrigir</a></td></tr>
    <tr><td><strong>Álgebra · A</strong></td><td>Lista 2</td><td class="num">8</td><td>13/01</td><td><a class="btn peq" href="#aval/correcao">Corrigir</a></td></tr>
    <tr><td><strong>Álgebra · B</strong></td><td>Lista 2</td><td class="num">4</td><td>13/01</td><td><a class="btn peq" href="#aval/correcao">Corrigir</a></td></tr>
    <tr><td><strong>Geometria · A</strong></td><td>Justificativas de falta</td><td class="num">2</td><td>–</td><td><a class="btn sec peq" href="#" data-dlg="justificativa-ver">Ver</a></td></tr></tbody></table></div>
  <h2>Corrigidas nesta semana</h2><ul class="lista"><li><div class="q"><strong>Lista 1 · Programação · A</strong><small>36 de 36 corrigidas · notas gravadas</small></div><span class="data">${selo('notas lançadas', 'ok')}</span></li><li><div class="q"><strong>Lista 1 · Álgebra · A e B</strong><small>73 de 73 corrigidas</small></div><span class="data">${selo('gabarito liberado', 'ok')}</span></li></ul>`};

T['aval/provas'] = {notas: [['RF-12 · 066', 'Avaliações por trilha, disciplina e turma, com a situação de cada uma.', 'Já existe (066), com navegação por cartões.']], html: () => `${cab('Avaliações', 'Curso de Verão NES 2027', `<a class="btn" href="#aval/montar">Nova avaliação</a>`)}
  ${P(1)}<div class="filtros"><button aria-pressed="true">Todas as disciplinas</button><button aria-pressed="false">Álgebra</button><button aria-pressed="false">Geometria</button><button aria-pressed="false">Cálculo 1</button><button aria-pressed="false">Programação</button></div>
  <div class="rolar"><table><thead><tr><th>Avaliação</th><th>Disciplina</th><th>Tipo</th><th>Janela</th><th>Situação</th><th></th></tr></thead><tbody>
  <tr><td><strong>Prova 2</strong></td><td>Álgebra</td><td>Prova</td><td>25 a 27/01</td><td>${selo('em montagem', 'atencao')}</td><td><a href="#aval/montar">montar</a></td></tr>
  <tr><td><strong>Lista 2</strong></td><td>Álgebra</td><td>Lista</td><td>12 a 13/01</td><td>${selo('aberta', 'cor')}</td><td><a href="#aval/correcao">corrigir</a></td></tr>
  <tr><td><strong>Prova 1</strong></td><td>Geometria</td><td>Prova em PDF</td><td>11 a 14/01</td><td>${selo('aberta', 'cor')}</td><td><a href="#aval/correcao">corrigir</a></td></tr>
  <tr><td><strong>Lista 1</strong></td><td>Álgebra</td><td>Lista</td><td>05 a 08/01</td><td>${selo('notas gravadas', 'ok')}</td><td><a href="#aval/notas">notas</a></td></tr></tbody></table></div>`};

T['aval/banco'] = {notas: [
  ['RF-32 · 038', 'Busca por texto e filtros por disciplina, assunto e tipo, todos juntos.', 'Hoje a tela do banco só navega por disciplina e assunto.'],
  ['030', 'Toda questão tem disciplina e assunto.', 'Hoje o assunto é opcional, e o seed não cria assuntos.'],
  ['042', 'Cada questão mostra a versão e em quantas provas está.', 'Não existe versão hoje.'],
  ['046', 'Questão de outro professor: "Editar" vira "Pedir edição ao admin".', 'Não existe hoje.'],
], html: () => `${cab('Banco de questões', '214 questões · Matemática e Computação', `<button class="btn" data-toast="Abriria o cadastro de questão, com prévia das fórmulas.">Nova questão</button>`)}
  ${P(1)}<div class="linha-campos" style="margin-bottom:16px"><div><label for="bq">Buscar no enunciado</label><input id="bq" type="search" placeholder="Ex.: parábola, vértice"></div>
  <div><label for="bd">Disciplina</label><select id="bd"><option>Todas</option><option selected>Álgebra</option><option>Geometria</option></select></div>
  <div><label for="ba">${P(2)}Assunto</label><select id="ba"><option>Todos</option><option selected>Funções do 2º grau</option><option>Inequações</option></select></div>
  <div><label for="bt">Tipo</label><select id="bt"><option>Todos</option><option>Objetiva</option><option>Dissertativa</option></select></div></div>
  <p class="fraco">12 questões encontradas</p>
  <ul class="lista">${[['Q15', 'v2', 'Qual é o vértice da parábola f(x) = x² − 4x + 3?', 'Objetiva', 3, 'Carla Menezes'], ['Q16', 'v1', 'Quantas raízes reais tem g(x) = 2x² + 3x + 5?', 'Objetiva', 2, 'Carla Menezes'], ['Q22', 'v1', 'Mostre que, se a > 0, f(x) = ax² + bx + c tem mínimo em x = −b/2a.', 'Dissertativa', 1, 'Helena Duarte']]
    .map(q => `<li><div class="q"><strong>${q[0]} ${P(3)}${selo(q[1])} · ${q[3]}</strong><span>${q[2]}</span><small>Funções do 2º grau · usada em ${q[4]} prova${q[4] > 1 ? 's' : ''} · autora: ${q[5]}</small></div>
    <div class="acoes"><a class="btn sec peq" href="#aval/questao/${q[0]}">Versões</a>${q[5] === 'Carla Menezes' ? '<button class="btn sec peq" data-toast="Editar cria uma versão nova; as provas antigas não mudam.">Editar</button>' : `${P(4)}<button class="btn sec peq" data-dlg="pedido">Pedir edição</button>`}</div></li>`).join('')}</ul>`};

T['aval/questao'] = {notas: [
  ['RF-32 · 042', 'Editar gera uma versão nova, ligada à antiga. A prova que já passou continua com a versão que os alunos responderam.', 'Hoje editar muda a questão em todas as provas, e a recorreção pode apagar nota manual (B020).'],
  ['042', 'Numa prova que ainda não abriu, o professor escolhe qual versão usar.', 'Não existe hoje.'],
  ['050', 'Histórico de quem criou, editou e pediu, com data.', 'Não existe hoje (o registro de ações já existe, 029).'],
], html: q => `${cab(`${q || 'Q15'} · versões`, 'Funções do 2º grau · objetiva', `<button class="btn" data-toast="Criaria a v3. As provas que já passaram continuam com a versão antiga.">Editar (cria a v3)</button>`, `<a href="#aval/banco">Banco de questões</a> / ${q || 'Q15'}`)}
  ${P(1)}<div class="diff"><div class="antes"><strong>v1 · 05/01</strong> · Qual é o vértice de f(x) = x² − 4x + 5?</div><div class="depois"><strong>v2 · 10/01</strong> · Qual é o vértice da parábola f(x) = x² − 4x + 3?</div></div>
  <h2>Onde cada versão está</h2><div class="rolar"><table><thead><tr><th>Prova</th><th>Situação</th><th>Versão</th><th></th></tr></thead><tbody>
  <tr><td>Lista 1 · Álgebra</td><td>${selo('já passou')}</td><td>v1</td><td class="fraco">fica com a v1</td></tr>
  <tr><td>Lista 2 · Álgebra</td><td>${selo('aberta', 'cor')}</td><td>v2</td><td class="fraco">aberta: não muda</td></tr>
  <tr><td>Prova 2 · Álgebra</td><td>${selo('ainda não abriu', 'atencao')}</td><td>v2</td><td>${P(2)}<button class="btn sec peq" data-toast="Na próxima edição, o sistema pergunta: usar a versão nova ou manter esta?">Escolher versão</button></td></tr></tbody></table></div>
  <h2>${P(3)}Histórico</h2><ul class="lista"><li><span class="q">Carla Menezes editou (v1 → v2)</span><span class="data">10/01, 18:22</span></li><li><span class="q">Carla Menezes criou</span><span class="data">05/01, 09:10</span></li></ul>`};

T['aval/montar'] = {notas: [
  ['RF-12 · 054', 'Montar a prova clicando: escolher do banco, mudar a ordem e informar o valor.', 'Escolher e remover já existem; falta reordenar.'],
  ['034', 'Modo de resposta escolhido na criação: uma página, uma questão por vez ou PDF inteiro.', 'Hoje são 2 modos. O "uma página" está em aberto.'],
  ['054', 'A soma dos valores aparece sempre e avisa enquanto não dá 100.', 'O aviso já existe; muda o visual.'],
  ['B006', 'Depois que a prova começa, "Tirar" vira "Anular".', 'Hoje dá para tirar questão de prova já iniciada (B006).'],
], html: () => `${cab('Montar prova · Prova 2 · Álgebra', 'Abre em 25/01 · Turmas A e B', `<button class="btn" data-toast="Prova salva. (Protótipo)">Salvar</button>`, `<a href="#aval/provas">Avaliações</a> / Prova 2`)}
  <div class="duas"><div>
    <h2 style="margin-top:0">${P(1)}Questões</h2>
    <ul class="lista" data-ordenavel data-soma>${[['Q15', 'Vértice da parábola', 20], ['Q16', 'Número de raízes reais', 20], ['Q31', 'Inequação produto', 25], ['Q22', 'Mínimo da função (dissertativa)', 25]]
      .map((q, i) => `<li><span class="ordem"><button data-sobe aria-label="Subir">↑</button><button data-desce aria-label="Descer">↓</button></span><div class="q"><strong>${q[0]}</strong><small>${q[1]}</small></div>
      <div style="width:110px"><label class="fraco" style="font-weight:400;margin-bottom:2px" for="v${i}">Valor</label><input id="v${i}" type="number" value="${q[2]}" min="0" data-valor></div>
      <button class="btn perigo peq" data-remove>${P(4)}Tirar</button></li>`).join('')}</ul>
    <div class="acoes" style="margin-top:14px"><button class="btn sec" data-dlg="do-banco">Adicionar do banco</button><button class="btn sec" data-toast="Abriria o cadastro de questão; ela entra no banco e nesta prova.">Criar questão nova</button></div>
  </div><aside>
    <div class="bloco" style="margin-bottom:18px">${P(3)}<span class="fraco">Soma dos valores</span><div class="numero" id="soma">90</div><div id="soma-msg" class="fraco">Faltam 10 pontos para 100.</div></div>
    <h2 style="margin-top:0">${P(2)}Como o aluno responde</h2>
    <label class="opcao"><input type="radio" name="modo" checked><span><strong>Uma página</strong> ${DEC()}<br><small>Todas as questões numa tela.</small></span></label>
    <label class="opcao"><input type="radio" name="modo"><span><strong>Uma questão por vez</strong><br><small>Avança questão a questão.</small></span></label>
    <label class="opcao"><input type="radio" name="modo"><span><strong>PDF inteiro</strong><br><small>Você envia a prova em PDF; o aluno responde com um PDF.</small></span></label>
  </aside></div>`};

T['aval/correcao'] = {notas: [
  ['RF-16 · 074', 'Respostas online e entregas em PDF corrigidas no mesmo lugar, filtradas por disciplina.', 'Hoje são telas separadas.'],
  ['074 · 056', 'Comentário para o aluno em toda correção, e PDF corrigido anexado na entrega.', 'Não existe hoje.'],
  ['052', 'Quem não entregou também aparece, e dá para baixar tudo em .zip.', 'Hoje a tela lista só quem entregou.'],
  ['B004', 'Endereços com dados inválidos dão "não encontrado", nunca erro 500.', 'Hoje ?questao=abc dá erro 500 (B004).'],
], html: () => `${cab('Corrigir', 'Geometria · Turma A · Prova 1 (PDF inteiro)', `${P(3)}<button class="btn sec" data-toast="Baixaria um .zip com um PDF por aluno.">Baixar tudo (.zip)</button>`)}
  ${P(1)}<div class="filtros"><button aria-pressed="true">Geometria · A (6)</button><button aria-pressed="false">Álgebra · A (8)</button><button aria-pressed="false">Álgebra · B (4)</button></div>
  <div class="duas inv"><div>
    <ul class="lista">${[['Bruna Castro', 'entregue 13/01, 10:02', 'atual'], ['Lucas Andrade', 'entregue 12/01, 15:47', ''], ['Diego Rocha', 'entregue com atraso, 15/01', 'atraso'], ['Igor Matos', 'não entregou', 'falta'], ['Ana Ribeiro', 'corrigida · 88', 'ok']]
      .map(a => `<li style="${a[2] === 'atual' ? 'background:var(--cor-clara);padding-inline:8px' : ''}"><div class="q"><strong>${a[0]}</strong><small>${a[1]}</small></div>${a[2] === 'atraso' ? selo('atrasada', 'atencao') : a[2] === 'falta' ? selo('sem entrega', 'alerta') : a[2] === 'ok' ? selo('ok', 'ok') : ''}</li>`).join('')}</ul>
  </div><div>
    <div class="bloco"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>Bruna Castro</h3><span class="fraco">resposta_prova1.pdf · 3 páginas</span></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0">${[1, 2, 3].map(p => `<div class="miniatura">página ${p}</div>`).join('')}</div>
      <div class="linha-campos"><div><label for="nt">Nota (0 a 100)</label><input id="nt" type="number" value="82"></div><div>${P(2)}<label for="pc">PDF corrigido (opcional)</label><input id="pc" type="text" placeholder="Anexar PDF com as marcações"></div></div>
      <div class="campo"><label for="cm">Comentário para a aluna</label><textarea id="cm">Boa resolução da questão 3. Na 4, faltou justificar a semelhança pelo caso AA.</textarea></div>
      <div class="acoes"><button class="btn" data-toast="Nota salva. Próxima: Lucas Andrade.">Salvar e ir para o próximo</button><span class="fraco">${P(4)}Atalho: Ctrl + Enter</span></div></div>
  </div></div>`};

T['aval/notas'] = {notas: [
  ['RF-33 · 014', 'Gabarito só aparece para o aluno quando o professor libera.', 'Já existe (014).'],
  ['RF-18 · 024', 'Gravar as notas quando a prova fecha, com o passo a passo visível.', 'Já existe (024); muda o visual.'],
  ['RF-34 · 028', '"Recalcular?" mostra antes e depois de cada aluno, e guarda o histórico.', 'Já existe (028).'],
  ['B008', 'Uma entrega sem nota não trava a turma: aparece como pendência daquele aluno.', 'Hoje uma entrega sem nota trava o recálculo de todos (B008).'],
], html: () => `${cab('Gabarito e notas · Lista 1 · Álgebra', 'Turmas A e B · 73 alunos')}
  ${P(1)}${P(2)}<ol style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0;list-style:none;padding:0;margin:0 0 24px;border:1px solid var(--linha);border-radius:6px">
  ${[['Aberta', '05 a 08/01', 1], ['Fechada', '08/01, 23:59', 1], ['Corrigida', '73 de 73', 1], ['Gabarito liberado', '09/01', 1], ['Notas gravadas', '10/01', 1]].map(e => `<li style="padding:14px;border-right:1px solid var(--linha);border-top:4px solid var(--cor)"><strong>${e[0]}</strong><br><small>${e[1]}</small></li>`).join('')}</ol>
  <div class="aviso-caixa info">A questão Q15 mudou de valor depois da gravação. ${P(3)}<button class="btn peq" data-mostra="recalc">Recalcular?</button></div>
  <div id="recalc" hidden><h2>Prévia do recálculo</h2><div class="rolar"><table><thead><tr><th>Aluno</th><th class="num">Antes</th><th class="num">Depois</th><th class="num">Diferença</th></tr></thead><tbody>
  <tr><td>Ana Ribeiro</td><td class="num">88,0</td><td class="num">90,0</td><td class="num" style="color:var(--ok)">+2,0</td></tr><tr><td>Bruna Castro</td><td class="num">71,0</td><td class="num">71,0</td><td class="num">0</td></tr><tr><td>Lucas Andrade</td><td class="num">85,0</td><td class="num">87,0</td><td class="num" style="color:var(--ok)">+2,0</td></tr></tbody></table></div>
  <p class="fraco" style="margin-top:8px">${P(4)}1 entrega ainda sem nota (Diego Rocha): ele fica de fora do recálculo e aparece como pendente.</p>
  <div class="acoes"><button class="btn" data-toast="Notas recalculadas e registradas no histórico.">Confirmar recálculo</button><button class="btn sec" data-esconde="recalc">Cancelar</button></div></div>`};

/* ----- Admin e prof. de trilha ----- */
const inicioGestao = admin => `${cab(admin ? 'Bom dia, Sônia' : 'Bom dia, Paulo', 'Curso de Verão NES 2027 · semana 2 de 4')}
  ${P(1)}<div class="numeros" style="margin-bottom:24px"><div><span class="numero">73</span><span>alunos em 2 turmas</span></div><div><span class="numero">4</span><span>disciplinas</span></div><div><span class="numero">89%</span><span>frequência média</span></div><div><span class="numero" style="color:var(--alerta)">4</span><span>alunos em alerta</span></div></div>
  <div class="duas"><div><h2 style="margin-top:0">${P(2)}Precisa de você</h2><ul class="lista">
  ${admin ? `<li><div class="q"><strong>2 pedidos de edição de questão</strong><small>Carla Menezes · Q15 e Q31</small></div><a class="btn peq" href="#admin/pedidos">Decidir</a></li>
  <li><div class="q"><strong>1 linha da importação com erro</strong><small>E-mail repetido: joao.pires@exemplo.com</small></div><a class="btn sec peq" href="#admin/importar">Ver</a></li>
  <li><div class="q"><strong>5 alunos sem primeiro acesso</strong><small>Link enviado há mais de 3 dias</small></div><button class="btn sec peq" data-toast="Links reenviados para 5 alunos.">Reenviar links</button></li>` : `<li><div class="q"><strong>Álgebra · Turma B está sem monitor</strong><small>Helena Duarte pediu um monitor</small></div><a class="btn peq" href="#trilha/permissoes">Escolher</a></li>
  <li><div class="q"><strong>4 alunos em alerta de frequência</strong><small>3 em Álgebra, 1 em Geometria</small></div><a class="btn sec peq" href="#trilha/alerta">Ver</a></li>`}</ul>
  <h2>Grade da semana</h2>${semanaHTML(null, 'aluno')}</div>
  <aside><h2 style="margin-top:0">Atalhos</h2><ul class="lista">${(admin ? [['pessoas', 'Pessoas e papéis'], ['importar', 'Importar alunos'], ['migrar', 'Migrar de trilha'], ['log', 'Registro de ações']] : [['permissoes', 'Permissões e monitores'], ['trilha', 'Trilha e grade'], ['pesos', 'Pesos e notas']]).map(a => `<li><a href="#${admin ? 'admin' : 'trilha'}/${a[0]}">${a[1]}</a></li>`).join('')}</ul></aside></div>`;
T['admin/inicio'] = {notas: [
  ['RF-26 · 073', 'Números da trilha no topo e só o que precisa de decisão logo abaixo, sem botões repetidos.', 'Hoje o painel repete botões do menu.'],
  ['RF-25 · 053', 'Pendências vêm das notificações: pedidos, erros de importação, contas sem primeiro acesso.', 'O sininho hoje só existe para o admin.'],
], html: () => inicioGestao(true)};
T['trilha/inicio'] = {notas: [
  ['RF-26 · 073', 'Painel do prof. de trilha com o que é dele: monitores, permissões, frequência e grade.', 'Hoje o painel repete botões.'],
  ['037 · 057', 'Pedidos de monitor chegam aqui.', 'Não existe hoje.'],
], html: () => inicioGestao(false)};

T['admin/pessoas'] = {notas: [
  ['RF-04 · RF-23', 'Papel principal e papéis adicionais na mesma linha. Filtro por papel.', 'Já existe; muda a leitura.'],
  ['RF-06 · B001', '"Visualizar como" nunca oferece a conta técnica nem contas desativadas.', 'Hoje o admin pode assumir a conta técnica e entrar no /admin/ (B001, B028).'],
  ['033', 'Quem não fez o primeiro acesso aparece marcado, com "reenviar link".', 'O reenvio já existe.'],
  ['B010', 'Não dá para tirar o próprio papel de admin nem rebaixar o último admin.', 'Hoje dá (B010).'],
], html: () => `${cab('Pessoas e papéis', '112 pessoas', `<a class="btn" href="#admin/importar">Importar alunos</a><button class="btn sec" data-toast="Abriria o cadastro de pessoa.">Nova pessoa</button>`)}
  ${P(1)}<div class="filtros"><button aria-pressed="true">Todos</button><button aria-pressed="false">Alunos</button><button aria-pressed="false">Professores</button><button aria-pressed="false">Monitores</button><button aria-pressed="false">Coordenação</button></div>
  <div class="rolar"><table><thead><tr><th>Nome</th><th>Papéis</th><th>Situação</th><th></th></tr></thead><tbody>
  ${[['Lucas Andrade', 'Aluno · Turma A', 'ativo', 'ok'], ['Júlia Prado', 'Aluna · Turma B · monitora de Álgebra A', 'ativo', 'ok'], ['Helena Duarte', 'Prof. de disciplina · Álgebra', 'ativo', 'ok'], ['Carla Menezes', 'Prof. de avaliações', 'ativo', 'ok'], ['Paulo Viana', 'Prof. de trilha · Prof. de disciplina (Cálculo 1)', 'ativo', 'ok'], ['João Pires', 'Aluno · Turma A', 'sem primeiro acesso', 'atencao'], ['Sônia Ribeiro', 'Admin', 'ativo · você', 'cor']]
    .map(p => `<tr><td><strong>${p[0]}</strong></td><td>${p[1]}</td><td>${p[2] === 'sem primeiro acesso' ? P(3) : ''}${selo(p[2], p[3])}</td><td class="acoes">${p[2] === 'sem primeiro acesso' ? '<button class="btn sec peq" data-toast="Link de primeiro acesso reenviado.">Reenviar link</button>' : p[0] === 'Sônia Ribeiro' ? `<span class="fraco">${P(4)}não pode tirar o próprio papel</span>` : `${p[0] === 'Lucas Andrade' ? P(2) : ''}<button class="btn sec peq" data-toast="Começaria a ver o sistema como ${p[0]}. Tudo fica no registro de ações.">Visualizar como</button>`}</td></tr>`).join('')}</tbody></table></div>`};

T['admin/importar'] = {notas: [
  ['RF-05 · 032', 'Passo a passo: baixar o modelo, enviar, conferir a prévia, importar.', 'Já existe; muda o visual.'],
  ['040', 'A prévia mostra cada erro na linha dele antes de importar. Reimportar não duplica ninguém.', 'Já existe.'],
  ['040 · 029', 'A importação entra no registro de ações.', 'Ainda não grava no log.'],
  ['Cadastro', 'Quais dados além de nome, e-mail e trilha entram na planilha.', 'Decisão do time em aberto. Trava a 061 e o B018.'],
], html: () => `${cab('Importar alunos', 'Planilha CSV ou Excel')}
  ${P(1)}<ol style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));list-style:none;padding:0;margin:0 0 22px;border:1px solid var(--linha);border-radius:6px">${['Baixar o modelo', 'Enviar a planilha', 'Conferir a prévia', 'Importar'].map((e, i) => `<li style="padding:12px 14px;border-top:4px solid ${i < 3 ? 'var(--cor)' : 'var(--linha)'}"><small class="fraco">Passo ${i + 1}</small><br><strong>${e}</strong></li>`).join('')}</ol>
  <p>Colunas do modelo: <strong>nome</strong>, <strong>e-mail</strong>, <strong>trilha</strong>. ${P(4)}Outros dados do cadastro: ${DEC()}</p>
  <h2>${P(2)}Prévia · turma_verao_2027.xlsx</h2><div class="rolar"><table><thead><tr><th>Linha</th><th>Nome</th><th>E-mail</th><th>Trilha</th><th>Resultado</th></tr></thead><tbody>
  <tr><td>2</td><td>Ana Ribeiro</td><td>ana.ribeiro@exemplo.com</td><td>Curso de Verão NES 2027</td><td>${selo('nova conta', 'ok')}</td></tr>
  <tr><td>3</td><td>Lucas Andrade</td><td>lucas.andrade@exemplo.com</td><td>Curso de Verão NES 2027</td><td>${selo('já existe: nada muda')}</td></tr>
  <tr class="destaque"><td>4</td><td>João Pires</td><td>joao.pires@exemplo.com</td><td>Curso de Verão NES 2027</td><td>${selo('e-mail repetido na linha 9', 'alerta')}</td></tr>
  <tr class="destaque"><td>5</td><td>Marta Lins</td><td>marta.lins@exemplo.com</td><td>Verão 2026</td><td>${selo('trilha não existe', 'alerta')}</td></tr></tbody></table></div>
  <div class="acoes" style="margin-top:16px"><button class="btn" data-toast="10 contas criadas, 1 sem mudança, 2 linhas com erro. E-mails de primeiro acesso enviados. Registrado no log.">Importar as 11 linhas sem erro</button><button class="btn sec" data-toast="Baixaria a planilha só com as linhas com erro.">Baixar linhas com erro</button><span class="fraco">${P(3)}A importação fica no registro de ações.</span></div>`};

T['admin/migrar'] = {notas: [
  ['RF-05 · 044', 'Escolher quem vai para a nova trilha e migrar todos de uma vez.', 'Não existe hoje.'],
  ['044 · B009', 'A matrícula antiga fecha com data, a nova abre, e o histórico fica. Uma regra única de "matrícula vigente" em todo o sistema.', 'Hoje a matrícula com data de fim é tratada de dois jeitos (B009).'],
  ['044 · 061', 'Regras de quem passa de ano (nota e frequência mínimas).', 'Decisão da coordenação em aberto.'],
], html: () => `${cab('Migrar alunos de trilha', 'Do fim de uma trilha para o começo da próxima')}
  <div class="linha-campos" style="margin-bottom:18px"><div><label for="de">De</label><select id="de"><option>PETI Júnior · 1º ano · 2026</option></select></div><div><label for="pa">Para</label><select id="pa"><option>PETI Júnior · 2º ano · 2027</option></select></div></div>
  <p>${P(3)}Sugestão de quem passa: ${DEC('regras de progressão')}</p>
  ${P(1)}<div class="rolar"><table><thead><tr><th><input type="checkbox" checked aria-label="Todos"></th><th>Aluno</th><th class="num">Média</th><th class="num">Frequência</th><th>Sugestão</th></tr></thead><tbody>
  ${[['Ana Ribeiro', 88, 96, 1], ['Bruna Castro', 64, 72, 0], ['Caio Nunes', 75, 90, 1], ['Diego Rocha', 70, 81, 1]].map(a => `<tr><td><input type="checkbox" ${a[3] ? 'checked' : ''} aria-label="${a[0]}"></td><td>${a[0]}</td><td class="num">${a[1]}</td><td class="num">${a[2]}%</td><td>${a[3] ? selo('passa', 'ok') : selo('revisar', 'atencao')}</td></tr>`).join('')}</tbody></table></div>
  <div class="acoes" style="margin-top:16px">${P(2)}<button class="btn" data-dlg="migrar">Migrar 3 alunos</button></div>`};

const permissoesTela = papel => `${cab('Permissões e monitores', 'Curso de Verão NES 2027')}
  ${P(1)}<div class="rolar"><table><thead><tr><th>Disciplina e turma</th><th>Professor</th><th>${P(2)}Pode editar a grade</th><th>Pode organizar o conteúdo</th><th>Monitores</th></tr></thead><tbody>
  ${[['Álgebra · A', 'Helena Duarte', 1, 1, 'Júlia Prado (aluna, Turma B)'], ['Álgebra · B', 'Helena Duarte', 1, 1, ''], ['Geometria · A', 'Ricardo Lemos', 0, 1, 'Rafael Torres (de fora)'], ['Cálculo 1 · A', 'Marina Teixeira', 1, 1, '']]
    .map(o => `<tr><td><strong>${o[0]}</strong></td><td>${o[1]}</td><td><label style="font-weight:400;display:flex;gap:8px;margin:0"><input type="checkbox" ${o[2] ? 'checked' : ''}> ${o[2] ? 'sim' : 'não'}</label></td><td><label style="font-weight:400;display:flex;gap:8px;margin:0"><input type="checkbox" ${o[3] ? 'checked' : ''}> sim</label></td>
    <td>${o[4] ? `${o[4]} <button class="btn perigo peq" data-toast="Monitor retirado. Registrado no log.">Tirar</button>` : `${P(3)}<button class="btn sec peq" data-dlg="monitor">Escolher monitor</button>`}</td></tr>`).join('')}</tbody></table></div>
  <p class="fraco" style="margin-top:12px">As permissões de grade dependem da decisão sobre o RF-07: ${DEC()} Toda mudança aqui vai para o registro de ações.</p>`;
T['admin/permissoes'] = {notas: [
  ['RF-04 · 057', 'Uma tela só para permissões e monitores, por disciplina e turma, sem pedir ao admin.', 'Não existe hoje.'],
  ['045 · RF-07', 'Delegar a grade ao prof. de disciplina. O RF-07 já deixa ele remarcar sem permissão.', 'Decisão em aberto.'],
  ['037 · 061', 'Escolher monitor: aluno de outra trilha, professor ou alguém de fora (com conta nova).', 'Não existe hoje. A conta de fora depende da decisão do cadastro.'],
], html: () => permissoesTela('admin')};
T['trilha/permissoes'] = {notas: T['admin/permissoes'].notas, html: () => permissoesTela('trilha')};

T['admin/pedidos'] = {notas: [
  ['RF-32 · 046 · 065', 'Pedido de edição com o antes e o depois lado a lado. Aceitar ou recusar em dois cliques.', 'Não existe hoje.'],
  ['RF-25 · 053', 'Quem pediu é avisado da decisão pelo sininho.', 'Hoje só o admin tem sininho.'],
], html: () => `${cab('Pedidos de questão', '2 esperando decisão')}
  ${[['Q15', 'editar', 'Carla Menezes', 'Hoje, 09:40', 'Qual é o vértice de f(x) = x² − 4x + 5?', 'Qual é o vértice da parábola f(x) = x² − 4x + 3?', 'Usada em 3 provas; 1 já passou.'], ['Q31', 'apagar', 'Carla Menezes', 'Ontem', 'Resolva (x − 1)(x + 2) ≥ 0.', '(questão apagada do banco)', 'Não está em nenhuma prova.']].map(p => `
  <div class="bloco" style="margin-bottom:16px">${P(1)}<div class="aviso-meta"><strong style="color:var(--tinta)">${p[2]}</strong> pediu para <strong style="color:var(--tinta)">${p[1]}</strong> a ${p[0]} · ${p[3]}</div>
    <div class="diff" style="margin:10px 0"><div class="antes">Antes · ${p[4]}</div><div class="depois">Depois · ${p[5]}</div></div><p class="fraco">${p[6]}</p>
    <div class="acoes">${P(2)}<button class="btn" data-toast="Pedido aceito. Carla Menezes foi avisada.">Aceitar</button><button class="btn sec" data-toast="Pedido recusado. Carla Menezes foi avisada; nada mudou.">Recusar</button></div></div>`).join('')}`};

T['admin/log'] = {notas: [
  ['RF-22 · 029 · 065', 'Um registro só para tudo: "Visualizar como", permissões e monitores, alunos e questões.', 'O registro existe (029), mas hoje só o "Visualizar como" grava nele.'],
  ['050', 'Toda mudança em questão aparece aqui, com quem e quando.', 'Não existe hoje.'],
], html: () => `${cab('Registro de ações', 'Quem fez o quê, onde e quando')}
  ${P(1)}<div class="filtros"><button aria-pressed="true">Tudo</button><button aria-pressed="false">Visualizar como</button><button aria-pressed="false">Permissões e monitores</button><button aria-pressed="false">Alunos</button><button aria-pressed="false">${P(2)}Questões</button></div>
  <div class="rolar"><table><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Onde</th></tr></thead><tbody>
  ${[['12/01, 10:02', 'Sônia Ribeiro', 'aceitou o pedido de edição', 'Q15'], ['12/01, 09:40', 'Carla Menezes', 'pediu para editar', 'Q15'], ['12/01, 09:00', 'Sônia Ribeiro', 'importou 12 alunos (11 criados, 1 erro)', 'Curso de Verão'], ['12/01, 07:40', 'Helena Duarte', 'autorizou monitora: Júlia Prado', 'Álgebra · A'], ['11/01, 18:20', 'Sônia Ribeiro', 'começou a visualizar como Lucas Andrade', 'Visualizar como'], ['11/01, 18:24', 'Sônia Ribeiro', 'terminou de visualizar como Lucas Andrade', 'Visualizar como']]
    .map(l => `<tr><td class="fraco" style="white-space:nowrap">${l[0]}</td><td>${l[1]}</td><td>${l[2]}</td><td>${l[3]}</td></tr>`).join('')}</tbody></table></div>`};

const pesosTela = () => `${cab('Pesos e notas', 'Curso de Verão NES 2027', `${P(2)}<button class="btn sec" data-toast="Baixaria as notas da turma em .xlsx.">Notas da turma (.xlsx)</button><button class="btn sec" data-toast="Baixaria o ranking em .xlsx.">Ranking (.xlsx)</button>`)}
  ${P(1)}<div class="rolar"><table><thead><tr><th>Disciplina</th><th class="num">Peso na média geral</th><th>Avaliações (peso)</th><th></th></tr></thead><tbody>
  ${Object.values(DISC).map((d, i) => `<tr><td><strong>${d.nome}</strong></td><td class="num"><input type="number" value="${i < 2 ? 2 : 1}" style="width:80px;text-align:right" aria-label="Peso de ${d.nome}"></td><td>Simulado (0) · Lista 1 (1) · Lista 2 (1)${i === 0 ? ' · Prova 2 (3)' : ''}</td><td><button class="btn sec peq" data-toast="Baixaria as notas de ${d.nome} em .xlsx.">Exportar</button></td></tr>`).join('')}</tbody></table></div>
  <p class="fraco" style="margin-top:12px">Peso 0: a avaliação aparece para o aluno, mas não conta na média. ${P(3)}Escala da média geral: ${DEC('0–10 ou 0–100')}</p>`;
T['admin/pesos'] = {notas: [
  ['RF-18 · 076', 'Pesos das disciplinas e das avaliações numa tela só.', 'Já existe.'],
  ['076', 'Exportar notas e ranking em planilha, geral e por disciplina, que abre no Excel.', 'Não existe hoje.'],
  ['RF-18', 'Escala da média: 0 a 10 (RF-18) ou 0 a 100 (código).', 'Decisão em aberto.'],
], html: pesosTela};
T['trilha/pesos'] = {notas: T['admin/pesos'].notas, html: pesosTela};

const trilhaTela = () => `${cab('Trilha e grade', 'Curso de Verão NES 2027', `<button class="btn" data-toast="Trilha salva. (Protótipo)">Salvar</button>`)}
  <div class="duas"><div>
    <div class="linha-campos"><div><label for="ti">Início</label><input id="ti" type="date" value="2027-01-04"></div><div><label for="ts">Semanas</label><input id="ts" type="number" value="4"></div></div>
    <h2>${P(1)}Recesso</h2>
    <label class="opcao"><input type="radio" name="rec" checked><span><strong>Sem recesso</strong><br><small>As 4 semanas seguem direto.</small></span></label>
    <label class="opcao"><input type="radio" name="rec"><span><strong>Com recesso</strong><br><small>Escolha o início e o fim.</small></span></label>
    <h2>${P(2)}Horários fixos</h2><div class="rolar"><table><thead><tr><th>Disciplina</th><th>Dia</th><th>Horário</th><th></th></tr></thead><tbody>
    ${[['Álgebra', 'Seg e Qua', '14:00 às 15:40'], ['Geometria', 'Ter e Qua', '10:00 / 16:00'], ['Cálculo 1', 'Ter e Qui', '16:00 / 14:00'], ['Programação', 'Seg e Sex', '16:00 / 10:00']].map(h => `<tr><td>${h[0]}</td><td>${h[1]}</td><td>${h[2]}</td><td><button class="btn sec peq" data-dlg="mudar-dia">Mudar</button></td></tr>`).join('')}</tbody></table></div>
  </div><aside><h2 style="margin-top:0">Semanas geradas</h2><ul class="lista">${['04 a 08/01', '11 a 15/01', '18 a 22/01', '25 a 29/01'].map((s, i) => `<li><span class="q"><strong>Semana ${i + 1}</strong></span><span class="data">${s}${i === 1 ? ' · atual' : ''}</span></li>`).join('')}</ul></aside></div>`;
T['admin/trilha'] = {notas: [
  ['RF-02 · 008', 'Recesso opcional: trilha curta, como o Curso de Verão, segue sem recesso.', 'Hoje o recesso é obrigatório.'],
  ['RF-03 · B003', 'Mudar o dia de um horário fixo mostra quais aulas mudam, e nunca move aula para o passado.', 'Hoje pode jogar aula para um dia que já passou (B003, B016).'],
], html: trilhaTela};
T['trilha/trilha'] = {notas: T['admin/trilha'].notas, html: trilhaTela};

const muralGeral = () => `${cab('Aviso geral da trilha', 'Aparece para todos os alunos e professores do Curso de Verão.')}
  ${P(1)}${postarHTML('Novo aviso geral')}<h2>Avisos gerais</h2><ul class="lista mural"><li><div class="aviso-meta"><strong style="color:var(--tinta)">Sônia Ribeiro</strong> ${selo('coordenação')}<span>Seg 04/01</span></div><h3>Bem-vindos ao Curso de Verão</h3><p>As aulas começam hoje. Confiram a grade em "Minhas aulas".</p></li></ul>`;
T['admin/mural'] = {notas: [['RF-20 · 043', 'Avisos gerais da trilha, postados pelo admin e pelo prof. de trilha.', 'Já existe. O RF-20 pede data de expiração, que não existe; decisão em aberto.']], html: muralGeral};
T['trilha/mural'] = {notas: T['admin/mural'].notas, html: muralGeral};
T['trilha/alerta'] = {notas: T['prof/alerta'].notas, html: () => alertaTela('trilha')};

/* ---------- Diálogos ---------- */
const DLG = {
  'enviar-lista': `<h2 style="margin-top:0">Enviar a Lista 2?</h2><p>Você respondeu <strong>3 de 5</strong> questões. As questões 4 e 5 estão em branco.</p><p class="fraco">Depois de enviar, você ainda pode mudar até 13/01, 23:59.</p><div class="acoes"><button class="btn sec" data-fecha>Voltar</button><button class="btn" data-fecha data-toast="Lista enviada às 15:48. Comprovante no seu e-mail.">Enviar assim mesmo</button></div>`,
  'justificar': `<h2 style="margin-top:0">Justificar falta</h2><p class="fraco">Geometria · Qua 06/01</p><div class="campo"><label for="jm">Motivo</label><textarea id="jm" placeholder="Explique o motivo da falta"></textarea></div><div class="campo"><label for="ja">Anexo (atestado, declaração)</label><input id="ja" type="text" placeholder="Escolher arquivo"></div><div class="acoes"><button class="btn sec" data-fecha>Cancelar</button><button class="btn" data-fecha data-toast="Justificativa enviada. Você será avisado da decisão.">Enviar</button></div>`,
  'remarcar': `<h2 style="margin-top:0">Remarcar aula</h2><p class="fraco">Álgebra · Turma A · Qua 13/01, 14:00</p><div class="linha-campos"><div><label for="rd">Nova data</label><input id="rd" type="date" value="2027-01-14"></div><div><label for="rh">Horário</label><input id="rh" type="text" value="16:00"></div></div><div class="aviso-caixa alerta" style="margin-top:14px">4 alunos têm aula de Geometria nesse horário. <a href="#" data-toast="Mostraria os nomes.">ver quem</a></div><div class="aviso-caixa ok">Livre para todos: Qui 14/01, 10:00 · Sex 15/01, 16:00</div><div class="acoes"><button class="btn sec" data-fecha>Cancelar</button><button class="btn" data-fecha data-toast="Aula remarcada. Os alunos foram avisados no mural.">Remarcar</button></div>`,
  'pedido': `<h2 style="margin-top:0">Pedir edição ao admin</h2><p>A Q22 é de Helena Duarte. Sua edição vai como pedido; nada muda até o admin aceitar.</p><div class="campo"><label for="pm">O que você quer mudar e por quê</label><textarea id="pm"></textarea></div><div class="acoes"><button class="btn sec" data-fecha>Cancelar</button><button class="btn" data-fecha data-toast="Pedido enviado. O admin foi avisado.">Enviar pedido</button></div>`,
  'do-banco': `<h2 style="margin-top:0">Adicionar do banco</h2><input type="search" placeholder="Buscar no enunciado" style="margin-bottom:12px"><ul class="lista">${['Q17 · Soma e produto das raízes', 'Q18 · Gráfico e sinal', 'Q40 · Inequação quociente'].map(q => `<li><span class="q">${q}</span><button class="btn sec peq" data-fecha data-toast="Questão adicionada com valor 10. Ajuste o valor na lista.">Adicionar</button></li>`).join('')}</ul><div class="acoes"><button class="btn sec" data-fecha>Fechar</button></div>`,
  'migrar': `<h2 style="margin-top:0">Migrar 3 alunos?</h2><ul><li>A matrícula em <strong>1º ano · 2026</strong> fecha em 31/12/2026.</li><li>A matrícula em <strong>2º ano · 2027</strong> abre em 04/01/2027.</li><li>Notas e frequência de 2026 continuam no histórico.</li></ul><div class="acoes"><button class="btn sec" data-fecha>Cancelar</button><button class="btn" data-fecha data-toast="3 alunos migrados. Registrado no log.">Migrar</button></div>`,
  'monitor': `<h2 style="margin-top:0">Escolher monitor · Álgebra · B</h2><div class="campo"><label for="mb">Buscar pessoa</label><input id="mb" type="search" placeholder="Nome ou e-mail"></div><ul class="lista"><li><div class="q"><strong>Ana Ribeiro</strong><small>Aluna · PETI Júnior 2º ano</small></div><button class="btn sec peq" data-fecha data-toast="Ana Ribeiro agora é monitora de Álgebra · B. Registrado no log.">Escolher</button></li><li><div class="q"><strong>Caio Nunes</strong><small>Professor · Programação</small></div><button class="btn sec peq" data-fecha data-toast="Caio Nunes agora é monitor de Álgebra · B.">Escolher</button></li></ul><p class="fraco" style="margin-top:12px">Não achou? <a href="#" data-toast="Abriria o cadastro de conta de fora: nome e e-mail.">Criar conta de alguém de fora</a> <span class="decidir">a decidir: quais dados</span></p><div class="acoes"><button class="btn sec" data-fecha>Fechar</button></div>`,
  'mudar-dia': `<h2 style="margin-top:0">Mudar o dia · Álgebra</h2><div class="linha-campos"><div><label for="md">De</label><input id="md" type="text" value="Quarta" disabled></div><div><label for="mp">Para</label><select id="mp"><option>Terça</option></select></div></div><div class="aviso-caixa" style="margin-top:14px">Mudam <strong>5 aulas futuras</strong>, de 19/01 a 27/01. Aulas que já começaram e aulas remarcadas à mão não mudam.</div><div class="acoes"><button class="btn sec" data-fecha>Cancelar</button><button class="btn" data-fecha data-toast="Horário mudado. 5 aulas movidas; os alunos foram avisados.">Confirmar</button></div>`,
  'justificativa-ver': `<h2 style="margin-top:0">Justificativa · Bruna Castro</h2><p class="fraco">Geometria · Seg 04/01</p><p>"Consulta médica no horário da aula. Segue o atestado."</p><div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">atestado.pdf</span><a href="#" data-toast="Abriria o anexo.">abrir</a></div><div class="acoes"><button class="btn perigo" data-fecha data-toast="Justificativa recusada. A aluna foi avisada.">Recusar</button><button class="btn" data-fecha data-toast="Falta justificada. A frequência foi recalculada.">Aceitar</button></div>`,
};

/* ---------- Montagem ---------- */
const app = $('#app');
const M = document.documentElement.dataset.modelo || '1';
let papelAtual = 'aluno';

function notasHTML(notas) {
  return `<section class="notas-painel" aria-label="Notas para os devs"><header><strong>Notas para os devs</strong><span class="fraco">Cada número aparece na tela, perto do ponto que ele explica.</span></header>
  <ol>${notas.map((n, i) => `<li><span class="pino" style="display:inline-block">${i + 1}</span><div><span class="ref">${n[0]}</span>${n[1]}<br><span class="hoje">No site atual: ${n[2]}</span></div></li>`).join('')}</ol></section>`;
}

const ehAtivo = (dest, alvo, tela) => alvo === dest || (!dest.includes('/') && tela === dest);
function linksMenu(papel, tela, param, itens) {
  const alvo = param ? `${tela}/${param}` : tela;
  return itens.map(i => {
    if (typeof i === 'string') return `<div class="grupo">${i.slice(1)}</div>`;
    const at = ehAtivo(i[0], alvo, tela);
    return `<a href="#${papel}/${i[0]}" class="${at ? 'ativo' : ''}"${at ? ' aria-current="page"' : ''}>${i[1]}${i[2] ? `<i>${i[2]}</i>` : ''}</a>`;
  }).join('');
}

function casca(papel, tela, param, t) {
  const m = MENU[papel];
  const quem = `<div class="quem"><strong>${m.quem[0]}</strong><span>${m.quem[1]}</span></div>`;
  const corpo = `${notasHTML(t.notas)}${t.html(param)}<div class="ficticio" style="padding:24px 0 0;border:0">Protótipo visual do PETI · dados fictícios · nada é salvo.</div>`;
  if (M !== '2') {
    return `<div class="casca"><nav class="menu" aria-label="Menu">${quem}${linksMenu(papel, tela, param, m.itens)}</nav><main class="conteudo" id="conteudo">${corpo}</main></div>`;
  }
  /* Modelo 2 · caderno: abas no topo da folha; grupos viram um respiro entre as abas. */
  const abas = m.itens.map(i => {
    if (typeof i === 'string') return `<span class="aba-grupo" aria-hidden="true">${i.slice(1)}</span>`;
    const alvo = param ? `${tela}/${param}` : tela;
    const at = ehAtivo(i[0], alvo, tela);
    return `<a href="#${papel}/${i[0]}" class="aba${at ? ' ativo' : ''}"${at ? ' aria-current="page"' : ''}>${i[1]}${i[2] ? `<i>${i[2]}</i>` : ''}</a>`;
  }).join('');
  return `<div class="casca m2"><div class="mesa">
    <div class="caderno-cab">${quem}<span class="caderno-data">Semana 2 · 11 a 17 de janeiro</span></div>
    <nav class="abas-caderno" aria-label="Menu">${abas}</nav>
    <main class="conteudo folha-pag" id="conteudo">${corpo}</main></div></div>`;
}

function render() {
  const partes = (location.hash.slice(1) || 'entrar').split('/');
  let [papel, tela, param] = partes;
  if (papel === 'entrar' || papel === 'primeiro-acesso') {
    const t = T[papel];
    app.innerHTML = notasHTML(t.notas).replace('class="notas-painel"', 'class="notas-painel" style="margin:16px 20px"') + t.html() + `<div class="ficticio">Protótipo visual do PETI. Dados fictícios. Nada é salvo.</div>`;
    return depois('');
  }
  if (!MENU[papel]) { location.hash = '#aluno/inicio'; return; }
  tela = tela || 'inicio';
  const chave = `${papel}/${tela}`;
  const t = T[chave] || T[`${papel}/inicio`];
  papelAtual = papel;
  $('#papel').value = papel;
  app.innerHTML = casca(papel, tela, param, t);
  sino(papel);
  depois(T[chave] ? chave : `${papel}/inicio`);
  window.scrollTo(0, 0);
}

function sino(papel) {
  const lista = AVISOS[papel] || [];
  $('#sino-n').textContent = lista.filter(a => a[3]).length || '';
  $('#sino-n').style.display = lista.filter(a => a[3]).length ? '' : 'none';
  $('#painel-sino').innerHTML = `<h3>Avisos</h3><ul>${lista.map(a => `<li class="${a[3] ? 'nova' : ''}">${a[1]}<small>${a[2]} · ${a[0]}</small></li>`).join('') || '<li>Nada novo.</li>'}</ul><p class="fraco" style="padding:10px 16px;margin:0">Sininho para todos os papéis (053).</p>`;
}

function torrada(msg) {
  const t = $('#torrada'); t.textContent = msg; t.classList.add('ver');
  clearTimeout(torrada.h); torrada.h = setTimeout(() => t.classList.remove('ver'), 3200);
}

function somar() {
  const lista = $('[data-soma]'); if (!lista) return;
  const s = $$('[data-valor]', lista).reduce((a, i) => a + (Number(i.value) || 0), 0);
  $('#soma').textContent = s;
  $('#soma').style.color = s === 100 ? 'var(--ok)' : 'var(--atencao)';
  $('#soma-msg').textContent = s === 100 ? 'Soma certa: 100 pontos.' : s < 100 ? `Faltam ${100 - s} pontos para 100.` : `Passou ${s - 100} pontos de 100.`;
}

/* Modelo 3: seleção de várias linhas e barra de ações em massa. */
const ACOES_MASSA = {
  'admin/pessoas': ['Reenviar link de primeiro acesso', 'Exportar (.csv)', 'Desativar contas'],
  'admin/importar': ['Importar só as selecionadas'],
  'admin/log': ['Exportar (.csv)'],
  'aval/inicio': ['Corrigir em sequência'],
  'aval/provas': ['Liberar gabarito', 'Gravar notas'],
  'prof/alerta': ['Avisar os alunos por e-mail'],
  'trilha/alerta': ['Avisar os alunos por e-mail'],
  'admin/permissoes': ['Dar permissão de grade', 'Tirar permissão de grade'],
  'trilha/permissoes': ['Dar permissão de grade', 'Tirar permissão de grade'],
};
function selecaoEmMassa(chave) {
  $$('.rolar table').forEach(tb => {
    const th1 = $('thead th', tb);
    if (!th1 || th1.querySelector('input')) return;
    th1.insertAdjacentHTML('beforebegin', '<th class="sel"><input type="checkbox" data-todos aria-label="Selecionar todas"></th>');
    $$('tbody tr', tb).forEach(tr => tr.insertAdjacentHTML('afterbegin', '<td class="sel"><input type="checkbox" data-linha aria-label="Selecionar linha"></td>'));
  });
  const acoes = ACOES_MASSA[chave] || ['Exportar seleção (.csv)'];
  app.insertAdjacentHTML('beforeend', `<div class="massa" id="massa" hidden><strong id="massa-n">0</strong> selecionadas ${acoes.map(a => `<button class="btn sec peq" data-toast="${a}: feito para as linhas selecionadas. (Protótipo)">${a}</button>`).join('')}<button class="btn sec peq" data-limpa>Limpar</button></div>`);
}
function contarSelecao() {
  const n = $$('[data-linha]:checked').length, barra = $('#massa');
  if (!barra) return;
  barra.hidden = !n; $('#massa-n').textContent = n;
  $$('[data-linha]').forEach(c => c.closest('tr').classList.toggle('marcada', c.checked));
}

function depois(chave) {
  $$('[data-valor]').forEach(i => i.addEventListener('input', somar));
  somar();
  if (M === '3' && chave) selecaoEmMassa(chave);
}

/* Cliques (delegados) */
document.addEventListener('change', e => {
  if (e.target.matches('[data-todos]')) { $$('[data-linha]', e.target.closest('table')).forEach(c => { c.checked = e.target.checked; }); contarSelecao(); }
  if (e.target.matches('[data-linha]')) contarSelecao();
});
document.addEventListener('click', e => {
  const el = e.target.closest('button, a, [data-envia]');
  if (!el) return;
  if (el.dataset.ir) { e.preventDefault(); location.hash = el.dataset.ir; return; }
  if ('limpa' in el.dataset) { $$('[data-linha],[data-todos]').forEach(c => { c.checked = false; }); contarSelecao(); return; }
  if (el.dataset.aba) {
    const abas = el.closest('.abas');
    $$('button', abas).forEach(b => b.setAttribute('aria-selected', b === el));
    let s = abas.nextElementSibling;
    while (s && s.dataset.painel) { s.hidden = s.dataset.painel !== el.dataset.aba; s = s.nextElementSibling; }
    return;
  }
  if (el.closest('.filtros')) {
    $$('button', el.closest('.filtros')).forEach(b => b.setAttribute('aria-pressed', b === el));
    const f = el.dataset.f, lista = $('[data-lista="av"]');
    if (f && lista) $$('tr', lista).forEach(tr => { tr.hidden = f !== 'todas' && tr.dataset.s !== f; });
    return;
  }
  if ('sobe' in el.dataset || 'desce' in el.dataset) {
    const li = el.closest('li');
    if ('sobe' in el.dataset && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
    if ('desce' in el.dataset && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
    el.focus(); return;
  }
  if ('remove' in el.dataset) { el.closest('li, .arquivo').remove(); somar(); torrada('Retirado. (Protótipo: nada foi salvo.)'); return; }
  if ('envia' in el.dataset) {
    const box = $('#arqs');
    box.insertAdjacentHTML('beforeend', `<div class="arquivo"><span class="tipo">PDF</span><span style="flex:1">Lista de exercícios extras.pdf<br><small>enviado agora · 640 KB</small></span><button class="btn perigo peq" data-remove>Tirar</button></div>`);
    torrada('Arquivo enviado. Pode escolher o próximo.'); return;
  }
  if ('addlink' in el.dataset) {
    const v = $('#lnk').value.trim() || 'https://exemplo.com/material';
    $('#arqs').insertAdjacentHTML('beforeend', `<div class="arquivo"><span class="tipo">LINK</span><span style="flex:1">${v.replace(/[<>&"]/g, '')}<br><small>adicionado agora</small></span><button class="btn perigo peq" data-remove>Tirar</button></div>`);
    $('#lnk').value = ''; return;
  }
  if (el.dataset.mostra) { const a = document.getElementById(el.dataset.mostra); a.hidden = false; a.scrollIntoView({block: 'nearest'}); return; }
  if (el.dataset.esconde) { document.getElementById(el.dataset.esconde).hidden = true; return; }
  if (el.dataset.dlg) { e.preventDefault(); $('#dlg-corpo').innerHTML = DLG[el.dataset.dlg] || ''; $('#dlg').showModal(); return; }
  if ('fecha' in el.dataset) { $('#dlg').close(); }
  if (el.dataset.toast) { e.preventDefault(); torrada(el.dataset.toast); }
});

/* Tema claro e escuro: começa pelo sistema e lembra a escolha. */
function aplicarTema(t) {
  document.documentElement.dataset.tema = t;
  $('#tema').textContent = t === 'escuro' ? 'Tema claro' : 'Tema escuro';
}
{
  let t = document.documentElement.dataset.tema;
  if (!t) { try { t = localStorage.getItem('peti-tema'); } catch (_) { /* sem armazenamento */ } }
  if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  aplicarTema(t);
}
$('#tema').addEventListener('click', () => {
  const t = document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro';
  aplicarTema(t);
  try { localStorage.setItem('peti-tema', t); } catch (_) { /* sem armazenamento: só não lembra */ }
});

$('#papel').addEventListener('change', e => { location.hash = `#${e.target.value}/inicio`; });
$('#notas').addEventListener('click', e => {
  const on = document.body.classList.toggle('notas');
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.textContent = on ? 'Esconder notas' : 'Mostrar notas';
  try { localStorage.setItem('peti-notas', on ? '1' : ''); } catch (_) { /* sem armazenamento: só não lembra */ }
});
$('#sino').addEventListener('click', e => {
  const p = $('#painel-sino'); const aberto = p.classList.toggle('aberto');
  e.currentTarget.setAttribute('aria-expanded', aberto);
});

/* Modelo 3: busca global e atalhos de teclado. */
if (M === '3') {
  const ROTULO = {aluno: 'Aluno', prof: 'Prof. de disciplina', monitor: 'Monitor', aval: 'Prof. de avaliações', trilha: 'Prof. de trilha', admin: 'Admin'};
  const indice = [];
  Object.entries(MENU).forEach(([p, m]) => m.itens.forEach(i => { if (typeof i !== 'string') indice.push([`${i[1]}`, ROTULO[p], `#${p}/${i[0]}`]); }));
  ['Lucas Andrade', 'Júlia Prado', 'Helena Duarte', 'Carla Menezes', 'Paulo Viana', 'João Pires', 'Bruna Castro', 'Diego Rocha'].forEach(n => indice.push([n, 'Pessoa', '#admin/pessoas']));
  ['Q15', 'Q16', 'Q22'].forEach(q => indice.push([`${q} · questão`, 'Banco', `#aval/questao/${q}`]));
  $('.topo .espaco').insertAdjacentHTML('beforebegin', `<div class="busca"><label for="busca" class="oculto">Buscar</label><input id="busca" type="search" placeholder="Buscar tela, pessoa ou questão  ( / )" autocomplete="off"><ul id="busca-res" hidden></ul></div>`);
  $('#notas').insertAdjacentHTML('beforebegin', `<button class="btn-topo" id="atalhos" type="button" title="Atalhos de teclado">?</button>`);
  const res = $('#busca-res');
  const mostrar = q => {
    const t = q.trim().toLowerCase();
    const achados = t ? indice.filter(i => (i[0] + ' ' + i[1]).toLowerCase().includes(t)).slice(0, 8) : [];
    res.innerHTML = achados.map((a, n) => `<li><a href="${a[2]}" class="${n === 0 ? 'primeiro' : ''}">${a[0]} <small>${a[1]}</small></a></li>`).join('') || (t ? '<li class="fraco" style="padding:8px 12px">Nada encontrado.</li>' : '');
    res.hidden = !t;
  };
  $('#busca').addEventListener('input', e => mostrar(e.target.value));
  $('#busca').addEventListener('keydown', e => {
    if (e.key === 'Enter') { const a = $('a', res); if (a) { location.hash = a.getAttribute('href'); e.target.value = ''; res.hidden = true; e.target.blur(); } }
    if (e.key === 'Escape') { e.target.value = ''; res.hidden = true; e.target.blur(); }
  });
  res.addEventListener('click', () => { $('#busca').value = ''; res.hidden = true; });
  const ajuda = `<h2 style="margin-top:0">Atalhos de teclado</h2><table><tbody>
    <tr><td><kbd>/</kbd></td><td>Buscar tela, pessoa ou questão</td></tr><tr><td><kbd>Alt</kbd> + <kbd>1</kbd> a <kbd>9</kbd></td><td>Ir para o item do menu</td></tr>
    <tr><td><kbd>Ctrl</kbd> + <kbd>Enter</kbd></td><td>Salvar e ir para o próximo (correção)</td></tr><tr><td><kbd>N</kbd></td><td>Mostrar ou esconder as notas para os devs</td></tr>
    <tr><td><kbd>T</kbd></td><td>Trocar o tema</td></tr><tr><td><kbd>?</kbd></td><td>Esta ajuda</td></tr><tr><td><kbd>Esc</kbd></td><td>Fechar</td></tr></tbody></table>
    <div class="acoes"><button class="btn" data-fecha>Fechar</button></div>`;
  const abrirAjuda = () => { $('#dlg-corpo').innerHTML = ajuda; $('#dlg').showModal(); };
  $('#atalhos').addEventListener('click', abrirAjuda);
  document.addEventListener('keydown', e => {
    const digitando = e.target instanceof Element && e.target.closest('input, textarea, select');
    if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); torrada('Salvo. Indo para o próximo.'); return; }
    if (digitando || e.ctrlKey || e.metaKey) return;
    if (e.altKey && /^[1-9]$/.test(e.key)) { const l = $$('.menu a')[Number(e.key) - 1]; if (l) { e.preventDefault(); location.hash = l.getAttribute('href'); } return; }
    if (e.key === '/') { e.preventDefault(); $('#busca').focus(); }
    else if (e.key === '?') { e.preventDefault(); abrirAjuda(); }
    else if (e.key === 'n' || e.key === 'N') $('#notas').click();
    else if (e.key === 't' || e.key === 'T') $('#tema').click();
  });
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#painel-sino').classList.remove('aberto'); });
try { if (localStorage.getItem('peti-notas')) $('#notas').click(); } catch (_) { /* idem */ }

window.addEventListener('hashchange', () => { $('#painel-sino').classList.remove('aberto'); render(); });
render();
}
