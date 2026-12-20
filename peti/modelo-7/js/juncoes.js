/* Olimpo · protótipo 7 · telas "juntas": pares que a equipe usa na mesma tarefa dividem a mesma faixa de abas.
   Cada tela continua com o seu endereço, mas a pessoa vê uma seção só, com duas abas.
   Frequência + Justificativas · Notas + Relatórios · Mensagens + Contato com as famílias. */
const PARES = {
  turma: [['frequencia', 'Frequência'], ['justificativas', 'Justificativas', () => justsPendentes(minhasOfertas()).length]],
  notas: [['notas', 'Notas'], ['relatorios', 'Relatórios']],
  mensagens: [['mensagens', 'Mensagens aos alunos'], ['familias', 'Contato com as famílias']],
};
const parAbas = (grupo, ativa) => `<nav class="abas abas-par" aria-label="Seções">${PARES[grupo].map(([r, t, n]) => { const c = n ? n() : 0; return `<a href="#/${r}" ${r === ativa ? 'aria-current="page"' : ''}>${t}${c ? ` <span class="contagem">${c}</span>` : ''}</a>`; }).join('')}</nav>`;
for (const [grupo, itens] of Object.entries(PARES)) for (const [rota] of itens) for (const k of Object.keys(TELAS).filter(k => k.split('/')[1] === rota)) {
  const t = TELAS[k], original = t.html;
  if (!PARES[grupo].every(([r]) => TELAS[`${k.split('/')[0]}/${r}`])) continue;   // só junta se o papel tem as duas telas
  t.html = ps => { const h = original(ps); return h.includes('</header>') ? h.replace('</header>', `</header>${parAbas(grupo, rota)}`) : h; };
}
