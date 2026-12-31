'use strict';
const { describe, test } = require('node:test');
const { abrir, conferir, iniciarForca, iniciarIntervalo, semana, SEG, MIN } = require('./base.js');

/* Os valores deste arquivo são os combinados para o treino, escritos à mão de propósito.
   Mudou um tempo do app porque quis? Atualize aqui também. Não mudou? Então o app quebrou. */

describe('Tempos: aquecimento e descanso', () => {
  test('aquecimento: 6 etapas de 60 s e entrada sozinho no treino', () => {
    const app = iniciarForca(abrir(), 'u1');
    const { floor, shoulders, catcow } = Object.fromEntries(['floor', 'shoulders', 'catcow'].map(i => [i, app.nome(i)]));
    const etapas = ['Corda leve', shoulders, catcow, 'Pull-apart leve', floor + ' sem anilhas', floor + ': aproximação'];
    etapas.forEach((nome, i) => {
      const tela = `Superior A: aquecimento ${i + 1} de 6 (${nome})`;
      conferir(`Aquecimento aos ${i * 60} s`, [app.situacao(), app.segundos()], [tela, 360 - i * 60]);
      app.avancar(59 * SEG);
      conferir(`Aquecimento aos ${i * 60 + 59} s`, [app.situacao(), app.segundos()], [tela, 301 - i * 60]);
      app.avancar(SEG);
    });
    conferir('Fim do aquecimento, aos 360 s', app.situacao(), `Superior A: ${floor}, série 1 de 4`);
  });

  test('aquecimento: +30 s logo após a troca de etapa não volta à anterior', () => {
    const app = iniciarForca(abrir(), 'u1');
    app.avancar(61 * SEG).clicar('#add').avancar(SEG);
    conferir('Etapa do aquecimento aos 62 s, depois de +30 s', app.situacao(), `Superior A: aquecimento 2 de 6 (${app.nome('shoulders')})`);
    conferir('Tempo restante do aquecimento aos 62 s, depois de +30 s', app.segundos(), 328);
    app.avancar(327 * SEG);
    conferir('Aquecimento com +30 s, aos 389 s', app.situacao(), `Superior A: aquecimento 6 de 6 (${app.nome('floor')}: aproximação)`);
    app.avancar(SEG);
    conferir('Aquecimento com +30 s, aos 390 s', app.situacao(), `Superior A: ${app.nome('floor')}, série 1 de 4`);
  });

  /* [exercício, séries, descanso] na semana 2 */
  const TREINOS = {
    u1: [['floor', 4, 90], ['srow', 3, 90], ['press', 3, 90], ['row1', 3, 75], ['curl', 2, 75], ['tri', 2, 75], ['lraise', 2, 60]],
    l1: [['goblet', 3, 120], ['rdl', 4, 105], ['bulg', 3, 90], ['calf', 3, 60], ['plank', 3, 60]],
    u2: [['bbrow', 3, 90], ['pushup', 4, 90], ['bpd', 3, 90], ['pullover', 2, 90], ['lraise', 2, 75], ['facepull', 2, 75], ['curl', 2, 75], ['tri', 2, 75]],
    l2: [['swing', 3, 90], ['lunge', 3, 105], ['gbridge', 3, 90], ['calf', 3, 60], ['deadbug', 3, 60], ['sidep', 2, 45]],
    t1: [['goblet', 3, 120], ['floor', 3, 90], ['srow', 3, 90], ['rdl', 4, 105], ['press', 2, 90], ['calf', 3, 60], ['plank', 3, 60]],
    t2: [['bbrow', 3, 90], ['pushup', 3, 90], ['facepull', 3, 90], ['press', 3, 90], ['lunge', 2, 90], ['curl', 3, 75], ['tri', 3, 75], ['sidep', 2, 45]],
    t3: [['swing', 3, 90], ['bulg', 3, 90], ['floor', 3, 90], ['row1', 3, 75], ['lraise', 2, 75], ['bpd', 2, 75], ['deadbug', 2, 45]],
  };
  test('descansos e séries dos sete treinos', () => {
    const app = abrir(), { W, exList } = app.interno;
    conferir('Treinos de força existentes', Object.keys(W), Object.keys(TREINOS));
    for (const [k, esperado] of Object.entries(TREINOS)) {
      const lista = exList(k);
      conferir(`${W[k].n}, exercícios`, lista.map(e => e.n), esperado.map(([id]) => app.nome(id)));
      esperado.forEach(([id, series, descanso], i) => {
        conferir(`${W[k].n}, ${app.nome(id)}, séries`, lista[i].sets, series);
        conferir(`${W[k].n}, ${app.nome(id)}, descanso em segundos`, lista[i].rest, descanso);
      });
    }
  });

  test('descanso: o treino inteiro anda sozinho, com troca rápida de 20 s e 60 s a mais para trocar anilhas', () => {
    /* [descanso em segundos, exercício seguinte, série] depois de cada série do Superior A */
    const ROTEIRO = [
      [20, 'srow', '1 de 3'], [90, 'floor', '2 de 4'], [20, 'srow', '2 de 3'], [90, 'floor', '3 de 4'], [20, 'srow', '3 de 3'], [90, 'floor', '4 de 4'],
      [150, 'press', '1 de 3'], [90, 'press', '2 de 3'], [90, 'press', '3 de 3'],
      [150, 'row1', '1 de 3'], [75, 'row1', '2 de 3'], [75, 'row1', '3 de 3'],
      [135, 'curl', '1 de 2'], [20, 'tri', '1 de 2'], [75, 'curl', '2 de 2'], [20, 'tri', '2 de 2'],
      [135, 'lraise', '1 de 2'], [60, 'lraise', '2 de 2'],
    ];
    const app = iniciarForca(abrir(), 'u1');
    app.avancar(SEG).clicar('#skip');
    for (const [descanso, id, serie] of ROTEIRO) {
      const rotulo = descanso === 20 ? 'troca rápida' : 'descanso', onde = `Superior A, ${rotulo} antes de ${app.nome(id)}, série ${serie}`;
      app.avancar(SEG).clicar('#ok');
      conferir(`${onde}, em segundos`, app.segundos(), descanso);
      app.avancar((descanso - 1) * SEG);
      conferir(`${onde}, 1 s antes do fim`, app.situacao(), `Superior A: ${rotulo} antes de ${app.nome(id)}, série ${serie}`);
      app.avancar(SEG);
      conferir(`${onde}, no fim`, app.situacao(), `Superior A: ${app.nome(id)}, série ${serie}`);
    }
    app.avancar(SEG).clicar('#ok');
    conferir('Depois da última série', app.situacao(), 'tela "Superior A concluído"');
  });

  test('descanso: +30 s adia o fim em 30 s', () => {
    const app = iniciarForca(abrir(), 'l1');
    app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#ok').avancar(30 * SEG).clicar('#add').avancar(SEG);
    conferir('Tempo restante do descanso de 120 s, aos 31 s, com +30 s', app.segundos(), 119);
    app.avancar(118 * SEG);
    conferir('Descanso com +30 s, 1 s antes do fim', app.situacao(), `Inferior A: descanso antes de ${app.nome('goblet')}, série 2 de 3`);
    app.avancar(SEG);
    conferir('Descanso com +30 s, no fim', app.situacao(), `Inferior A: ${app.nome('goblet')}, série 2 de 3`);
  });
});

describe('Tempos: série com cronômetro', () => {
  /* chega ao exercício pulando os anteriores */
  const ate = (k, id) => {
    const app = iniciarForca(abrir(), k).avancar(SEG).clicar('#skip');
    for (let i = 0; app.ler('h2') !== app.nome(id) && i < 9; i++) app.avancar(SEG).clicar('#nxe');
    conferir(`Exercício alcançado no treino ${k}`, app.ler('h2'), app.nome(id));
    app.falas.length = 0;
    return app;
  };

  test('prancha lateral: 40 s, 5 s para trocar de lado e mais 40 s', () => {
    const app = ate('l2', 'sidep');
    let agora = 0;
    for (const [aos, mostrado, falas] of [
      [39, '1º lado 0:39', []],
      [40, '2º lado 0:00', ['Troque de lado']],
      [45, '2º lado 0:00', ['Troque de lado']],
      [46, '2º lado 0:01', ['Troque de lado']],
      [84, '2º lado 0:39', ['Troque de lado']],
      [85, '2º lado 0:40', ['Troque de lado', 'Tempo']],
    ]) {
      /* o cronômetro da tela pode atrasar um ciclo de 250 ms: olha meio segundo depois de cada marca */
      app.avancar((aos - agora) * SEG + (agora ? 0 : 500)); agora = aos;
      conferir(`${app.nome('sidep')}, cronômetro da troca de lado aos ${aos} s`, app.ler('#hd'), mostrado);
      conferir(`${app.nome('sidep')}, avisos falados até ${aos} s`, app.falas, falas);
    }
  });

  test('prancha: avisa aos 45 s e continua contando na mesma série', () => {
    const app = ate('l1', 'plank');
    app.avancar(44.5 * SEG);
    conferir(`${app.nome('plank')}, avisos falados até 44 s`, app.falas, []);
    app.avancar(SEG);
    conferir(`${app.nome('plank')}, avisos falados até 45 s`, app.falas, ['Tempo']);
    app.avancar(10 * SEG);
    conferir(`${app.nome('plank')}, cronômetro aos 55 s`, app.ler('#hd'), '0:55');
  });
});

/* etapas esperadas: [identificação, segundos] */
const um = (id, s) => [[id, s]];
const lados = (id, s) => [[id + ' · Lado direito', s], [id + ' · Troque de lado', 5], [id + ' · Lado esquerdo', s]];
const corda = ([blocos, s, descanso, rapido]) => Array.from({ length: blocos }, (_, i) => [
  [`Corda · Bloco ${i + 1} de ${blocos}`, s], ...(rapido ? [['Corda · Ritmo rápido!', rapido]] : []), ...(i < blocos - 1 ? [['Descanso', descanso]] : []),
]).flat();
const ALONGAMENTO = [...um('walllat', 60), ...lados('quadst', 40), ...um('child', 45), ...lados('openbook', 55), ...lados('legup', 60)];
const shadow = ([rounds, s], blocos) => [
  ...um('rope', 60), ...um('shoulders', 45), ...lados('legswing', 30), ...um('hips', 45), ...um('cossack', 60),
  ...Array.from({ length: rounds }, (_, i) => [['Descanso', i ? 60 : 30], [`Shadow boxing · Round ${i + 1} de ${rounds}`, s]]).flat(),
  ['Descanso', 60], ...corda(blocos), ...ALONGAMENTO,
];
const FIXAS = {
  mob: [...lados('thread', 45), ...lados('hipcirc', 45), ...um('downdog', 60), ...um('hugs', 60), ...um('turns', 60), ...lados('kneewall', 40), ...um('revlunge', 70), ...lados('hipopen', 45)],
  along: ALONGAMENTO,
  flex: [...um('catcow', 60), ...lados('hams', 120), ...lados('hipflex', 90), ...um('adduct', 180), ...lados('fig4', 60), ...lados('calfw', 60), ...um('pec', 60)],
};
/* por semana: blocos de corda e, no Corda e shadow, os rounds e os blocos. [quantidade, segundos, descanso, final rápido]
   Nos blocos com final rápido, os segundos já vêm sem ele. Depois da 12, o ciclo volta à 5. */
const SEMANAS = {
  1: { fase: 'fase 1', corda: [6, 60, 60], rounds: [4, 120], blocos: [3, 60, 60] },
  2: { fase: 'fase 1', corda: [8, 60, 60], rounds: [4, 120], blocos: [4, 60, 60] },
  3: { fase: 'fase 1', corda: [8, 60, 45], rounds: [4, 120], blocos: [4, 60, 45] },
  4: { fase: 'semana leve', corda: [4, 60, 60], rounds: [3, 120], blocos: [2, 60, 60] },
  5: { fase: 'fase 2', corda: [6, 90, 60], rounds: [4, 180], blocos: [3, 90, 60] },
  6: { fase: 'fase 2', corda: [5, 120, 60], rounds: [4, 180], blocos: [3, 120, 60] },
  7: { fase: 'fase 2', corda: [6, 120, 60], rounds: [4, 180], blocos: [3, 120, 60] },
  8: { fase: 'semana leve', corda: [4, 90, 60], rounds: [3, 120], blocos: [2, 90, 60] },
  9: { fase: 'fase 3', corda: [4, 180, 60], rounds: [5, 180], blocos: [2, 180, 60] },
  10: { fase: 'fase 3', corda: [5, 180, 60], rounds: [5, 180], blocos: [3, 180, 60] },
  11: { fase: 'fase 3', corda: [4, 150, 60, 30], rounds: [5, 180], blocos: [2, 150, 60, 30] },
  12: { fase: 'semana leve', corda: [3, 120, 60], rounds: [3, 120], blocos: [2, 120, 60] },
  13: { fase: 'fase 2', corda: [6, 90, 60], rounds: [4, 180], blocos: [3, 90, 60] },
};
const esperadas = (k, n) => FIXAS[k] || (k === 'corda' ? corda(SEMANAS[n].corda) : shadow(SEMANAS[n].rounds, SEMANAS[n].blocos));
/* troca a identificação do exercício pelo nome que aparece na tela */
const naTela = (app, rotulo) => rotulo.replace(/^[a-z]\w*/, id => app.nome(id));

describe('Tempos: sequências de intervalo', () => {
  /* a semana 11 tem todas as variações: rounds mais longos e final rápido na corda */
  for (const [k, titulo] of [['corda', 'Corda'], ['sab', 'Corda e shadow'], ['mob', 'Mobilidade'], ['along', 'Alongamento'], ['flex', 'Flexibilidade']]) {
    test(`${titulo}: da primeira etapa à conclusão, com o relógio andando`, () => {
      const app = abrir({ agora: semana(11) }), nome = app.interno.SEQ[k].n, etapas = [['Prepare-se', 10], ...esperadas(k, 11)];
      iniciarIntervalo(app, k);
      etapas.forEach(([rotulo, s], i) => {
        const tela = `${nome}: ${naTela(app, rotulo)}`, onde = `${nome}, etapa ${i + 1} de ${etapas.length}`;
        conferir(onde, app.situacao(), tela);
        conferir(`${onde} (${naTela(app, rotulo)}), duração em segundos`, app.segundos(), s);
        app.avancar((s - 1) * SEG);
        conferir(`${onde}, 1 s antes do fim`, [app.situacao(), app.segundos()], [tela, 1]);
        app.avancar(SEG);
      });
      conferir(`${nome}, depois da última etapa`, app.situacao(), `tela "${nome} concluído"`);
    });
  }

  for (const [k, titulo] of [['corda', 'Corda'], ['sab', 'Corda e shadow']]) {
    test(`${titulo}: etapas de cada semana do programa`, () => {
      for (const [n, { fase }] of Object.entries(SEMANAS)) {
        const app = abrir({ agora: semana(+n) }), { SEQ } = app.interno, onde = `${SEQ[k].n}, semana ${n} (${fase})`;
        const etapas = SEQ[k].seg().map(c => [c.l === c.g ? c.g : `${c.g} · ${c.t || c.l}`, c.s]);
        const previstas = esperadas(k, n);
        conferir(`${onde}, etapas`, etapas.map(e => e[0]), previstas.map(e => naTela(app, e[0])));
        previstas.forEach(([rotulo, s], i) => conferir(`${onde}, etapa ${i + 1} (${naTela(app, rotulo)}), em segundos`, etapas[i][1], s));
      }
    });
  }

  test('pausa: o tempo restante não muda e volta a cair ao continuar', () => {
    const app = iniciarIntervalo(abrir(), 'mob').avancar(20 * SEG).clicar('#pp');
    const etapa = `Mobilidade: ${app.nome('thread')} · Lado direito`;
    conferir('Início da pausa', [app.situacao(), app.segundos()], [`${etapa} (pausado)`, 35]);
    app.avancar(MIN);
    conferir('Depois de 60 s em pausa', [app.situacao(), app.segundos()], [`${etapa} (pausado)`, 35]);
    app.clicar('#pp');
    conferir('Ao continuar depois da pausa', [app.situacao(), app.segundos()], [etapa, 35]);
    app.avancar(10 * SEG);
    conferir('10 s depois de continuar da pausa', [app.situacao(), app.segundos()], [etapa, 25]);
  });
});
