'use strict';
const { describe, test } = require('node:test');
const { abrir, conferir, iniciarForca, iniciarIntervalo, semana, SEG, MIN, HORA } = require('./base.js');

const SEM_CONTINUAR = 'início sem o botão Continuar';
const COM_CONTINUAR = n => `início com o botão "Continuar ${n}"`;
const registradas = app => app.interno.S.log;
/* sessões escritas à mão, com dados fictícios, no formato que o app grava em tv:sess */
const forca = (agora, o) => ({ kind: 'w', k: 'u1', i: -1, t0: agora - 20 * MIN, phase: 'f1', at: agora, p: 3, skip: [], set: 0, mode: 'go', end: agora, dur: 90, done: 3, log: { floor: [[12, 10], [12, 9]], srow: [[0, 15]] }, rep: 12, short: false, vol: { floor: 2, srow: 1 }, wi: 5, ...o });
const intervalo = (agora, o) => ({ kind: 'q', k: 'mob', i: 7, t0: agora, phase: 'f1', at: agora, step: 'downdog|Prancha e cachorro para baixo', left: 20, start: agora - 5 * MIN, prep: 10, ...o });

/* Superior A com quatro séries feitas, no descanso de 90 s antes da 3ª série do supino, que acabou de começar */
function noDescanso(agora = semana(2)) {
  const app = iniciarForca(abrir({ agora, dados: { 'carga:floor': 12 } }), 'u1');
  app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#rp').clicar('#rp').clicar('#ok');
  app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#ok');
  app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#rm').clicar('#ok');
  app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#ok');
  return app;
}
/* Superior A na semana 1 ou na versão curta: quatro séries feitas, na 1ª do desenvolvimento */
function noDesenvolvimento(app) {
  app.clicar('#start').avancar(SEG).clicar('#skip');
  for (let i = 0; i < 4; i++) app.avancar(SEG).clicar('#ok').avancar(SEG).clicar('#skip');
  return app;
}
const FEITAS = { floor: [[12, 10], [12, 9]], srow: [[0, 12], [0, 12]] };

describe('Retomada: a sessão volta na mesma etapa', () => {
  test('aquecimento: segue o relógio enquanto o app está fechado', () => {
    let app = iniciarForca(abrir(), 'u1');
    app = app.avancar(70 * SEG).fecharEReabrir(40 * SEG);
    conferir('Aquecimento reaberto aos 110 s', app.situacao(), `Superior A: aquecimento 2 de 6 (${app.nome('shoulders')})`);
    conferir('Tempo restante do aquecimento aos 110 s', app.segundos(), 250);
    app.avancar(10 * SEG);
    conferir('Aquecimento 10 s depois de reabrir', app.situacao(), `Superior A: aquecimento 3 de 6 (${app.nome('catcow')})`);
    app = app.fecharEReabrir(5 * MIN);
    conferir('Aquecimento que acabou com o app fechado', app.situacao(), `Superior A: ${app.nome('floor')}, série 1 de 4`);
  });

  test('aquecimento com +30 s: não volta à etapa anterior ao reabrir', () => {
    const app = iniciarForca(abrir(), 'u1').avancar(61 * SEG).clicar('#add').fecharEReabrir(5 * SEG);
    conferir('Aquecimento com +30 s, reaberto aos 66 s', app.situacao(), `Superior A: aquecimento 2 de 6 (${app.nome('shoulders')})`);
  });

  test('série: volta na mesma série, com as cargas e repetições já registradas', () => {
    let app = noDescanso();
    app.avancar(91 * SEG);
    app = app.fecharEReabrir(5 * MIN);
    conferir('Série em andamento reaberta', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
    conferir('Séries registradas após reabrir na série [carga, repetições]', registradas(app), FEITAS);
    conferir('Repetições sugeridas após reabrir', app.ler('#rn'), '9');
    app.avancar(SEG).clicar('#ok');
    conferir('Séries registradas ao continuar', registradas(app), { ...FEITAS, floor: [...FEITAS.floor, [12, 9]] });
  });

  test('versão curta: volta no mesmo exercício e continua curta', () => {
    let app = noDesenvolvimento(abrir().clicar('#w-u1').clicar('#sh'));
    const tela = `Superior A: ${app.nome('press')}, série 1 de 2`;
    conferir('Versão curta antes de fechar', app.situacao(), tela);
    app = app.fecharEReabrir(30 * SEG);
    conferir('Versão curta reaberta', app.situacao(), tela);
    for (let i = 0; i < 3; i++) app.avancar(SEG).clicar('#ok').avancar(SEG).clicar('#skip');
    conferir('Última série da versão curta reaberta', app.situacao(), `Superior A: ${app.nome('row1')}, série 2 de 2`);
  });

  test('exercício pulado: continua pulado ao reabrir na série e no descanso', () => {
    let app = iniciarForca(abrir(), 'u1');
    app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#ok').avancar(SEG).clicar('#skip').avancar(SEG).clicar('#nxe');
    app = app.fecharEReabrir(30 * SEG);
    conferir('Série reaberta com a remada pulada', app.situacao(), `Superior A: ${app.nome('floor')}, série 2 de 4`);
    app.avancar(SEG).clicar('#ok');
    conferir('Descanso depois de reabrir com a remada pulada', app.situacao(), `Superior A: descanso antes de ${app.nome('floor')}, série 3 de 4`);
    app = app.fecharEReabrir(5 * SEG);
    conferir('Descanso reaberto com a remada pulada', app.situacao(), `Superior A: descanso antes de ${app.nome('floor')}, série 3 de 4`);
  });

  test('semana 1: volta no mesmo exercício ao reabrir no mesmo dia', () => {
    const app = noDesenvolvimento(abrir({ agora: semana(1) }).clicar('#w-u1')).fecharEReabrir(12 * MIN);
    conferir('Superior A da semana 1 reaberto', app.situacao(), `Superior A: ${app.nome('press')}, série 1 de 2`);
  });

  test('sessão reaberta e salva entra inteira no histórico', () => {
    const app = noDescanso().fecharEReabrir(10 * MIN).avancar(SEG).clicar('#bk').avancar(SEG);
    conferir('Aviso ao sair da sessão reaberta', app.ler('p.lab'), 'Você já fez 4 séries.');
    const { d, ...sessao } = app.clicar('#sv').ultimo('hist');
    conferir('Histórico da sessão de força reaberta (n = treino, m = minutos, s = séries, p = fase)', sessao, { n: 'Superior A', m: 10, s: 4, p: 'Fase 1' });
    conferir('Séries por exercício da sessão reaberta', app.ultimo('vol').v || app.ultimo('vol'), { floor: 2, srow: 2 });
  });

  /* os dois últimos fecham antes da meia-noite e reabrem depois; o de domingo vai da semana 3 para a 4, que é leve e tem menos séries */
  for (const [quando, agora] of [['segunda de manhã', semana(2)], ['sábado perto da meia-noite', semana(2, 6, 23, 59, 25)], ['domingo virando segunda', semana(3, 7, 23, 59, 25)]]) {
    test(`descanso: desconta o tempo fechado (${quando})`, () => {
      let app = noDescanso(agora);
      conferir('Descanso ao começar', app.segundos(), 90);
      app = app.avancar(20 * SEG).fecharEReabrir(30 * SEG);
      conferir('Descanso reaberto', app.situacao(), `Superior A: descanso antes de ${app.nome('floor')}, série 3 de 4`);
      conferir('Tempo restante do descanso de 90 s, com 20 s aberto e 30 s fechado', app.segundos(), 40);
      conferir('Séries registradas após reabrir no descanso [carga, repetições]', registradas(app), FEITAS);
      app.avancar(40 * SEG);
      conferir('Fim do descanso reaberto', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
    });
  }

  test('descanso que acabou com o app fechado: abre a série seguinte, sem pular nenhuma', () => {
    const app = noDescanso().avancar(30 * SEG).fecharEReabrir(2 * MIN);
    conferir('Descanso de 90 s reaberto depois de 150 s', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
    conferir('Séries registradas após o descanso vencido [carga, repetições]', registradas(app), FEITAS);
  });

  /* comportamento atual: o cronômetro da série não é salvo */
  test('série com cronômetro: volta na mesma série, do zero e no 1º lado', () => {
    let app = iniciarForca(abrir(), 'l2').avancar(SEG).clicar('#skip');
    for (let i = 0; i < 5; i++) app.avancar(SEG).clicar('#nxe');
    conferir('Prancha lateral antes de fechar', app.situacao(), `Inferior B: ${app.nome('sidep')}, série 1 de 2`);
    app = app.avancar(50 * SEG).fecharEReabrir(10 * SEG);
    conferir('Prancha lateral reaberta', app.situacao(), `Inferior B: ${app.nome('sidep')}, série 1 de 2`);
    conferir('Cronômetro da prancha lateral reaberta', app.ler('#hd'), '1º lado 0:00');
  });

  test('intervalo: volta pausado, com o tempo que restava, sem descontar o período fechado', () => {
    let app = iniciarIntervalo(abrir(), 'mob');
    /* pula o preparo e o primeiro exercício (dois lados e a troca) e deixa a etapa correr até faltarem 20 s */
    for (let i = 0; i < 4; i++) app.avancar(SEG).clicar('#sk');
    app = app.avancar((app.segundos() - 20) * SEG).fecharEReabrir(10 * MIN);
    const etapa = `Mobilidade: ${app.nome('hipcirc')} · Lado direito`;
    conferir('Intervalo reaberto', app.situacao(), `${etapa} (pausado)`);
    conferir('Tempo restante do intervalo fechado com 20 s', app.segundos(), 20);
    app.avancar(MIN);
    conferir('Tempo restante com o intervalo reaberto e ainda pausado', app.segundos(), 20);
    app.clicar('#pp').avancar(5 * SEG);
    conferir('Intervalo ao continuar', [app.situacao(), app.segundos()], [etapa, 15]);
    while (app.$('#sk')) app.avancar(SEG).clicar('#sk');
    conferir('Minutos no histórico do intervalo reaberto', app.ultimo('hist').m || app.ultimo('hist'), 12);
  });

  test('intervalo na virada da semana 3 para a 4: mantém a fase em que começou', () => {
    let app = iniciarIntervalo(abrir({ agora: semana(3, 7, 23, 55) }), 'sab');
    for (let i = 0; i < 9; i++) app.avancar(SEG).clicar('#sk');
    app = app.fecharEReabrir(10 * MIN);
    conferir('Corda e shadow de domingo reaberto na segunda', app.situacao(), 'Corda e shadow: Shadow boxing · Round 1 de 4 (pausado)');
  });
});

/* aqui o app não recebe o aviso de página fechada: só vale o que ele já tinha salvado durante o treino */
describe('Retomada: TV desligada sem aviso', () => {
  test('força: volta na mesma etapa, com o que já foi feito', () => {
    let app = iniciarForca(abrir(), 'u1').avancar(10 * SEG).clicar('#add').avancar(SEG).fecharEReabrir(9 * SEG, 'queda');
    conferir('Tempo restante do aquecimento com +30 s, aos 20 s, após a queda', app.segundos(), 370);

    app = noDescanso().avancar(20 * SEG).fecharEReabrir(30 * SEG, 'queda');
    conferir('Descanso após a queda', [app.situacao(), app.segundos()], [`Superior A: descanso antes de ${app.nome('floor')}, série 3 de 4`, 40]);
    conferir('Séries registradas após a queda no descanso [carga, repetições]', registradas(app), FEITAS);

    app = app.avancar(SEG).clicar('#skip').avancar(SEG).clicar('#rp').fecharEReabrir(30 * SEG, 'queda');
    conferir('Série após a queda', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
    conferir('Repetições ajustadas antes da queda na série', app.ler('#rn'), '10');
  });

  test('força: ver o vídeo no meio de uma série longa conta como uso recente', () => {
    const app = noDescanso().avancar(SEG).clicar('#skip').avancar(25 * MIN).clicar('#how').clicar('#yt').fecharEReabrir(5 * MIN, 'queda');
    conferir('Série de 25 min reaberta 5 min depois de abrir o vídeo', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
  });

  /* a etapa de 45 s é interrompida com 23 s restantes */
  const parado = () => iniciarIntervalo(abrir(), 'mob').avancar(SEG).clicar('#sk').avancar(22 * SEG);
  for (const [caso, fechar, restante] of [
    ['queda com o tempo correndo: perde no máximo 5 s', app => app.fecharEReabrir(MIN, 'queda'), 25],
    ['queda em pausa', app => app.clicar('#pp').fecharEReabrir(MIN, 'queda'), 23],
    ['queda na pergunta Sair do treino?', app => app.clicar('#bk').fecharEReabrir(MIN, 'queda'), 23],
    ['app em segundo plano e depois encerrado', app => app.fecharEReabrir(MIN, 'segundo plano'), 23],
    ['página fechada', app => app.fecharEReabrir(MIN), 23],
  ]) test(`intervalo, ${caso}`, () => {
    const app = fechar(parado());
    conferir(`Mobilidade reaberta, ${caso}`, [app.situacao(), app.segundos()], [`Mobilidade: ${app.nome('thread')} · Lado direito (pausado)`, restante]);
  });
});

describe('Retomada: idade da sessão', () => {
  const FORCA = ['força', 'Superior A', forca, app => `Superior A: ${app.nome('srow')}, série 2 de 3`];
  const INTERVALO = ['intervalo', 'Mobilidade', intervalo, app => `Mobilidade: ${app.nome('downdog')} (pausado)`];
  for (const [tipo, nome, sessao, noTreino] of [FORCA, INTERVALO]) {
    test(`${tipo}: até 20 min abre direto, até 3 h oferece Continuar, depois descarta`, () => {
      const agora = semana(2), aberta = idade => abrir({ agora, sessao: sessao(agora - idade) });
      let app = aberta(20 * MIN - SEG);
      conferir(`Sessão de ${tipo} de 19 min 59 s`, app.situacao(), noTreino(app));
      conferir(`Sessão de ${tipo} de 20 min`, aberta(20 * MIN).situacao(), COM_CONTINUAR(nome));
      app = aberta(3 * HORA - SEG);
      conferir(`Sessão de ${tipo} de 2 h 59 min 59 s`, app.situacao(), COM_CONTINUAR(nome));
      app.clicar('#res');
      conferir(`Sessão de ${tipo} depois de clicar em Continuar`, app.situacao(), noTreino(app));
      conferir(`Sessão de ${tipo} de 3 h`, aberta(3 * HORA).situacao(), SEM_CONTINUAR);
    });
  }
});

describe('Retomada: sessões em formato antigo', () => {
  /* antes do campo step; a sequência e as etapas são as daquela versão */
  const agora = semana(2), antiga = o => { const s = intervalo(agora, o); delete s.step; return s; };
  for (const [caso, sessao] of [
    ['Mobilidade sem step', antiga({ k: 'mob', i: 2, left: 30 })],
    ['Alongamento sem step', antiga({ k: 'along', i: 1, left: 70 })],
    ['Corda e shadow sem step, no alongamento final', antiga({ k: 'sab', i: 26, left: 70 })],
    ['Mobilidade com step de outra etapa', intervalo(agora, { i: 8 })],
  ]) test(`${caso}: abre o início, sem retomar`, () => conferir(caso, abrir({ agora, sessao }).situacao(), SEM_CONTINUAR));

  test('Corda e shadow sem step, em um round: volta no mesmo round', () => {
    const app = abrir({ agora, sessao: antiga({ k: 'sab', i: 11, left: 50 }) });
    conferir('Corda e shadow sem step, no round 2', [app.situacao(), app.segundos()], ['Corda e shadow: Shadow boxing · Round 2 de 4 (pausado)', 50]);
  });

  test('força no aquecimento, sem o campo wi: a etapa vem do relógio', () => {
    const sessao = forca(agora - 30 * SEG, { mode: 'warm', p: -1, end: agora + 230 * SEG, dur: 360, done: 0, log: {}, vol: {} });
    delete sessao.wi;
    const app = abrir({ agora, sessao });
    conferir('Aquecimento sem wi, com 230 s restantes', [app.situacao(), app.segundos()], [`Superior A: aquecimento 3 de 6 (${app.nome('catcow')})`, 230]);
  });
});

describe('Retomada: sessões corrompidas', () => {
  const agora = semana(2);
  for (const [caso, sessao] of [
    ['JSON cortado', '{"kind":"w",'],
    ['lista no lugar do objeto', '[1,2]'],
    ['texto no lugar do objeto', '"u1"'],
    ['treino inexistente', forca(agora, { k: 'zz' })],
    ['sequência inexistente', intervalo(agora, { k: 'zz' })],
    ['modo inexistente', forca(agora, { mode: 'x' })],
    ['posição 150 na força, em uma série', forca(agora, { p: 150 })],
    ['posição 150 na força, no descanso', forca(agora, { p: 150, mode: 'rest', end: agora + MIN })],
    ['posição em texto na força', forca(agora, { p: 'dois' })],
    ['índice 150 nos intervalos', intervalo(agora, { i: 150 })],
    ['índice em texto nos intervalos', intervalo(agora, { i: 'dois' })],
    ['horário em texto', forca(agora, { at: 'agora' })],
  ]) test(`${caso}: abre o início, sem retomar`, () => conferir(`Sessão com ${caso}`, abrir({ agora, sessao }).situacao(), SEM_CONTINUAR));

  test('números em texto no descanso: abre a série seguinte e mantém só os registros válidos', () => {
    const app = abrir({ agora, sessao: forca(agora, { mode: 'rest', end: 'x', dur: 'x', done: 'x', rep: 'x', t0: 'x', log: { floor: [[12, 10], 'x'], srow: 'x', zz: [[1, 1]] } }) });
    conferir('Descanso com campos em texto', app.situacao(), `Superior A: ${app.nome('floor')}, série 3 de 4`);
    conferir('Séries registradas válidas [carga, repetições]', registradas(app), { floor: [[12, 10]] });
  });

  test('tempo restante em texto no intervalo: volta na mesma etapa, pausado', () => {
    const app = abrir({ agora, sessao: intervalo(agora, { left: 'x' }) });
    conferir('Intervalo com left em texto', app.situacao(), `Mobilidade: ${app.nome('downdog')} (pausado)`);
  });
});

/* Defeitos que já existem no app. Cada teste descreve o comportamento correto e falha até o app ser corrigido;
   a marca todo mantém a falha visível sem reprovar o conjunto. Ao corrigir o app, retire a marca.
   Aqui só entra o defeito: o que já funciona precisa de teste normal acima, porque uma falha aqui não reprova. */
describe('Retomada: pendências conhecidas', () => {
  const agora = semana(2);

  test('virada da semana 1 para a 2: a força volta no mesmo exercício', { todo: 'a sessão guarda só a posição, e o número de séries muda na segunda-feira da semana 2' }, () => {
    const app = noDesenvolvimento(abrir({ agora: semana(1, 7, 23, 50) }).clicar('#w-u1')).fecharEReabrir(12 * MIN);
    conferir('Segunda da semana 2, exercício ao reabrir', app.ler('h2'), app.nome('press'));
  });

  test('versão curta sem o campo short: não retoma em outro exercício', { todo: 'sem short, a mesma posição passa a apontar para a lista completa' }, () => {
    const sessao = forca(agora, { p: 4, done: 4 });
    delete sessao.short;
    const app = abrir({ agora, sessao });
    if (app.ler('h2') !== app.nome('press')) conferir('Versão curta sem o campo short', app.situacao(), SEM_CONTINUAR);
  });

  test('exercício pulado com o campo skip corrompido: não volta para o exercício pulado', { todo: 'skip inválido vira lista vazia, e o exercício pulado reaparece' }, () => {
    const app = abrir({ agora, sessao: forca(agora, { p: 2, skip: 'x', mode: 'rest', end: agora + MIN, done: 2 }) });
    if (app.ler('h2') !== app.nome('floor')) conferir('Descanso com o campo skip em texto', app.situacao(), SEM_CONTINUAR);
  });

  test('Corda e shadow sem step e com índice em texto: não retoma em outra etapa', { todo: 'o índice inválido vira 0 e, sem step, nada acusa a diferença' }, () => {
    const sessao = intervalo(agora, { k: 'sab', i: 'onze', left: 50 });
    delete sessao.step;
    conferir('Corda e shadow parado em um round, com índice em texto', abrir({ agora, sessao }).situacao(), SEM_CONTINUAR);
  });

  test('intervalo com left inválido: ao continuar e pausar, o tempo para', { todo: 'runQ troca de etapa antes de criar o próprio intervalo e sobram dois cronômetros; Pausar desliga só um' }, () => {
    const app = abrir({ agora, sessao: intervalo(agora, { left: 'x' }) });
    app.avancar(SEG).clicar('#pp').avancar(2 * SEG).clicar('#pp');
    const parado = app.segundos();
    app.avancar(10 * SEG);
    conferir('Tempo restante depois de 10 s em pausa', app.segundos(), parado);
  });
});
