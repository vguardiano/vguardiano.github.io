# Modelo 6 · curso em andamento

Protótipo do Olimpo com todos os papéis e um curso fictício na semana 13 de 36. Tudo o que você faz fica salvo só no seu navegador. Nada vai para um servidor. Pessoas, CPFs, telefones, endereços e escolas são inventados.

## Como abrir
- Dois cliques em `index.html`, ou `./ver.sh 6` na pasta `prototipos`.
- Comece por **Ver todas as telas** (`index.html#/mapa`): são 72 telas em miniatura, e cada uma abre no perfil certo.
- A faixa escura do alto troca de pessoa. **Recomeçar** volta tudo ao início.

## Um passeio de 5 minutos
1. **Aluno:** clique em "Li e entendi", entre na aula, faça a Lista 3 e veja o boletim. Em Faltas, justifique a de Geometria.
2. **Professor:** em Justificativas, aceite a do Lucas em Combinatória. A frequência vai de 73% para 80% e o alerta some.
3. **Professor:** em Provas e listas, crie uma prova, puxe questões do banco, use as setas e publique.
4. **Monitor:** corrija a fila da Lista 2 e libere as notas. Depois use **Trocar perfil** para virar aluno sem sair.
5. **Coordenação:** abra a ficha de Bruna Tavares e envie uma mensagem importante. Volte como aluno e veja o recado no alto.
6. **Administração:** escolha a coordenação do PETI 2 Avançado, que está sem ninguém.

## Arquivos
| Arquivo | O que tem |
|---|---|
| `estilo.css` | O padrão visual único: cores, botões, tabelas, pop-up, avisos |
| `js/dados.js` | O curso fictício |
| `js/nucleo.js` | Contas (frequência, médias), pendências por papel, pop-up (`janela`, `confirmar`) e aviso que some (`avisar`) |
| `js/telas-*.js` | As telas de cada papel |
| `js/mapa.js` | O mapa de telas e a notificação que chega sozinha |
| `vendor/` | Tailwind 3.4.17, guardado para funcionar sem internet |

## Quem vê cada pendência
| Papel | No alto do início |
|---|---|
| Aluno | Recado da coordenação, aula de agora, listas com prazo, falta para justificar |
| Monitor | Respostas para corrigir, notas prontas para liberar |
| Professor | Aula sem tema, aluno com frequência baixa, justificativas, prova incompleta, correções |
| Coordenação | Alunos em risco, justificativas, professor com aula sem tema, correção atrasada, sala sem link |
| Administração | Trilha sem coordenação, fichas incompletas, pedidos de questão, disciplina sem monitor |

## Onde o site usa a caixa genérica do navegador hoje
Todas devem virar o pop-up do modelo 6 (função `confirmar`). Levantado no código em 15/12/2026.

| Arquivo em `templates/` | Ação |
|---|---|
| `avaliacoes/_botao_gabarito.html` | Liberar e ocultar o gabarito |
| `avaliacoes/_botao_notas.html` | Gravar as notas |
| `avaliacoes/_lista_questoes_avaliacao.html` | Tirar questão da prova |
| `notas/recalcular.html` | Anular e desfazer a anulação |
| `mural/_confirmar.html` | Remover aviso (usado em `_aviso.html`) |
| `conteudo/enviar.html` | Remover material (usado em `_material.html`) |

Dez telas usam uma página inteira só para confirmar ou pedir o motivo, e podem virar pop-up: excluir trilha, disciplina, disciplina da trilha, horário, questão e avaliação; cancelar e reativar aula; confirmar importação; responder justificativa. Os avisos de "salvo" usam `messages` do Django no `base.html`: basta trocar o visual e o lugar.

## O que falta no site real para virar isto
| Mudança | Hoje | O que precisa |
|---|---|---|
| Ficha do aluno | O cadastro só tem nome, e-mail, sabatista e condição especial | Campos novos (CPF, nascimento, telefone, endereço, escola, responsável, emergência), tela nova e regra de quem vê |
| Trocar perfil | A tela `escolher-papel/` já existe, mas o menu não leva a ela | Um botão no topo |
| Justificativa | Administração e monitor respondem | Incluir professor e coordenação (muda o RF-19) |
| Comprovante da falta | Não existe | Campo de arquivo |
| Notificações | Feitas para a administração | Criar para os outros papéis |
| Recado importante com "Li e entendi" | O mural não guarda quem leu | Registro de leitura |
| Prova em página inteira | O código tem dois modos: questão por questão e PDF | Um terceiro modo |
| Disciplinas anteriores | As telas de prova do aluno exigem matrícula ativa | Telas só de leitura para matrículas encerradas |
| Comentário na correção | `Resposta` e `EntregaProva` guardam a nota, sem comentário | Campo de comentário |

## Diferenças em relação à especificação
Este protótipo propõe, mas não decide. Antes de virar código, estes pontos precisam entrar na `SPECIFICATION.md`:
- professor e coordenação respondem justificativas, e o monitor não (RF-19 diz administração ou monitor);
- dados pessoais novos de menores de idade: definir quem vê, por quanto tempo e com qual autorização (LGPD);
- lista com peso 1 e simulado com peso 2 são só exemplo.
