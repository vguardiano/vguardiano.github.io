/* Olimpo · protótipo 7 · dados novos, que o modelo 6 não tinha. Ficam aqui, num lugar só, porque
   várias áreas usam os mesmos (a dúvida que o aluno manda é a que o monitor responde).
   Tudo fictício. Quem precisar de mais dados acrescenta no próprio arquivo de telas com EXTRAS.push. */

EXTRAS.push(s => {
  /* Regras do ano letivo (a coordenação e a administração ajustam). */
  s.config = {
    freqMin: 75, prazoJustificarDias: 7, notaMin: 6, pesoLista: 1, pesoSimulado: 2,
    programa: 'PETI 2027', instituicao: 'Núcleo de Ensino e Seleção (NES)', email: 'contato@exemplo.com',
    avisosEmail: {nota: true, prova: true, falta: true, mensagem: true}, resumoSemanal: true,
    anoIni: '2027-02-15', anoFim: '2027-10-22', recesso: ['2027-07-05', '2027-07-30'],
  };
  s.feriados = [
    {data: '2027-03-26', nome: 'Sexta-feira Santa'}, {data: '2027-04-21', nome: 'Tiradentes'}, {data: '2027-06-03', nome: 'Corpus Christi'},
    {data: '2027-06-24', nome: 'São João'}, {data: '2027-09-07', nome: 'Independência'}, {data: '2027-09-16', nome: 'Emancipação de Alagoas'},
  ];

  /* Dúvidas que os alunos mandam ao professor e ao monitor da disciplina (o "tirar dúvida"). */
  s.duvidas = [
    {id: 'd1', aluno: 'lucas', of: 'alg', av: 'alg-l3', q: 'A3', titulo: 'Na questão 3, posso dividir os dois lados por x?', txt: 'Na inequação x² − 5x + 6 < 0, eu dividi por x e o sinal mudou. Posso fazer isso?', em: '2027-05-10', hora: '21:04', status: 'respondida', lidaAluno: false,
      respostas: [{por: 'julia', em: '2027-05-11', hora: '08:30', txt: 'Não pode: x pode ser negativo, e aí o sinal da desigualdade vira. Fatore em (x − 2)(x − 3) e estude o sinal de cada fator.'}]},
    {id: 'd2', aluno: 'mateus', of: 'alg', av: 'alg-l3', q: 'A5', titulo: 'Testar com números prova a desigualdade?', txt: 'Testei com a = 1, b = 2 e com a = 3, b = −1 e deu certo. Isso já vale como prova?', em: '2027-05-11', hora: '10:12', status: 'aberta', respostas: []},
    {id: 'd3', aluno: 'clara', of: 'com', av: 'com-l3', q: 'C3', titulo: 'Quem são os pombos na questão 3?', txt: 'Não entendi o que seriam as casas e os pombos nesse problema.', em: '2027-05-11', hora: '11:40', status: 'aberta', respostas: []},
    {id: 'd4', aluno: 'bruna', of: 'geo', aula: 'geo-12-1', titulo: 'Não entendi a potência de ponto', txt: 'Perdi a aula de segunda. Tem algum vídeo para eu ver antes da próxima?', em: '2027-05-09', hora: '19:55', status: 'aberta', respostas: []},
    {id: 'd5', aluno: 'lucas', of: 'tn', titulo: 'Material extra de congruências', txt: 'Professor, tem alguma lista a mais para treinar congruências antes da Lista 2?', em: '2027-05-03', hora: '17:20', status: 'resolvida', lidaAluno: true,
      respostas: [{por: 'renato', em: '2027-05-04', hora: '09:00', txt: 'Coloquei uma lista extra no mural da disciplina. Comece pelos problemas 1 a 5.'}]},
  ];

  /* Olimpíadas: inscrição, autorização do responsável, local e resultado. */
  s.olimpiadas = [
    {id: 'obmep', nome: 'OBMEP 2027 · 1ª fase', data: '2027-06-01', hora: '14:30', inscricaoAte: '2027-05-14', local: 'Escola de cada aluno', trilhas: ['p3r', 'p3a', 'p2r', 'p2a'], autorizacao: true, inscritos: {lucas: {em: '2027-04-20', autorizado: true}, julia: {em: '2027-04-21', autorizado: true}, bruna: {em: '2027-05-02', autorizado: false}, diego: {em: '2027-04-25', autorizado: true}}, resultado: null, desc: 'Prova objetiva de 20 questões, 2h30. Leve lápis, borracha e caneta preta.'},
    {id: 'oba', nome: 'Olimpíada Alagoana de Matemática', data: '2027-06-19', hora: '08:00', inscricaoAte: '2027-05-28', local: 'Campus A. C. Simões, Bloco 3', trilhas: ['p3r', 'p3a', 'p2r', 'p2a', 'pre'], autorizacao: true, inscritos: {ana: {em: '2027-05-05', autorizado: true}}, resultado: null, desc: 'Prova discursiva com 6 problemas, 4h. A coordenação organiza o transporte de quem pedir.'},
    {id: 'simulado-obm', nome: 'Simulado presencial OBM', data: '2027-05-15', hora: '08:00', inscricaoAte: '2027-05-12', local: 'Campus A. C. Simões, Bloco 3', trilhas: ['p3r'], autorizacao: false, inscritos: {lucas: {em: '2027-05-04'}, pedro: {em: '2027-05-04'}, marina: {em: '2027-05-05'}}, resultado: null, desc: 'Treino com prova antiga, na mesma duração da prova de verdade.'},
    {id: 'canguru', nome: 'Canguru de Matemática 2027', data: '2027-03-18', hora: '09:00', inscricaoAte: '2027-02-26', local: 'Escola de cada aluno', trilhas: ['p3r', 'p2r', 'pre'], autorizacao: false, inscritos: {lucas: {em: '2027-02-20'}, ravi: {em: '2027-02-21'}, alice: {em: '2027-02-22'}}, resultado: {lucas: 'Medalha de bronze', ravi: 'Menção honrosa', alice: 'Participação'}, desc: ''},
  ];

  /* Acompanhamento pela coordenação: alunos em risco, com plano, contatos e retorno marcado.
     O que é sigiloso (o encaminhamento ao apoio psicológico) só a coordenação da trilha e o admin veem. */
  s.casos = [
    {id: 'k1', aluno: 'bruna', aberto: '2027-04-29', por: 'paulo', motivo: 'Frequência baixa em Álgebra e Geometria', status: 'acompanhando', retorno: '2027-05-11', sigiloso: false,
      plano: ['Ligar para a família toda sexta até o fim de maio', 'Monitora manda o resumo das aulas perdidas', 'Rever a frequência em 31/05'],
      contatos: [{em: '2027-04-29', por: 'paulo', via: 'Telefone', com: 'Mãe (Adriana Tavares)', txt: 'A internet da casa ficou fora por duas semanas. Já voltou. Combinamos acompanhar de perto.'}, {em: '2027-05-07', por: 'paulo', via: 'WhatsApp', com: 'Bruna', txt: 'Mandou o protocolo da operadora. Vai justificar a falta de 06/05.'}]},
    {id: 'k2', aluno: 'nina', aberto: '2027-05-03', por: 'marta', motivo: 'Faltas seguidas e notas caindo', status: 'acompanhando', retorno: '2027-05-14', sigiloso: true, encaminhada: {para: 'Apoio psicológico do NES', em: '2027-05-05', obs: 'A família autorizou. Primeira conversa marcada.'},
      plano: ['Conversa com a família', 'Encaminhar ao apoio psicológico', 'Combinar prazos especiais com os professores'],
      contatos: [{em: '2027-05-03', por: 'marta', via: 'Reunião on-line', com: 'Pai e Nina', txt: 'Relataram ansiedade antes dos simulados.'}]},
    {id: 'k3', aluno: 'danilo', aberto: '2027-04-12', por: 'marta', motivo: 'Frequência baixa', status: 'encerrado', retorno: '2027-04-30', sigiloso: false, encerrado: {em: '2027-04-30', txt: 'Voltou a frequentar todas as aulas.'}, plano: ['Ligar para a família'], contatos: [{em: '2027-04-12', por: 'marta', via: 'Telefone', com: 'Mãe', txt: 'Estava trabalhando à tarde. Mudou o turno.'}]},
  ];

  /* Substituições: quando o professor não pode dar a aula. */
  s.substituicoes = [
    {id: 's1', aula: 'geo-14-1', trilha: 'p3r', pedidoPor: 'paulo', motivo: 'Banca de mestrado no mesmo horário', status: 'aberta', em: '2027-05-10', quem: null},
    {id: 's2', aula: 'alg-11-1', trilha: 'p3r', pedidoPor: 'helena', motivo: 'Congresso', status: 'resolvida', em: '2027-04-20', quem: 'renato'},
  ];

  /* Materiais que o aluno já viu (para o "já vi" e para o professor saber quem leu). */
  s.vistos = {lucas: ['alg-13-1', 'com-12-1', 'tn-12-2']};

  /* Plantão de dúvidas da monitoria (encontros síncronos fora da aula). */
  s.plantoes = [
    {id: 'pl1', of: 'alg', por: 'julia', data: '2027-05-13', ini: '18:00', fim: '19:00', link: 'https://meet.google.com/abc-defg-hij', tema: 'Lista 3: inequações', inscritos: ['lucas', 'mateus', 'bruna']},
    {id: 'pl2', of: 'com', por: 'caio', data: '2027-05-12', ini: '18:00', fim: '19:00', link: 'https://meet.google.com/abc-defg-hij', tema: 'Casa dos pombos', inscritos: ['clara']},
    {id: 'pl3', of: 'tn', por: 'caio', data: '2027-05-06', ini: '18:00', fim: '19:00', link: 'https://meet.google.com/abc-defg-hij', tema: 'Simulado 1', inscritos: ['lucas', 'rafael'], presentes: ['lucas']},
  ];

  /* Certificados de quem terminou uma trilha. */
  s.certificados = [
    {id: 'ct1', aluno: 'lucas', trilha: 'ver', em: '2027-02-01', horas: 24, freq: 100, codigo: 'NES-VER27-0142'},
    {id: 'ct2', aluno: 'ana', trilha: 'ver', em: '2027-02-01', horas: 24, freq: 92, codigo: 'NES-VER27-0143'},
    {id: 'ct3', aluno: 'julia', trilha: 'ver', em: '2027-02-01', horas: 24, freq: 96, codigo: 'NES-VER27-0144'},
  ];

  /* Contato com as famílias: mensagens e reuniões com os responsáveis. */
  s.familias = [
    {id: 'fm1', trilha: 'p3r', titulo: 'Reunião de pais do 1º bimestre', tipo: 'Reunião', data: '2027-05-22', hora: '10:00', local: 'On-line (link no e-mail)', por: 'paulo', enviada: '2027-05-08', confirmados: ['lucas', 'ana', 'pedro', 'marina', 'diego']},
    {id: 'fm2', trilha: 'p3r', titulo: 'Boletim do 1º bimestre disponível', tipo: 'Mensagem', data: '2027-04-30', hora: '18:00', por: 'paulo', enviada: '2027-04-30', confirmados: []},
  ];

  /* Preferências de cada pessoa (avisos por e-mail, tamanho do texto). */
  s.preferencias = {lucas: {emailNota: true, emailProva: true, emailFalta: true, lembreteAula: 30}};

  /* Anotações dos professores sobre a turma (só a equipe vê). */
  s.anotacoes = [
    {id: 'an1', of: 'alg', aluno: 'mateus', por: 'helena', em: '2027-05-06', txt: 'Participa muito, mas pula etapas. Pedir que escreva a justificativa.'},
    {id: 'an2', of: 'alg', aluno: 'bruna', por: 'julia', em: '2027-05-07', txt: 'Mandei o resumo das aulas 11 e 12. Ela respondeu que leu.'},
  ];

  /* Pedidos de prazo especial (sabatistas e quem tem condição especial). */
  s.prazos = [
    {id: 'pz1', aluno: 'ana', av: 'geo-s2', motivo: 'Sabatista: o simulado é numa quinta à noite, mas cai no pôr do sol de sexta na reposição.', ini: '2027-05-23T08:00', fim: '2027-05-23T10:00', por: 'paulo'},
    {id: 'pz2', aluno: 'joao', av: 'geo-s2', motivo: 'Tempo extra de 50% (laudo entregue).', ini: '2027-05-20T16:00', fim: '2027-05-20T19:00', por: 'paulo'},
  ];
});
