'use strict';
const { describe, test } = require('node:test');
const { AssertionError } = require('node:assert');
const { abrir, conferir, iniciarForca, semana, SEG } = require('./base.js');

/* As listas vêm do próprio app: exercício ou etapa nova entra aqui sem editar os testes. */

/* mostra todos os problemas de uma vez, um por linha */
function semProblemas(oque, problemas) {
  if (!problemas.length) return;
  const mais = problemas.length > 12 ? `\n  … e mais ${problemas.length - 12}` : '';
  throw new AssertionError({ message: `${oque}:\n  ${problemas.slice(0, 12).join('\n  ')}${mais}`, operator: 'semProblemas', stackStartFn: semProblemas });
}
const preenchida = (nome, lista) => { if (!lista.length) throw new Error(`Nenhum item para conferir em: ${nome}. O teste passaria sem olhar nada.`); return lista; };
/* todas as etapas das sequências, em cada semana do ciclo, e do aquecimento dos treinos */
function etapas() {
  const lista = [];
  for (let n = 1; n <= 12; n++) {
    const { SEQ } = abrir({ agora: semana(n) }).interno;
    for (const k in SEQ) preenchida(SEQ[k].n, SEQ[k].seg()).forEach((c, i) => lista.push({ onde: `${SEQ[k].n}, semana ${n}, etapa ${i + 1} (${c.l})`, a: c.a, flip: c.flip }));
  }
  const { W, EX, warmList } = abrir().interno;
  for (const k of preenchida('treinos de força', Object.keys(W))) warmList(k).forEach(([id, nome], i) => lista.push({ onde: `${W[k].n}, aquecimento ${i + 1} (${nome || EX[id].n})`, a: EX[id].a }));
  return lista;
}

/* instantes do movimento: começo, meio e fim de cada parada e 40 pontos em cada passagem, com as divisas entre os quadros */
function instantes(a) {
  const lista = [];
  let t = 0;
  a.f.forEach(([, parada, passagem], i) => {
    for (const u of [0, .5, .999]) if (parada) lista.push([t + parada * u, `quadro ${i + 1}, parado`]);
    t += parada;
    for (let j = 0; j <= 40 && passagem; j++) lista.push([t + passagem * Math.min(j / 40, .9999), `quadro ${i + 1}, ${Math.round(j * 2.5)}% da passagem`]);
    t += passagem;
  });
  /* a corda gira em um ritmo próprio, fora do ciclo da pose: 5 s cobrem 8 voltas */
  if (a.pr.rope) for (let s = 0; s < 5; s += .01) lista.push([s, 'giro da corda']);
  return lista;
}
/* desenha a figura pelo caminho do app até o canvas e devolve os momentos com número inválido */
function percorrer(app, fig, nome) {
  const { draw, poseAt } = app.interno, reg = app.canvas, problemas = [];
  for (const [t, momento] of preenchida(`movimento de ${nome}`, instantes(fig.a))) {
    reg.invalidos.length = 0; reg.pinturas = 0; fig.n = 0;
    draw(fig, poseAt(fig.a, t), t);
    if (reg.invalidos.length) problemas.push(`${nome}, aos ${t.toFixed(2)} s (${momento}): esperado número finito, encontrado ${reg.invalidos[0]}`);
    else if (reg.pinturas < 20) problemas.push(`${nome}, aos ${t.toFixed(2)} s (${momento}): esperado o boneco inteiro, encontrado só ${reg.pinturas} pinturas`);
  }
  return problemas;
}
/* cenário e enquadramento, que vão direto no HTML da figura */
function cenario(svg, nome) {
  const problemas = [];
  (function olhar(e) {
    for (const [k, v] of Object.entries(e.attrs)) if (['viewBox', 'd', 'transform'].includes(k) && /NaN|undefined|null|Infinity/.test(v)) problemas.push(`${nome}, cenário parado (<${e.tag}> ${k}): esperado números finitos, encontrado "${v.slice(0, 80)}"`);
    e.elementos().forEach(olhar);
  })(svg);
  return problemas;
}

describe('Desenhos', () => {
  test('todo exercício da biblioteca aparece com desenho', () => {
    const app = abrir().clicar('#lib'), { EX } = app.interno, problemas = [];
    for (const id of preenchida('biblioteca', Object.keys(EX))) {
      const b = app.$('#x-' + id);
      if (!b) problemas.push(`${EX[id].n} (${id}): esperado um botão na biblioteca, encontrado nenhum`);
      else if (!b.querySelector('svg.fig')) problemas.push(`${EX[id].n} (${id}): esperado um desenho, encontrado "${b.querySelector('.figw').textContent}"`);
    }
    semProblemas('Exercício da biblioteca sem desenho', problemas);
    conferir('Erros no console ao abrir o app', app.erros, []);
  });

  test('toda etapa das sequências e dos aquecimentos tem desenho', () => {
    const { ANIM } = abrir().interno;
    semProblemas('Etapa sem desenho', etapas().filter(e => !ANIM[e.a]).map(e => `${e.onde}: esperado o desenho "${e.a}", encontrado "Sem desenho"`));
  });

  test('coordenadas válidas em todo o movimento, nos dois ângulos', () => {
    const problemas = [];
    const app = abrir(), { EX, ANIM, detail, library } = app.interno;
    for (const id of preenchida('biblioteca', Object.keys(EX))) {
      if (!ANIM[EX[id].a]) continue; /* já acusado no teste da biblioteca */
      app.rodar(`mostrar ${EX[id].n}`, () => detail(id, () => library(id)));
      for (const angulo of ['', ', outro ângulo']) {
        if (angulo) app.clicar('#ang');
        const nome = `${EX[id].n} (${id})${angulo}`, figs = app.interno.FIGS;
        conferir(`${nome}, figuras animadas na tela`, figs.length, 1);
        problemas.push(...cenario(app.$('svg.fig'), nome), ...percorrer(app, figs[0], nome));
      }
    }
    semProblemas('Coordenada inválida no desenho', problemas);
  });

  test('coordenadas válidas nas etapas com o lado espelhado', () => {
    const app = abrir(), { ANIM, figSVG, initFigs } = app.interno, problemas = [];
    const espelhadas = new Set(etapas().filter(e => e.flip && ANIM[e.a]).map(e => e.a));
    for (const a of preenchida('etapas espelhadas', [...espelhadas])) {
      app.rodar(`espelhar ${a}`, () => { app.raiz.innerHTML = figSVG(a, 'live', 1); initFigs(app.raiz); });
      const fig = app.interno.FIGS[0], nome = `Desenho "${a}" espelhado`;
      conferir(`${nome}, marca de espelhado`, fig.flip, true);
      problemas.push(...cenario(app.$('svg.fig'), nome), ...percorrer(app, fig, nome));
    }
    semProblemas('Coordenada inválida no desenho', problemas);
  });

  test('a animação anda com o relógio na tela do treino', () => {
    const app = iniciarForca(abrir({ quadroMs: 1000 / 60 }), 'l1').avancar(SEG).clicar('#skip'), quadros = app.interno.ANIM.goblet.f;
    app.avancar(300);
    conferir(`${app.nome('goblet')}, legenda no começo do movimento`, app.ler('.cap'), quadros[0][3]);
    app.avancar((quadros[0][1] + quadros[0][2]) * SEG);
    conferir(`${app.nome('goblet')}, legenda na segunda parte do movimento`, app.ler('.cap'), quadros[1][3]);
  });
});
