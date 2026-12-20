/* Olimpo · protótipo 7 (copiado do modelo 6) · dados fictícios de um curso em andamento.
   Tudo é gerado a partir de uma "semente" fixa: abrir de novo dá sempre o mesmo curso.
   Nenhuma pessoa, CPF, telefone, endereço ou escola daqui existe. */

const HOJE = '2027-05-11';              // terça-feira, semana 13 de 36
const AGORA = '13:52';
const INICIO_ANO = '2027-02-15';        // segunda-feira da semana 1
const SEMANA_ATUAL = 13;

/* ---------- Datas ---------- */
const dataDe = iso => new Date(iso + 'T12:00:00');
const isoDe = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const somaDias = (iso, n) => { const d = dataDe(iso); d.setDate(d.getDate() + n); return isoDe(d); };
const difDias = (a, b) => Math.round((dataDe(b) - dataDe(a)) / 864e5);

/* ---------- Sorteio sempre igual (hash do texto vira um número de 0 a 1) ---------- */
const sorte = txt => {
  let h = 2166136261;
  for (const c of String(txt)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};
const escolhe = (lista, txt) => lista[Math.floor(sorte(txt) * lista.length)];

/* ---------- Trilhas ---------- */
const TRILHAS = {
  p3r: {id: 'p3r', nome: 'PETI 3 Regular', ano: 2027, coord: 'paulo', ativa: true, modalidade: 'Síncrona'},
  p3a: {id: 'p3a', nome: 'PETI 3 Avançado', ano: 2027, coord: 'marta', ativa: true, modalidade: 'Síncrona'},
  p2r: {id: 'p2r', nome: 'PETI 2 Regular', ano: 2027, coord: 'marta', ativa: true, modalidade: 'Síncrona'},
  p2a: {id: 'p2a', nome: 'PETI 2 Avançado', ano: 2027, coord: null, ativa: true, modalidade: 'Síncrona'},
  pre: {id: 'pre', nome: 'Pré-PETI', ano: 2027, coord: 'ines', ativa: true, modalidade: 'Síncrona'},
  ver: {id: 'ver', nome: 'Curso de Verão NES', ano: 2027, coord: 'paulo', ativa: false, modalidade: 'Síncrona', fimTxt: '29/01/2027'},
  jun: {id: 'jun', nome: 'PETI Júnior', ano: 2026, coord: 'ines', ativa: false, modalidade: 'Síncrona', fimTxt: '27/11/2026'},
};

/* ---------- Ofertas: uma disciplina dentro de uma trilha ----------
   slots: [dia da semana (1 = segunda), início, fim] */
const TEMAS = {
  Álgebra: ['Conjuntos e intervalos', 'Equações do 1º grau', 'Equações do 2º grau', 'Soma e produto das raízes', 'Sistemas lineares', 'Produtos notáveis', 'Fatoração', 'Simulado e revisão', 'Funções: domínio e imagem', 'Função afim', 'Função quadrática', 'Vértice e gráfico da parábola', 'Inequações do 2º grau', 'Módulo', 'Desigualdade das médias', 'Polinômios'],
  Geometria: ['Ângulos e paralelas', 'Congruência de triângulos', 'Pontos notáveis', 'Quadriláteros', 'Teorema de Tales', 'Semelhança', 'Relações métricas', 'Áreas', 'Circunferência', 'Ângulos inscritos', 'Potência de ponto', 'Polígonos regulares', 'Base média e Varignon', 'Quadriláteros inscritíveis', 'Lei dos senos', 'Lei dos cossenos'],
  Combinatória: ['Princípio multiplicativo', 'Permutações', 'Anagramas', 'Combinações', 'Contagem com restrições', 'Princípio aditivo', 'Caminhos em malhas', 'Triângulo de Pascal', 'Casa dos pombos', 'Feriado', 'Casa dos pombos II', 'Invariantes', 'Jogos e estratégias', 'Probabilidade', 'Recorrências', 'Grafos'],
  'Teoria dos Números': ['Divisibilidade', 'Divisão euclidiana', 'Números primos', 'Fatoração em primos', 'Número de divisores', 'MDC e MMC', 'Algoritmo de Euclides', 'Bézout', 'Congruências', 'Critérios de divisibilidade', 'Potências e restos', 'Pequeno Fermat', 'Equações diofantinas', 'Teorema chinês do resto', 'Ordem', 'Revisão'],
  Aritmética: ['Operações e propriedades', 'Frações', 'Razão e proporção', 'Porcentagem', 'Múltiplos e divisores', 'Padrões numéricos'],
};
const OFERTAS = {
  alg: {id: 'alg', nome: 'Álgebra', trilha: 'p3r', prof: 'helena', monitor: 'julia', cor: 'alg', slots: [[2, '14:00', '15:30'], [4, '14:00', '15:30']]},
  geo: {id: 'geo', nome: 'Geometria', trilha: 'p3r', prof: 'paulo', monitor: 'caio', cor: 'geo', slots: [[1, '14:00', '15:30'], [4, '16:00', '17:30']]},
  com: {id: 'com', nome: 'Combinatória', trilha: 'p3r', prof: 'helena', monitor: 'caio', cor: 'com', slots: [[3, '14:00', '15:30']]},
  tn: {id: 'tn', nome: 'Teoria dos Números', trilha: 'p3r', prof: 'renato', monitor: 'caio', cor: 'tn', slots: [[2, '16:00', '17:30'], [5, '14:00', '15:30']]},
  alga: {id: 'alga', nome: 'Álgebra', trilha: 'p3a', prof: 'renato', monitor: 'caio', cor: 'alg', slots: [[1, '16:00', '17:30']]},
  tna: {id: 'tna', nome: 'Teoria dos Números', trilha: 'p3a', prof: 'dalva', monitor: null, cor: 'tn', slots: [[3, '16:00', '17:30']]},
  alg2: {id: 'alg2', nome: 'Álgebra', trilha: 'p2r', prof: 'dalva', monitor: 'caio', cor: 'alg', slots: [[1, '10:00', '11:30']]},
  geo2: {id: 'geo2', nome: 'Geometria', trilha: 'p2r', prof: 'ines', monitor: null, cor: 'geo', slots: [[3, '10:00', '11:30']]},
  com2: {id: 'com2', nome: 'Combinatória', trilha: 'p2a', prof: 'dalva', monitor: 'caio', cor: 'com', slots: [[5, '10:00', '11:30']]},
  ari: {id: 'ari', nome: 'Aritmética', trilha: 'pre', prof: 'ines', monitor: 'caio', cor: 'tn', slots: [[2, '09:00', '10:30']]},
  valg: {id: 'valg', nome: 'Álgebra', trilha: 'ver', prof: 'helena', monitor: 'caio', cor: 'alg', slots: [[1, '16:00', '18:00'], [3, '16:00', '18:00']], encerrada: true, inicio: '2027-01-04', semanas: 4, final: '29/01/2027'},
  vcom: {id: 'vcom', nome: 'Combinatória', trilha: 'ver', prof: 'renato', monitor: 'caio', cor: 'com', slots: [[2, '16:00', '18:00']], encerrada: true, inicio: '2027-01-04', semanas: 4, final: '29/01/2027'},
  jari: {id: 'jari', nome: 'Aritmética', trilha: 'jun', prof: 'ines', monitor: 'caio', cor: 'tn', slots: [[2, '14:00', '15:30']], encerrada: true, inicio: '2026-08-03', semanas: 14, final: '27/11/2026'},
  jgeo: {id: 'jgeo', nome: 'Geometria', trilha: 'jun', prof: 'paulo', monitor: 'caio', cor: 'geo', slots: [[4, '14:00', '15:30']], encerrada: true, inicio: '2026-08-03', semanas: 14, final: '27/11/2026'},
};
/* Simulado que junta várias disciplinas. Não é uma disciplina: só aparece no boletim e nas avaliações. */
const GERAL = {id: 'ger', nome: 'Simulados gerais', trilha: 'p3r', prof: 'paulo', monitor: 'caio', cor: 'ger', slots: [], geral: true};
const oferta = id => id === 'ger' ? GERAL : OFERTAS[id];

/* ---------- Banco de questões (todas com resposta conferida) ---------- */
const QUESTOES = {
  A1: {area: 'Álgebra', assunto: 'Função quadrática', tipo: 'objetiva', txt: 'Qual é o vértice da parábola f(x) = x² − 4x + 3?', alts: ['(2, −1)', '(−2, 15)', '(2, 1)', '(4, 3)'], certa: 0, exp: 'O x do vértice é 4 ÷ 2 = 2, e f(2) = 4 − 8 + 3 = −1.'},
  A2: {area: 'Álgebra', assunto: 'Equações do 2º grau', tipo: 'objetiva', txt: 'Qual é a soma das raízes de 2x² − 10x + 7 = 0?', alts: ['−5', '7/2', '5', '10'], certa: 2, exp: 'A soma das raízes é −b/a = 10/2 = 5.'},
  A3: {area: 'Álgebra', assunto: 'Inequações', tipo: 'dissertativa', txt: 'Resolva a inequação x² − 5x + 6 < 0 e explique o seu raciocínio.', exp: 'Fatorando, (x − 2)(x − 3) < 0. O produto é negativo só entre as raízes: 2 < x < 3.', certaTxt: 'Fatorei: (x − 2)(x − 3) < 0. Como a parábola abre para cima, ela fica negativa entre as raízes. Então 2 < x < 3.', meiaTxt: 'As raízes são 2 e 3, então x < 2 ou x > 3.'},
  A4: {area: 'Álgebra', assunto: 'Produtos notáveis', tipo: 'objetiva', txt: 'Se x + 1/x = 3, quanto vale x² + 1/x²?', alts: ['6', '7', '9', '11'], certa: 1, exp: 'Elevando ao quadrado: x² + 2 + 1/x² = 9, logo x² + 1/x² = 7.'},
  A5: {area: 'Álgebra', assunto: 'Desigualdades', tipo: 'dissertativa', txt: 'Prove que a² + b² ≥ 2ab para quaisquer números reais a e b.', exp: 'O quadrado (a − b)² nunca é negativo. Abrindo: a² − 2ab + b² ≥ 0, ou seja, a² + b² ≥ 2ab.', certaTxt: 'Todo quadrado é maior ou igual a zero, então (a − b)² ≥ 0. Abrindo, a² − 2ab + b² ≥ 0 e passo o 2ab para o outro lado.', meiaTxt: 'Testei com a = 1 e b = 2: 1 + 4 = 5, que é maior que 4. Então vale sempre.'},
  A6: {area: 'Álgebra', assunto: 'Módulo', tipo: 'objetiva', txt: 'Quantos números inteiros satisfazem |x − 2| ≤ 3?', alts: ['3', '5', '6', '7'], certa: 3, exp: 'A condição é −1 ≤ x ≤ 5. São os inteiros −1, 0, 1, 2, 3, 4 e 5: sete números.'},
  A7: {area: 'Álgebra', assunto: 'Fatoração', tipo: 'dissertativa', txt: 'Fatore x³ − 8 e diga quantas raízes reais a expressão tem.', exp: 'x³ − 8 = (x − 2)(x² + 2x + 4). O segundo fator tem Δ = 4 − 16 < 0, então a única raiz real é x = 2.', certaTxt: 'x³ − 8 = (x − 2)(x² + 2x + 4). O trinômio tem delta −12, então só x = 2 é raiz real.', meiaTxt: 'x³ − 8 = (x − 2)³, então a raiz é 2 três vezes.'},
  G1: {area: 'Geometria', assunto: 'Relações métricas', tipo: 'objetiva', txt: 'Um triângulo retângulo tem catetos 6 e 8. Quanto mede a altura relativa à hipotenusa?', alts: ['3,6', '4', '4,8', '5'], certa: 2, exp: 'A hipotenusa mede 10. Pela área: 6 · 8 = 10 · h, logo h = 4,8.'},
  G2: {area: 'Geometria', assunto: 'Polígonos', tipo: 'objetiva', txt: 'Qual é a soma dos ângulos internos de um hexágono convexo?', alts: ['540°', '720°', '900°', '1080°'], certa: 1, exp: '(6 − 2) · 180° = 720°.'},
  G3: {area: 'Geometria', assunto: 'Varignon', tipo: 'dissertativa', txt: 'As diagonais de um quadrilátero convexo medem 8 e 10. Calcule o perímetro do quadrilátero formado pelos pontos médios dos lados.', exp: 'Cada lado do novo quadrilátero é base média, ou seja, metade de uma diagonal: 4, 5, 4 e 5. Perímetro 18.', certaTxt: 'Cada lado é base média de um triângulo cuja base é uma diagonal. Os lados são 4, 5, 4, 5 e o perímetro é 18.', meiaTxt: 'Os lados são 8 e 10, então o perímetro é 36.'},
  G4: {area: 'Geometria', assunto: 'Áreas', tipo: 'objetiva', txt: 'Qual é a área de um triângulo equilátero de lado 4?', alts: ['4√3', '8', '8√3', '16'], certa: 0, exp: 'A área é l²√3/4 = 16√3/4 = 4√3.'},
  C1: {area: 'Combinatória', assunto: 'Anagramas', tipo: 'objetiva', txt: 'Quantos anagramas tem a palavra PETI?', alts: ['12', '16', '24', '256'], certa: 2, exp: 'São 4 letras diferentes: 4! = 24.'},
  C2: {area: 'Combinatória', assunto: 'Combinações', tipo: 'objetiva', txt: 'De quantas formas se escolhe uma comissão de 3 pessoas entre 8?', alts: ['24', '40', '56', '336'], certa: 2, exp: 'C(8, 3) = 8 · 7 · 6 ÷ 6 = 56.'},
  C3: {area: 'Combinatória', assunto: 'Casa dos pombos', tipo: 'dissertativa', txt: 'Em uma sala há 13 pessoas. Mostre que pelo menos duas fazem aniversário no mesmo mês.', exp: 'São 12 meses (casas) e 13 pessoas (pombos). Pelo princípio da casa dos pombos, algum mês tem ao menos duas pessoas.', certaTxt: 'Se cada pessoa fizesse aniversário em um mês diferente, haveria no máximo 12 pessoas. Como são 13, algum mês se repete.', meiaTxt: 'Porque 13 é maior que 12.'},
  C4: {area: 'Combinatória', assunto: 'Princípio multiplicativo', tipo: 'dissertativa', txt: 'Quantos números de três algarismos distintos existem? Justifique cada passo.', exp: 'Centena: 9 opções (sem o zero). Dezena: 9 (o zero entra e sai o já usado). Unidade: 8. Total: 9 · 9 · 8 = 648.', certaTxt: 'Centena: 9 opções, porque não pode ser 0. Dezena: 9, porque agora o 0 pode. Unidade: 8. Total 648.', meiaTxt: '10 · 9 · 8 = 720.'},
  C5: {area: 'Combinatória', assunto: 'Caminhos', tipo: 'objetiva', txt: 'Andando só para a direita ou para cima, quantos caminhos ligam os cantos opostos de uma malha 3 × 2?', alts: ['5', '6', '10', '12'], certa: 2, exp: 'São 5 passos, dos quais 2 são para cima: C(5, 2) = 10.'},
  T1: {area: 'Teoria dos Números', assunto: 'Potências e restos', tipo: 'objetiva', txt: 'Qual é o resto da divisão de 2¹⁰ por 7?', alts: ['1', '2', '4', '6'], certa: 1, exp: '2³ = 8 deixa resto 1. Então 2¹⁰ = (2³)³ · 2 deixa resto 2.'},
  T2: {area: 'Teoria dos Números', assunto: 'MDC e MMC', tipo: 'objetiva', txt: 'Qual é o MDC de 84 e 126?', alts: ['6', '14', '21', '42'], certa: 3, exp: '84 = 2² · 3 · 7 e 126 = 2 · 3² · 7. O MDC é 2 · 3 · 7 = 42.'},
  T3: {area: 'Teoria dos Números', assunto: 'Paridade', tipo: 'dissertativa', txt: 'Prove que n² + n é par para todo número inteiro n.', exp: 'n² + n = n(n + 1) é o produto de dois inteiros seguidos, e um deles é par.', certaTxt: 'n² + n = n(n + 1). Entre dois números seguidos, um é par, então o produto é par.', meiaTxt: 'Se n é par, n² é par e a soma é par.'},
  T4: {area: 'Teoria dos Números', assunto: 'Número de divisores', tipo: 'objetiva', txt: 'Quantos divisores positivos tem o número 360?', alts: ['12', '18', '20', '24'], certa: 3, exp: '360 = 2³ · 3² · 5, então são 4 · 3 · 2 = 24 divisores.'},
  T5: {area: 'Teoria dos Números', assunto: 'Divisibilidade', tipo: 'dissertativa', txt: 'Encontre todos os inteiros positivos n para os quais n + 1 divide n + 7.', exp: 'n + 7 = (n + 1) + 6, então n + 1 divide 6. Com n positivo, n + 1 é 2, 3 ou 6, e n é 1, 2 ou 5.', certaTxt: 'n + 7 = (n + 1) + 6, então n + 1 divide 6. Daí n + 1 pode ser 2, 3 ou 6 e n = 1, 2 ou 5.', meiaTxt: 'Testei e achei n = 1 e n = 2.'},
};

/* ---------- Avaliações ---------- tipo: lista | simulado · modo: questao | pagina | pdf ---------- */
const itens = (ids, valores) => ids.map((q, i) => ({q, valor: valores[i]}));
const AVALIACOES = [
  {id: 'alg-l1', of: 'alg', tipo: 'lista', titulo: 'Lista 1 · Equações do 2º grau', modo: 'questao', ini: '2027-03-01T08:00', fim: '2027-03-05T23:59', itens: itens(['A1', 'A2', 'A4'], [30, 30, 40]), gabarito: true},
  {id: 'alg-s1', of: 'alg', tipo: 'simulado', titulo: 'Simulado 1 · Álgebra', modo: 'pagina', ini: '2027-03-30T14:00', fim: '2027-03-30T16:00', itens: itens(['A1', 'A4', 'A6', 'A3'], [20, 25, 25, 30]), gabarito: true},
  {id: 'alg-l2', of: 'alg', tipo: 'lista', titulo: 'Lista 2 · Fatoração e desigualdades', modo: 'pagina', ini: '2027-04-19T08:00', fim: '2027-04-26T23:59', itens: itens(['A4', 'A5', 'A7'], [30, 35, 35]), gabarito: false, faltam: 7},
  {id: 'alg-l3', of: 'alg', tipo: 'lista', titulo: 'Lista 3 · Inequações', modo: 'questao', ini: '2027-05-06T08:00', fim: '2027-05-13T23:59', itens: itens(['A6', 'A2', 'A3', 'A5'], [20, 20, 30, 30]), gabarito: false, parcial: .4},
  {id: 'alg-s2', of: 'alg', tipo: 'simulado', titulo: 'Simulado 2 · Álgebra', modo: 'pagina', ini: '2027-05-25T14:00', fim: '2027-05-25T16:00', itens: itens(['A1', 'A6'], [25, 30]), gabarito: false, rascunho: true},
  {id: 'geo-l1', of: 'geo', tipo: 'lista', titulo: 'Lista 1 · Triângulos', modo: 'questao', ini: '2027-03-08T08:00', fim: '2027-03-12T23:59', itens: itens(['G1', 'G2', 'G4'], [40, 30, 30]), gabarito: true},
  {id: 'geo-s1', of: 'geo', tipo: 'simulado', titulo: 'Simulado 1 · Geometria', modo: 'pdf', pdf: 'simulado-1-geometria.pdf', ini: '2027-04-08T16:00', fim: '2027-04-08T18:00', itens: [], gabarito: true},
  {id: 'geo-l2', of: 'geo', tipo: 'lista', titulo: 'Lista 2 · Circunferência', modo: 'pdf', pdf: 'lista-2-circunferencia.pdf', ini: '2027-05-03T08:00', fim: '2027-05-07T23:59', itens: [], gabarito: false, faltam: 9},
  {id: 'geo-s2', of: 'geo', tipo: 'simulado', titulo: 'Simulado 2 · Geometria', modo: 'pagina', ini: '2027-05-20T16:00', fim: '2027-05-20T18:00', itens: itens(['G1', 'G2', 'G3', 'G4'], [25, 20, 35, 20]), gabarito: false},
  {id: 'com-l1', of: 'com', tipo: 'lista', titulo: 'Lista 1 · Contagem', modo: 'pagina', ini: '2027-03-22T08:00', fim: '2027-03-29T23:59', itens: itens(['C1', 'C2', 'C4'], [30, 30, 40]), gabarito: true},
  {id: 'com-l2', of: 'com', tipo: 'lista', titulo: 'Lista 2 · Casa dos pombos', modo: 'pagina', ini: '2027-04-28T08:00', fim: '2027-05-05T23:59', itens: itens(['C5', 'C3', 'C4'], [30, 35, 35]), gabarito: false, faltam: 6},
  {id: 'com-l3', of: 'com', tipo: 'lista', titulo: 'Lista 3 · Invariantes', modo: 'pagina', ini: '2027-05-10T08:00', fim: '2027-05-17T23:59', itens: itens(['C2', 'C5', 'C3'], [30, 30, 40]), gabarito: false, parcial: .15},
  {id: 'tn-l1', of: 'tn', tipo: 'lista', titulo: 'Lista 1 · Divisibilidade', modo: 'questao', ini: '2027-03-15T08:00', fim: '2027-03-19T23:59', itens: itens(['T2', 'T4', 'T3'], [30, 30, 40]), gabarito: true},
  {id: 'tn-s1', of: 'tn', tipo: 'simulado', titulo: 'Simulado 1 · Teoria dos Números', modo: 'pagina', ini: '2027-04-27T16:00', fim: '2027-04-27T18:00', itens: itens(['T1', 'T2', 'T3', 'T5'], [20, 20, 30, 30]), gabarito: true},
  {id: 'tn-l2', of: 'tn', tipo: 'lista', titulo: 'Lista 2 · Congruências', modo: 'questao', ini: '2027-05-14T08:00', fim: '2027-05-21T23:59', itens: itens(['T1', 'T4', 'T5'], [30, 30, 40]), gabarito: false},
  {id: 'ger-1', of: 'ger', tipo: 'simulado', titulo: 'Simulado geral 1 · 1ª fase', modo: 'pagina', ini: '2027-04-17T09:00', fim: '2027-04-17T12:00', itens: itens(['A2', 'G1', 'C1', 'T1', 'G4'], [20, 20, 20, 20, 20]), gabarito: true},
  {id: 'alga-l1', of: 'alga', tipo: 'lista', titulo: 'Lista 1 · Desigualdades', modo: 'pagina', ini: '2027-03-29T08:00', fim: '2027-04-05T23:59', itens: itens(['A4', 'A6', 'A5'], [30, 30, 40]), gabarito: true},
  {id: 'alga-l2', of: 'alga', tipo: 'lista', titulo: 'Lista 2 · Polinômios', modo: 'questao', ini: '2027-05-07T08:00', fim: '2027-05-14T23:59', itens: itens(['A2', 'A7'], [40, 60]), gabarito: false, parcial: .3},
  {id: 'tna-l1', of: 'tna', tipo: 'lista', titulo: 'Lista 1 · Congruências', modo: 'pagina', ini: '2027-04-05T08:00', fim: '2027-04-12T23:59', itens: itens(['T1', 'T4', 'T5'], [30, 30, 40]), gabarito: true},
  {id: 'alg2-l1', of: 'alg2', tipo: 'lista', titulo: 'Lista 1 · Equações', modo: 'questao', ini: '2027-04-05T08:00', fim: '2027-04-12T23:59', itens: itens(['A2', 'A4'], [50, 50]), gabarito: true},
  {id: 'geo2-l1', of: 'geo2', tipo: 'lista', titulo: 'Lista 1 · Ângulos', modo: 'questao', ini: '2027-04-07T08:00', fim: '2027-04-14T23:59', itens: itens(['G2', 'G4'], [50, 50]), gabarito: true},
  {id: 'com2-l1', of: 'com2', tipo: 'lista', titulo: 'Lista 1 · Contagem', modo: 'questao', ini: '2027-04-09T08:00', fim: '2027-04-16T23:59', itens: itens(['C1', 'C2'], [50, 50]), gabarito: true},
  {id: 'ari-l1', of: 'ari', tipo: 'lista', titulo: 'Lista 1 · Múltiplos', modo: 'questao', ini: '2027-04-06T08:00', fim: '2027-04-13T23:59', itens: itens(['T2', 'T4'], [50, 50]), gabarito: true},
  {id: 'valg-l1', of: 'valg', tipo: 'lista', titulo: 'Lista 1 · Álgebra básica', modo: 'questao', ini: '2027-01-11T08:00', fim: '2027-01-15T23:59', itens: itens(['A2', 'A4'], [50, 50]), gabarito: true},
  {id: 'valg-s1', of: 'valg', tipo: 'simulado', titulo: 'Simulado final', modo: 'pagina', ini: '2027-01-27T16:00', fim: '2027-01-27T18:00', itens: itens(['A1', 'A3', 'A6'], [30, 40, 30]), gabarito: true},
  {id: 'vcom-l1', of: 'vcom', tipo: 'lista', titulo: 'Lista 1 · Contagem', modo: 'pagina', ini: '2027-01-12T08:00', fim: '2027-01-18T23:59', itens: itens(['C1', 'C2', 'C3'], [30, 30, 40]), gabarito: true},
  {id: 'jari-l1', of: 'jari', tipo: 'lista', titulo: 'Lista 1 · Múltiplos e divisores', modo: 'questao', ini: '2026-09-14T08:00', fim: '2026-09-18T23:59', itens: itens(['T2', 'T4'], [50, 50]), gabarito: true},
  {id: 'jari-s1', of: 'jari', tipo: 'simulado', titulo: 'Simulado final', modo: 'pagina', ini: '2026-11-10T14:00', fim: '2026-11-10T16:00', itens: itens(['T1', 'T2', 'T3'], [30, 30, 40]), gabarito: true},
  {id: 'jgeo-l1', of: 'jgeo', tipo: 'lista', titulo: 'Lista 1 · Ângulos e áreas', modo: 'questao', ini: '2026-10-05T08:00', fim: '2026-10-09T23:59', itens: itens(['G2', 'G4'], [50, 50]), gabarito: true},
];

/* ---------- Pessoas ---------- */
const PAPEIS = {
  aluno: 'Aluno', monitor: 'Monitor', prof: 'Professor de disciplina', coord: 'Coordenação (prof. de trilha)', admin: 'Administração',
};
const EQUIPE = {
  helena: {nome: 'Helena Duarte', papeis: ['prof']},
  paulo: {nome: 'Paulo Viana', papeis: ['coord', 'prof']},
  renato: {nome: 'Renato Lemos', papeis: ['prof']},
  dalva: {nome: 'Dalva Couto', papeis: ['prof']},
  ines: {nome: 'Inês Barreto', papeis: ['coord', 'prof']},
  marta: {nome: 'Marta Siqueira', papeis: ['coord']},
  caio: {nome: 'Caio Meireles', papeis: ['monitor']},
  sonia: {nome: 'Sônia Ribeiro', papeis: ['admin']},
};
const ALUNOS = {
  p3r: ['lucas:Lucas Andrade', 'bruna:Bruna Tavares', 'diego:Diego Farias', 'rafael:Rafael Moura', 'ana:Ana Beatriz Rocha', 'pedro:Pedro Cavalcante', 'marina:Marina Teles', 'joao:João Vítor Leite', 'isabela:Isabela Pontes', 'tiago:Tiago Nogueira', 'larissa:Larissa Amorim', 'gustavo:Gustavo Peixoto', 'clara:Clara Menezes', 'enzo:Enzo Barros', 'sofia:Sofia Lacerda', 'mateus:Mateus Falcão'],
  p3a: ['julia:Júlia Prado', 'otavio:Otávio Sales', 'helo:Heloísa Braga', 'vitor:Vítor Galvão', 'nina:Nina Aragão', 'davi:Davi Monteiro'],
  p2r: ['alice:Alice Coutinho', 'bento:Bento Macedo', 'cecilia:Cecília Torres', 'danilo:Danilo Reis', 'elisa:Elisa Guedes', 'fabio:Fábio Queiroz', 'giovana:Giovana Lins'],
  p2a: ['hugo:Hugo Sampaio', 'iara:Iara Campelo', 'jonas:Jonas Medeiros', 'katia:Kátia Furtado', 'leo:Léo Bittencourt'],
  pre: ['manu:Manuela Dantas', 'nico:Nicolas Paiva', 'olivia:Olívia Brandão', 'ravi:Ravi Correia', 'sara:Sara Vilela', 'theo:Théo Carneiro'],
};
const ESCOLAS = [['Escola Estadual Aurora Lins', 'Pública estadual'], ['Colégio Monte Claro', 'Particular'], ['Escola Municipal Rio Manso', 'Pública municipal'], ['Instituto Técnico do Vale', 'Pública federal'], ['Colégio Santa Edith', 'Particular']];
const RUAS = ['Rua das Acácias', 'Avenida do Farol Velho', 'Travessa dos Ipês', 'Rua Professora Lívia Maia', 'Rua do Sobrado', 'Avenida das Jangadas'];
const BAIRROS = ['Jardim Alvorada', 'Ponta do Sol', 'Vila Serena', 'Alto da Colina', 'Conjunto Beira-Mar'];
const CIDADES = ['Maceió/AL', 'Maceió/AL', 'Maceió/AL', 'Arapiraca/AL', 'Recife/PE'];
const RESPONSAVEIS = {'Mãe': ['Adriana', 'Patrícia', 'Simone', 'Vera'], 'Pai': ['Marcos', 'Roberto', 'Cláudio', 'Fernando'], 'Avó': ['Lourdes', 'Teresa'], 'Responsável legal': ['Regina', 'Osvaldo']};

/* CPF de mentira: o dígito verificador é errado de propósito, para nunca bater com o de alguém. */
function cpfFalso(id) {
  const n = ['0', '0', ...Array.from({length: 7}, (_, i) => String(Math.floor(sorte(id + 'cpf' + i) * 10)))].map(Number);
  const dv = v => { const r = v.reduce((s, x, i) => s + x * (v.length + 1 - i), 0) * 10 % 11; return r === 10 ? 0 : r; };
  const errado = (dv(n) + 1) % 10, segundo = Math.floor(sorte(id + 'dv') * 10);
  const t = [...n, errado, segundo].join('');
  return `${t.slice(0, 3)}.${t.slice(3, 6)}.${t.slice(6, 9)}-${t.slice(9)}`;
}
const telFalso = id => `(82) 90000-${String(1000 + Math.floor(sorte(id + 'tel') * 8999))}`;
const emailDe = nome => nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(' ').filter(Boolean).filter((_, i, v) => i === 0 || i === v.length - 1).join('.') + '@exemplo.com';

function fichaAluno(id, nome, trilha) {
  const escola = escolhe(ESCOLAS, id + 'esc'), sobrenome = nome.split(' ').pop();
  const anoNasc = (trilha === 'pre' ? 2014 : trilha.startsWith('p2') ? 2012 : 2010) + Math.floor(sorte(id + 'an') * 2);
  const par = escolhe(['Mãe', 'Pai', 'Avó', 'Responsável legal'], id + 'par');
  return {
    id, nome, papeis: ['aluno'], trilha, ativo: true, email: emailDe(nome), tel: telFalso(id), cpf: cpfFalso(id),
    nasc: `${anoNasc}-${String(1 + Math.floor(sorte(id + 'm') * 12)).padStart(2, '0')}-${String(1 + Math.floor(sorte(id + 'd') * 28)).padStart(2, '0')}`,
    escola: escola[0], rede: escola[1], serie: trilha === 'pre' ? '7º ano' : trilha.startsWith('p2') ? '9º ano' : escolhe(['1ª série EM', '2ª série EM'], id + 'sr'),
    rua: `${escolhe(RUAS, id + 'rua')}, ${10 + Math.floor(sorte(id + 'nu') * 900)}`, bairro: escolhe(BAIRROS, id + 'ba'), cidade: escolhe(CIDADES, id + 'ci'), cep: '57000-000',
    respNome: `${escolhe(RESPONSAVEIS[par], id + 'rn')} ${sobrenome}`, respPar: par, respTel: telFalso(id + 'resp'), respEmail: `resp.${id}@exemplo.com`,
    emergNome: `${escolhe(['Lúcia', 'Antônio', 'Célia', 'Jorge'], id + 'em')} ${sobrenome}`, emergTel: telFalso(id + 'emerg'),
    saude: '', sabatista: false, especial: '', imagem: sorte(id + 'img') > .15, termo: true, ingresso: '2027-02-08', obs: [],
  };
}
function criarPessoas() {
  const p = {};
  for (const [id, e] of Object.entries(EQUIPE)) {
    p[id] = {id, ...e, ativo: true, email: emailDe(e.nome), tel: telFalso(id), cpf: cpfFalso(id), nasc: `${1975 + Math.floor(sorte(id) * 22)}-06-1${Math.floor(sorte(id + 'x') * 9)}`, formacao: id === 'caio' ? 'Graduação em Matemática (em andamento)' : 'Licenciatura em Matemática', rua: `${escolhe(RUAS, id)}, ${50 + Math.floor(sorte(id) * 400)}`, bairro: escolhe(BAIRROS, id), cidade: 'Maceió/AL', cep: '57000-000', obs: []};
  }
  for (const [t, lista] of Object.entries(ALUNOS)) for (const item of lista) { const [id, nome] = item.split(':'); p[id] = fichaAluno(id, nome, t); }
  p.julia.papeis = ['monitor', 'aluno'];
  Object.assign(p.lucas, {nasc: '2010-09-23', serie: '2ª série EM', respNome: 'Adriana Andrade', respPar: 'Mãe'});
  Object.assign(p.bruna, {obs: [{por: 'paulo', em: '2027-04-29', txt: 'Conversei com a família por telefone: a internet da casa ficou fora por duas semanas. Combinamos acompanhar de perto até o fim de maio.'}]});
  Object.assign(p.diego, {saude: 'Alergia a amendoim.'});
  Object.assign(p.ana, {sabatista: true});
  Object.assign(p.joao, {especial: 'Dislexia: tempo extra de 50% em simulados, com laudo entregue.'});
  Object.assign(p.ravi, {cpf: '', respTel: ''});
  Object.assign(p.sara, {cpf: '', escola: ''});
  Object.assign(p.leo, {respTel: '', termo: false});
  return p;
}

/* ---------- Aulas ---------- */
const FERIADOS = {'2027-03-26': 'Feriado: Sexta-feira Santa', '2027-04-21': 'Feriado: Tiradentes'};
const SEM_TEMA = new Set(['com-13-1', 'alg-14-1', 'alg-14-2', 'tn-13-2', 'geo-15-1', 'geo-15-2']);
const SEM_LINK = new Set(['tn']);
function criarAulas(ofertas = Object.values(OFERTAS)) {
  const aulas = {};
  for (const o of ofertas) {
    const inicio = o.inicio || INICIO_ANO, total = o.semanas || 16, temas = o.nova ? [''] : TEMAS[o.nome];
    for (let s = 1; s <= total; s++) o.slots.forEach(([dia, ini, fim], i) => {
      const id = `${o.id}-${s}-${i + 1}`, data = somaDias(inicio, (s - 1) * 7 + dia - 1), tema = temas[(s - 1) % temas.length];
      const base = SEM_TEMA.has(id) ? '' : o.slots.length > 1 ? `${tema} · ${i ? 'exercícios' : 'teoria'}` : tema;
      aulas[id] = {id, of: o.id, semana: s, data, ini, fim, tema: base, desc: base ? `Nesta aula: ${tema.toLowerCase()}, com exemplos resolvidos e problemas de olimpíada.` : '', cancelada: FERIADOS[data] || '', materiais: base && (data < HOJE || sorte(id) > .5) ? [{tipo: 'PDF', nome: `Material teórico: ${tema}`}, ...(sorte(id + 'v') > .4 ? [{tipo: 'VÍDEO', nome: `Videoaula: ${tema}`}] : [])] : []};
      if (FERIADOS[data]) Object.assign(aulas[id], {tema: 'Feriado', materiais: [], desc: ''});
    });
  }
  return aulas;
}
const aulaPassou = a => a.data < HOJE || (a.data === HOJE && a.fim <= AGORA);

/* ---------- Faltas e justificativas ---------- */
const TAXA_FALTA = {bruna: .38, diego: .22, rafael: .2, nina: .34, danilo: .36, jonas: .1};
function criarFaltas(pessoas, aulas) {
  const faltas = [];
  const por = (aluno, aula, just) => faltas.push({id: `f-${aluno}-${aula}`, aluno, aula, just: just || null});
  for (const p of Object.values(pessoas)) {
    if (!p.trilha || p.id === 'lucas') continue;
    for (const a of Object.values(aulas)) {
      if (OFERTAS[a.of].trilha !== p.trilha || a.cancelada || !aulaPassou(a)) continue;
      if (sorte(p.id + a.id + 'falta') < (TAXA_FALTA[p.id] ?? .02 + sorte(p.id + 'fx') * .08)) por(p.id, a.id);
    }
  }
  const aceita = (tipo, motivo, por, em, resp) => ({status: 'aceita', tipo, motivo, anexo: 'atestado.pdf', em: somaDias(em, -2), respPor: por, respEm: em, resp});
  por('lucas', 'alg-5-2', aceita('Saúde', 'Tive febre e fui ao posto de saúde. O atestado está em anexo.', 'helena', '2027-03-22', 'Melhoras! O material da aula está no mural.'));
  por('lucas', 'com-4-1', {status: 'recusada', tipo: 'Outro', motivo: 'Esqueci o horário da aula.', anexo: '', em: '2027-03-12', respPor: 'helena', respEm: '2027-03-15', resp: 'Esquecimento não abona a falta. Ative os lembretes no seu celular.'});
  por('lucas', 'com-8-1');
  por('lucas', 'com-12-1', {status: 'analise', tipo: 'Saúde', motivo: 'Fiz uma cirurgia no dente na quarta de manhã e não consegui assistir à aula. Mandei o atestado da dentista.', anexo: 'atestado-dentista.pdf', em: '2027-05-07'});
  por('lucas', 'geo-13-1');
  por('lucas', 'tn-9-2');
  /* Pedidos de outros alunos, para a fila do professor e da coordenação */
  const pedir = (aluno, of, tipo, motivo, anexo, em) => {
    const f = faltas.filter(x => x.aluno === aluno && aulas[x.aula].of === of).sort((a, b) => aulas[b.aula].data.localeCompare(aulas[a.aula].data))[0];
    if (f) f.just = {status: 'analise', tipo, motivo, anexo, em};
  };
  pedir('bruna', 'alg', 'Internet ou equipamento', 'A internet da minha casa ficou fora do ar a tarde toda.', 'protocolo-operadora.png', '2027-05-07');
  pedir('diego', 'geo', 'Saúde', 'Consulta médica marcada no mesmo horário.', 'declaracao.pdf', '2027-05-10');
  pedir('rafael', 'tn', 'Compromisso escolar', 'Prova bimestral na minha escola no horário da aula.', '', '2027-05-06');
  pedir('nina', 'alga', 'Saúde', 'Crise de enxaqueca.', 'atestado.pdf', '2027-05-10');
  return faltas;
}

/* ---------- Respostas das avaliações ---------- */
const COMENT_BOM = ['Ótima justificativa, bem organizada.', 'Muito bem! É exatamente esse o caminho.', 'Certo e bem explicado.'];
const COMENT_MEIO = ['Um exemplo não prova o caso geral. Releia a resolução e tente de novo.', 'A ideia inicial está certa, mas a conclusão não segue. Veja o passo 2 da resolução.', 'Faltou justificar. Passe na monitoria de quinta que eu mostro.'];
/* O que o aluno principal erra, escolhido a dedo para o boletim mostrar casos variados. */
const LUCAS_ERRA = new Set(['alg-l1/A4', 'alg-s1/A6', 'alg-s1/A3', 'alg-l2/A5', 'geo-l1/G1', 'com-l1/C4', 'com-l2/C5', 'tn-l1/T3', 'tn-s1/T5', 'ger-1/T1', 'valg-s1/A3', 'jari-s1/T3', 'jgeo-l1/G4']);
function criarRespostas(pessoas) {
  const r = {};
  for (const av of AVALIACOES) {
    r[av.id] = {};
    if (av.rascunho || av.ini.slice(0, 10) > HOJE) continue;
    const o = oferta(av.of), aberta = av.fim.slice(0, 10) >= HOJE;
    const turma = Object.values(pessoas).filter(p => p.trilha && (p.trilha === o.trilha || (o.encerrada && ['lucas', 'ana', 'pedro', 'marina', 'julia', 'otavio'].includes(p.id))));
    let faltam = av.faltam || 0;
    for (const p of turma.slice().reverse()) {
      if (aberta && (p.id === 'lucas' || p.id === 'julia' || sorte(p.id + av.id + 'ab') > av.parcial)) continue;
      if (!aberta && p.id !== 'lucas' && p.id !== 'julia' && sorte(p.id + av.id + 'nao') < .07) continue;
      const hab = p.id === 'lucas' ? .78 : .45 + sorte(p.id + 'hab') * .5, corrPor = o.monitor || o.prof;
      const pendente = aberta || faltam > 0;
      const reg = {em: somaDias(av.tipo === 'simulado' ? av.ini.slice(0, 10) : aberta ? '2027-05-10' : av.fim.slice(0, 10), aberta || av.tipo === 'simulado' ? 0 : -1), hora: '20:14', corrPor: pendente ? null : corrPor, itens: {}};
      if (av.modo === 'pdf') {
        reg.arquivo = `${p.id}-${av.id}.pdf`;
        reg.nota = pendente ? null : Math.round((hab * 80 + sorte(p.id + av.id) * 20) / 5) * 5;
        reg.coment = pendente ? '' : 'Bom trabalho. Na questão 3, desenhe a altura antes de usar a semelhança. Marquei os passos que faltaram na folha.';
      } else for (const {q, valor} of av.itens) {
        const Q = QUESTOES[q], sai = p.id === 'lucas' ? !LUCAS_ERRA.has(`${av.id}/${q}`) : sorte(p.id + av.id + q) < hab;
        if (Q.tipo === 'objetiva') {
          const alt = sai ? Q.certa : (Q.certa + 1 + Math.floor(sorte(p.id + q) * (Q.alts.length - 1))) % Q.alts.length;
          reg.itens[q] = {alt, nota: alt === Q.certa ? valor : 0};
        } else reg.itens[q] = {txt: sai ? Q.certaTxt : Q.meiaTxt, nota: pendente ? null : sai ? valor : Math.round(valor * .4), coment: pendente ? '' : escolhe(sai ? COMENT_BOM : COMENT_MEIO, p.id + av.id + q)};
      }
      if (!aberta && faltam > 0) faltam--;
      r[av.id][p.id] = reg;
    }
  }
  return r;
}
/* Lucas precisa aparecer "em correção": a fila começa pelo fim da turma, então ele é forçado aqui. */
function forcarLucasEmCorrecao(r) {
  for (const av of ['alg-l2', 'com-l2', 'geo-l2']) {
    const reg = r[av].lucas; if (!reg) continue;
    reg.corrPor = null;
    if ('arquivo' in reg) Object.assign(reg, {nota: null, coment: ''});
    for (const [q, it] of Object.entries(reg.itens)) if (QUESTOES[q].tipo === 'dissertativa') Object.assign(it, {nota: null, coment: ''});
  }
}

/* ---------- Mural, mensagens e notificações ---------- */
const AVISOS = [
  {id: 'm1', trilha: 'p3r', prioridade: true, titulo: 'Sábado tem simulado presencial: leve documento com foto', txt: 'O simulado da OBMEP será neste sábado, 15/05, às 8h, no Bloco 3 do campus. Chegue 30 minutos antes, com documento com foto e caneta azul ou preta. Quem não puder ir precisa avisar a coordenação até quinta.', por: 'paulo', data: '2027-05-11', hora: '09:10', lidos: ['ana', 'pedro', 'marina', 'clara', 'sofia', 'isabela']},
  {id: 'm2', trilha: 'p3r', prioridade: false, titulo: 'Plantão de dúvidas muda para quinta', txt: 'A partir desta semana, o plantão de dúvidas da monitoria passa a ser toda quinta, às 18h, no mesmo link.', por: 'paulo', data: '2027-05-04', hora: '15:30', lidos: ['lucas', 'ana', 'pedro', 'marina', 'clara', 'sofia', 'isabela', 'tiago', 'larissa', 'enzo', 'mateus']},
  {id: 'm3', trilha: 'p3a', prioridade: true, titulo: 'Inscrição na olimpíada fecha na sexta', txt: 'Confirme a sua inscrição com a coordenação até sexta, 14/05. Basta responder o e-mail enviado hoje.', por: 'marta', data: '2027-05-11', hora: '08:40', lidos: ['otavio']},
  {id: 'a1', of: 'alg', titulo: 'Material da aula de hoje já está disponível', txt: 'Leiam as duas primeiras páginas antes da aula. Vamos começar pelo exemplo 3.', por: 'helena', data: '2027-05-11', hora: '08:05'},
  {id: 'a2', of: 'alg', auto: true, titulo: 'Lista 3 · Inequações está aberta', txt: 'Você pode responder até quinta, 13/05, às 23h59.', por: 'helena', data: '2027-05-06', hora: '08:00', link: 'alg-l3'},
  {id: 'a3', of: 'alg', titulo: 'Dúvida comum na Lista 2', txt: 'Muita gente testou valores na questão 2. Testar ajuda a entender, mas não prova. Comecem por um quadrado que nunca é negativo.', por: 'julia', data: '2027-04-27', hora: '19:22'},
  {id: 'a4', of: 'geo', titulo: 'Régua e compasso na quinta', txt: 'Vamos construir o quadrilátero de Varignon. Se não tiver compasso, dá para acompanhar pelo GeoGebra.', por: 'paulo', data: '2027-05-10', hora: '15:40'},
  {id: 'a5', of: 'geo', auto: true, titulo: 'Notas do Simulado 1 liberadas', txt: 'Abra o simulado para ver a sua prova corrigida.', por: 'caio', data: '2027-04-16', hora: '10:00', link: 'geo-s1'},
  {id: 'a6', of: 'com', auto: true, titulo: 'Lista 3 · Invariantes está aberta', txt: 'Você pode responder até segunda, 17/05, às 23h59.', por: 'helena', data: '2027-05-10', hora: '08:00', link: 'com-l3'},
  {id: 'a7', of: 'com', titulo: 'Problema da semana', txt: 'Num tabuleiro 8 × 8 sem dois cantos opostos, dá para cobrir tudo com dominós? Tragam as ideias na quarta.', por: 'helena', data: '2027-05-05', hora: '16:10'},
  {id: 'a8', of: 'tn', auto: true, titulo: 'Notas do Simulado 1 liberadas', txt: 'Abra o simulado para ver a sua prova corrigida.', por: 'renato', data: '2027-05-06', hora: '11:00', link: 'tn-s1'},
  {id: 'a9', of: 'alga', titulo: 'Lista 2 aberta', txt: 'Façam com calma: a questão 2 vale 60 pontos.', por: 'renato', data: '2027-05-07', hora: '08:00', link: 'alga-l2'},
  {id: 'v1', of: 'valg', titulo: 'Parabéns pelo curso!', txt: 'Foi um mês intenso. As notas do simulado final já estão liberadas e o material continua disponível aqui.', por: 'helena', data: '2027-01-29', hora: '18:20', link: 'valg-s1'},
  {id: 'v2', of: 'valg', titulo: 'Simulado final na quarta', txt: 'Cai tudo até inequações. Revisem a Lista 1.', por: 'helena', data: '2027-01-25', hora: '10:00'},
  {id: 'v3', of: 'vcom', titulo: 'Notas da Lista 1', txt: 'Notas liberadas. A questão 3 foi a mais difícil da turma.', por: 'renato', data: '2027-01-21', hora: '09:00', link: 'vcom-l1'},
  {id: 'v4', of: 'jari', titulo: 'Encerramento', txt: 'Até o ano que vem! O material fica guardado aqui para consulta.', por: 'ines', data: '2026-11-27', hora: '16:00'},
  {id: 'v5', of: 'jgeo', titulo: 'Encerramento', txt: 'Obrigado pelo semestre. Bons estudos nas férias.', por: 'paulo', data: '2026-11-26', hora: '16:00'},
];
const NOTIFS = [
  ['lucas', 'Mensagem da coordenação', 'Sábado tem simulado presencial: leve documento com foto', '#/mensagens', '2027-05-11', '09:10', false],
  ['lucas', 'Você faltou à aula de Geometria', 'Segunda, 10/05, às 14h. Quer justificar?', '#/faltas', '2027-05-10', '16:00', false],
  ['lucas', 'Nota liberada', 'Simulado 1 · Teoria dos Números', '#/resultado/tn-s1', '2027-05-06', '11:00', true],
  ['julia', 'Há respostas para corrigir', 'Lista 2 · Fatoração e desigualdades', '#/correcao', '2027-05-11', '08:00', false, 'monitor'],
  ['julia', 'Mensagem da coordenação', 'Inscrição na olimpíada fecha na sexta', '#/mensagens', '2027-05-11', '08:40', false, 'aluno'],
  ['helena', 'Novo pedido de justificativa', 'Lucas Andrade · Combinatória', '#/justificativas', '2027-05-07', '18:32', false],
  ['helena', 'A aula de amanhã está sem tema', 'Combinatória · quarta, 12/05, às 14h', '#/aula/com-13-1', '2027-05-11', '07:00', false],
  ['paulo', 'Bruna Tavares está com frequência baixa', 'PETI 3 Regular', '#/pessoa/bruna', '2027-05-10', '18:00', false, 'coord'],
  ['paulo', 'Há justificativas esperando resposta', 'O mais antigo é de 06/05', '#/justificativas', '2027-05-11', '07:00', false, 'coord'],
  ['paulo', 'Lista 2 · Circunferência encerrou', 'Falta corrigir as entregas', '#/correcao', '2027-05-08', '00:00', false, 'prof'],
  ['sonia', 'PETI 2 Avançado está sem coordenação', 'Escolha quem vai coordenar a trilha', '#/trilha/p2a', '2027-05-10', '09:00', false],
  ['sonia', 'Dalva Couto não abriu a aula de ontem', 'Álgebra · PETI 2 Regular · 10h', '#/disciplina/alg2/aulas', '2027-05-10', '10:12', false],
  ['sonia', '2 pedidos para mudar questões', 'Banco de questões', '#/pedidos', '2027-05-09', '14:00', false],
];

function criarEstado() {
  const pessoas = criarPessoas(), aulas = criarAulas(), respostas = criarRespostas(pessoas);
  forcarLucasEmCorrecao(respostas);
  return {
    sessao: null, ui: {trilha: ''}, pessoas, aulas, faltas: criarFaltas(pessoas, aulas), respostas,
    trilhas: structuredClone(TRILHAS), ofertas: structuredClone(OFERTAS), questoes: structuredClone(QUESTOES),
    avaliacoes: AVALIACOES.map(a => ({...a, itens: a.itens.map(i => ({...i}))})),
    avisos: AVISOS.map(a => ({...a, lidos: [...(a.lidos || [])]})),
    notifs: NOTIFS.map(([para, titulo, txt, link, data, hora, lida, papel], i) => ({id: 'n' + i, para, titulo, txt, link, data, hora, lida, papel: papel || null})),
    andamento: {}, presentes: [], chegou: {},
    pedidos: [
      {id: 'pd1', q: 'G1', tipo: 'Edição', por: 'renato', em: '2027-05-09', antes: 'Um triângulo retângulo tem catetos 6 e 8. Quanto mede a altura relativa à hipotenusa?', depois: 'Um triângulo retângulo tem catetos 6 cm e 8 cm. Quanto mede, em cm, a altura relativa à hipotenusa?', status: 'pendente'},
      {id: 'pd2', q: 'C1', tipo: 'Remoção', por: 'dalva', em: '2027-05-08', antes: 'Quantos anagramas tem a palavra PETI?', depois: '', motivo: 'A questão já foi usada em três listas.', status: 'pendente'},
    ],
    log: [
      {em: '2027-05-11', hora: '09:10', por: 'paulo', cat: 'Mensagens', txt: 'Enviou a mensagem "Sábado tem simulado presencial" para PETI 3 Regular'},
      {em: '2027-05-10', hora: '17:05', por: 'sonia', cat: 'Visualizar como', txt: 'Viu o site como Lucas Andrade por 6 minutos'},
      {em: '2027-05-10', hora: '11:20', por: 'sonia', cat: 'Pessoas', txt: 'Alterou o telefone de Enzo Barros'},
      {em: '2027-05-09', hora: '14:00', por: 'renato', cat: 'Questões', txt: 'Pediu a edição de uma questão de Geometria'},
      {em: '2027-05-06', hora: '11:00', por: 'renato', cat: 'Avaliações', txt: 'Liberou as notas do Simulado 1 · Teoria dos Números'},
      {em: '2027-04-29', hora: '10:40', por: 'paulo', cat: 'Ficha', txt: 'Consultou a ficha de Bruna Tavares'},
    ],
  };
}
