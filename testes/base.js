'use strict';
/* Base dos testes: abre o app.js de verdade em um navegador simulado, com relógio controlado pelo teste.
   O que o app usar e não existir aqui falha com aviso, em vez de devolver vazio: um vazio esconderia o defeito. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const util = require('node:util');
const { AssertionError } = require('node:assert');

const ARQUIVO = path.join(__dirname, '..', 'app.js');
/* nomes de dentro do app que os testes usam */
const INTERNOS = ['EX', 'ANIM', 'SEQ', 'W', 'S', 'FIGS', 'figSVG', 'initFigs', 'draw', 'poseAt', 'exList', 'warmList', 'detail', 'library'];
/* fim esperado do app.js: a abertura, que engole qualquer erro, e a chave que fecha o bloco */
const FINAL = /catch\(e\)\{S=\{\};drop\(\);home\(\)\}(\s*)\}\s*$/;

const SEG = 1000, MIN = 60 * SEG, HORA = 60 * MIN;
/* data local; mês de 1 a 12 */
const dia = (ano, mes, d, h = 9, m = 0, s = 0) => new Date(ano, mes - 1, d, h, m, s).getTime();
/* o programa fictício começa em uma segunda-feira; diaDaSemana: 1 = segunda, 7 = domingo */
const INICIO = '2027-01-04';
const semana = (n, diaDaSemana = 1, h = 9, m = 0, s = 0) => dia(2027, 1, 4 + 7 * (n - 1) + diaDaSemana - 1, h, m, s);

/* ---------- comparação: toda falha diz onde, o esperado e o encontrado ---------- */
/* o app roda em outro contexto do Node: objetos iguais têm protótipos diferentes e precisam ser normalizados */
const normal = v => v !== null && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;
const texto = v => typeof v === 'string' ? v : util.inspect(v, { depth: 6, breakLength: Infinity });
function conferir(onde, encontrado, esperado) {
  const a = normal(encontrado), b = normal(esperado);
  if (util.isDeepStrictEqual(a, b)) return;
  throw new AssertionError({ message: `${onde}: esperado ${texto(b)}, encontrado ${texto(a)}`, actual: a, expected: b, operator: 'conferir', stackStartFn: conferir });
}

/* ---------- carga do app.js ---------- */
let compilado;
function compilar() {
  if (compilado) return compilado;
  let fonte;
  try { fonte = fs.readFileSync(ARQUIVO, 'utf8'); } catch (e) { throw new Error(`Arquivo ausente: não foi possível ler ${path.basename(ARQUIVO)} na raiz do projeto (${e.code}).`); }
  try { new vm.Script(fonte, { filename: 'app.js' }); } catch (e) { throw new Error(`app.js não abre, há erro de sintaxe: ${e.message}`); }
  if (!FINAL.test(fonte)) throw new Error('O final do app.js mudou: os testes esperam a abertura terminando em "catch(e){S={};drop();home()}" e a chave que fecha o bloco. Ajuste FINAL em testes/base.js.');
  const acesso = INTERNOS.map(n => `try{${n};Object.defineProperty(__base.internos,'${n}',{get:()=>${n}})}catch(e){__base.faltam.push('${n}')}`).join(';');
  /* só em memória: guarda o erro que a abertura engoliria e dá acesso aos nomes internos.
     Math, Object e Array viram nomes locais porque, no contexto do Node, buscá-los no global deixa cada quadro dezenas de vezes mais lento */
  return compilado = new vm.Script(fonte.replace(/^\s*\{/, '{const {Math,Object,Array}=globalThis;').replace(FINAL, (_, quebra) => `catch(e){__base.erroAbertura=e;S={};drop();home()}${quebra}${acesso}}`), { filename: 'app.js' });
}

/* ---------- relógio único ---------- */
class Relogio {
  constructor(agora, quadroMs) { this.agora = this.origem = agora; this.quadroMs = quadroMs; this.fila = new Map(); this.id = 0; }
  agendar(fn, espera, repete) { this.id++; this.fila.set(this.id, { id: this.id, em: this.agora + espera, fn, repete }); return this.id; }
  cancelar(id) { this.fila.delete(id); }
  desempenho() { return this.agora - this.origem; }
  avancar(ms) {
    const fim = this.agora + ms;
    for (;;) {
      let t = null;
      for (const x of this.fila.values()) if (x.em <= fim && (!t || x.em < t.em)) t = x;
      if (!t) break;
      this.agora = Math.max(this.agora, t.em);
      /* o Map mantém a ordem de criação; quem repete volta para o fim da fila */
      this.fila.delete(t.id);
      if (t.repete) { t.em += t.repete; this.fila.set(t.id, t); }
      t.fn();
    }
    this.agora = fim;
  }
}

/* ---------- tela mínima ---------- */
/* recusa ler ou gravar o que não foi simulado */
const estrito = (alvo, nome, falhar) => new Proxy(alvo, {
  get(o, k, r) { if (typeof k === 'symbol' || k in o) return Reflect.get(o, k, r); falhar(`${nome}.${k}`); },
  set(o, k, v, r) { if (k in o) return Reflect.set(o, k, v, r); falhar(`${nome}.${String(k)} =`); },
});

const VAZIOS = ['br', 'img', 'input', 'hr'];
const entidades = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
function interpretar(html, pai) {
  const re = /<\/([a-z][\w-]*)\s*>|<([a-z][\w-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/giy;
  const abertos = [pai];
  let fim = 0, m;
  while (fim < html.length && (m = re.exec(html))) {
    fim = re.lastIndex;
    const topo = abertos[abertos.length - 1];
    if (m[1]) {
      if (topo === pai || topo.tag !== m[1]) throw new Error(`HTML inválido: </${m[1]}> fecha <${topo.tag}> em "${html.slice(Math.max(0, m.index - 60), fim)}"`);
      abertos.pop();
    } else if (m[2]) {
      const e = pai.pagina.criar(m[2]);
      for (const a of m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) e.attrs[a[1]] = entidades(a[2] || '');
      e.parentNode = topo; topo.filhos.push(e);
      if (!m[4] && !VAZIOS.includes(m[2])) abertos.push(e);
    } else topo.filhos.push(entidades(m[5]));
  }
  if (fim < html.length || abertos.length > 1) throw new Error(`HTML inválido perto de "${html.slice(fim, fim + 60)}" (aberto: <${abertos[abertos.length - 1].tag}>)`);
}

const seletores = new Map();
function lerSeletor(s) {
  if (seletores.has(s)) return seletores.get(s);
  const lista = s.split(',').map(parte => parte.trim().split(/\s+/).map(c => {
    if (!/^([a-z][\w]*)?([#.][\w-]+|\[[\w-]+(="[^"]*")?\])*$/i.test(c) || !c) throw new Error(`seletor não simulado: "${s}"`);
    return { tag: (/^[a-z]\w*/i.exec(c) || [])[0], ids: [...c.matchAll(/#([\w-]+)/g)].map(x => x[1]), classes: [...c.replace(/\[.*?\]/g, '').matchAll(/\.([\w-]+)/g)].map(x => x[1]), attrs: [...c.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)].map(x => [x[1], x[2]]) };
  }));
  seletores.set(s, lista);
  return lista;
}
const serve = (e, c) => (!c.tag || c.tag === e.tag) && c.ids.every(i => e.attrs.id === i) && c.classes.every(k => e.classList.contains(k)) && c.attrs.every(([k, v]) => k in e.attrs && (v === undefined || e.attrs[k] === v));
function combina(e, partes) {
  let i = partes.length - 1;
  if (!serve(e, partes[i])) return false;
  for (let p = e.parentNode; i > 0 && p; p = p.parentNode) if (serve(p, partes[i - 1])) i--;
  return i === 0;
}

const TAMANHO = { left: 0, top: 0, width: 600, height: 400 };
class Elemento {
  constructor(pagina, tag) {
    Object.assign(this, { pagina, tag, attrs: {}, filhos: [], parentNode: null, style: {}, ouvintes: [], onclick: null, onfocus: null, onmouseenter: null, clientWidth: TAMANHO.width, clientHeight: TAMANHO.height, offsetLeft: 0, width: 0, height: 0, tela2d: null });
    this.classList = { contains: c => (this.attrs.class || '').split(/\s+/).includes(c), add: c => { if (!this.classList.contains(c)) this.attrs.class = ((this.attrs.class || '') + ' ' + c).trim(); } };
  }
  get id() { return this.attrs.id || ''; }
  get className() { return this.attrs.class || ''; }
  set className(v) { this.attrs.class = String(v); }
  get dataset() { const d = {}; for (const k in this.attrs) if (k.startsWith('data-')) d[k.slice(5)] = this.attrs[k]; return d; }
  get nextElementSibling() { const irmaos = this.parentNode.elementos(); return irmaos[irmaos.findIndex(e => e.attrs === this.attrs) + 1] || null; }
  get textContent() { return this.filhos.map(f => typeof f === 'string' ? f : f.textContent).join(''); }
  set textContent(v) { this.esvaziar(); this.filhos.push(String(v)); }
  get innerHTML() { return this.pagina.falhar('leitura de innerHTML'); }
  set innerHTML(html) {
    this.esvaziar();
    interpretar(html, this);
    const d = this.pagina.documento;
    if (!d.body.contains(d.activeElement)) d.activeElement = d.body;
  }
  esvaziar() { this.elementos().forEach(e => { e.parentNode = null; }); this.filhos = []; }
  elementos() { return this.filhos.filter(f => typeof f !== 'string'); }
  contains(e) { for (let p = e; p; p = p.parentNode) if (p.attrs === this.attrs) return true; return false; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  querySelectorAll(s) {
    const partes = lerSeletor(s), achados = [];
    (function percorrer(e) { for (const f of e.elementos()) { if (partes.some(p => combina(f, p))) achados.push(f); percorrer(f); } })(this);
    return achados;
  }
  querySelector(s) { return this.querySelectorAll(s)[0] || null; }
  addEventListener(tipo, fn) { this.ouvintes.push([tipo, fn]); }
  getBoundingClientRect() { return { ...TAMANHO }; }
  scrollIntoView() {}
  focus() {
    const d = this.pagina.documento;
    if (d.activeElement && d.activeElement.attrs === this.attrs) return;
    d.activeElement = this;
    if (this.onfocus) this.onfocus({ type: 'focus', target: this });
  }
  getContext(tipo) { if (this.tag !== 'canvas' || tipo !== '2d') this.pagina.falhar(`getContext('${tipo}')`); return this.tela2d = this.tela2d || new Tela2D(this.pagina).ctx; }
}

/* o canvas de verdade ignora NaN sem avisar; aqui cada número recebido é conferido */
const METODOS = ['beginPath', 'moveTo', 'lineTo', 'bezierCurveTo', 'arc', 'closePath', 'setTransform', 'clearRect', 'save', 'restore', 'translate', 'scale', 'fill', 'stroke', 'createRadialGradient', 'createLinearGradient'];
class Tela2D {
  constructor(pagina) {
    const reg = pagina.canvas, guarda = {};
    const numero = (op, v) => { if (typeof v !== 'boolean' && !(typeof v === 'number' && Number.isFinite(v))) reg.invalidos.push(`${op} recebeu ${v}`); };
    /* o aviso de recurso não simulado fica no protótipo: só é consultado quando o nome não existe, e o desenho não perde velocidade */
    const alvo = this.ctx = Object.create(estrito({}, 'canvas', pagina.falhar));
    const criar = (nome, value) => Object.defineProperty(alvo, nome, { value, writable: true });
    for (const m of METODOS) criar(m, (...a) => {
      a.forEach(v => numero(m, v));
      if (m === 'fill' || m === 'stroke') reg.pinturas++;
      if (m.startsWith('create')) return { addColorStop: p => numero('addColorStop', p) };
    });
    for (const p of ['lineWidth', 'globalAlpha']) Object.defineProperty(alvo, p, { get: () => guarda[p], set: v => { numero(p, v); guarda[p] = v; } });
    for (const p of ['fillStyle', 'strokeStyle', 'lineCap', 'lineJoin']) criar(p, '');
  }
}

/* ---------- app aberto ---------- */
class App {
  constructor({ agora, dados, quadroMs, sorteio }) {
    this.dados = dados; this.opcoes = { quadroMs, sorteio };
    this.falas = []; this.sons = []; this.erros = []; this.canvas = { invalidos: [], pinturas: 0 };
    this.fechado = false; this.naoSimulados = []; this.ouvintes = [];
    this.relogio = new Relogio(agora, quadroMs);
    this.falhar = oque => { const m = `Recurso não simulado: ${oque}. Acrescente em testes/base.js.`; this.naoSimulados.push(m); throw new Error(m); };
    this.criar = tag => estrito(new Elemento(this, tag), `<${tag}>`, this.falhar);
    this.montar();
    const script = compilar();
    this.rodar('abrir', () => script.runInContext(this.contexto));
    if (this.base.faltam.length) throw new Error(`O app.js não tem mais: ${this.base.faltam.join(', ')}. Ajuste INTERNOS em testes/base.js e os testes que usam esses nomes.`);
    if (this.base.erroAbertura) throw new Error(`O app quebrou ao abrir e descartou a sessão: ${this.base.erroAbertura.message}`, { cause: this.base.erroAbertura });
  }
  montar() {
    const { relogio, falhar } = this, body = this.criar('body'), raiz = this.criar('div');
    raiz.attrs.id = 'app'; raiz.parentNode = body; body.filhos.push(raiz); this.raiz = raiz;
    const ouvir = (tipo, fn, captura) => this.ouvintes.push({ tipo, fn, captura: !!captura });
    const falas = this.falas, sons = this.sons, dados = this.dados;
    this.documento = estrito({ body, activeElement: body, visibilityState: 'visible', fullscreenElement: null, getElementById: id => body.querySelector('#' + id), addEventListener: ouvir }, 'document', falhar);
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const g = {
      document: this.documento, addEventListener: ouvir, devicePixelRatio: 1,
      console: estrito({ error: (...a) => this.erros.push(a.join(' ')) }, 'console', falhar),
      localStorage: estrito({ getItem: k => k in dados ? dados[k] : null, setItem: (k, v) => { dados[k] = String(v); } }, 'localStorage', falhar),
      navigator: estrito({}, 'navigator', falhar),
      performance: estrito({ now: () => relogio.desempenho() }, 'performance', falhar),
      setTimeout: (fn, ms = 0) => relogio.agendar(fn, ms), clearTimeout: id => relogio.cancelar(id),
      setInterval: (fn, ms) => relogio.agendar(fn, ms, ms), clearInterval: id => relogio.cancelar(id),
      requestAnimationFrame: fn => relogio.agendar(() => fn(relogio.desempenho()), relogio.quadroMs),
      matchMedia: q => q === '(prefers-reduced-motion: reduce)' ? { matches: false } : falhar(`matchMedia('${q}')`),
      speechSynthesis: estrito({ cancel() {}, speak: u => falas.push(u.text) }, 'speechSynthesis', falhar),
      SpeechSynthesisUtterance: function (t) { this.text = t; },
      AudioContext: function () {
        return estrito({ state: 'running', currentTime: 0, destination: {}, resume() {}, createGain: () => ({ gain: param(), connect() {} }), createOscillator: () => { const o = { type: '', frequency: param(), connect() {}, start: () => sons.push(o.frequency.value), stop() {} }; return o; } }, 'AudioContext', falhar);
      },
    };
    this.base = g.__base = { internos: {}, faltam: [], erroAbertura: null, agora: () => relogio.agora, sorteio: this.opcoes.sorteio };
    g.window = estrito(g, 'window', falhar);
    this.contexto = vm.createContext(g);
    vm.runInContext('{const D=Date;Date=class Date extends D{constructor(...a){if(a.length)super(...a);else super(__base.agora())}static now(){return __base.agora()}};Math.random=__base.sorteio}', this.contexto);
  }
  /* erro do app chega ao teste com a ação que o causou; recurso não simulado falha mesmo se o app engolir o erro */
  rodar(acao, fn) {
    if (this.fechado) throw new Error('Este app já foi fechado; use o que fecharEReabrir devolveu.');
    try { fn(); } catch (e) { if (!this.naoSimulados.length) throw new Error(`O app quebrou ao ${acao}: ${e && e.message}`, { cause: e }); }
    if (this.naoSimulados.length) throw new Error(this.naoSimulados[0]);
  }
  get interno() { return this.base.internos; }
  avancar(ms) { this.rodar('passar o tempo', () => this.relogio.avancar(ms)); return this; }
  $(s) { return this.raiz.querySelector(s); }
  disparar(tipo, evento, fase) { for (const o of this.ouvintes) if (o.tipo === tipo && (fase == null || o.captura === fase)) o.fn(evento); }
  /* clique como no navegador: passa antes pelo ouvinte que protege a tela do treino por 600 ms */
  clicar(s) {
    const el = this.$(s);
    if (!el) throw new Error(`Botão ${s} não está na tela. Tela atual: ${this.situacao()}`);
    let parado = false;
    this.rodar(`clicar em ${s}`, () => {
      const ev = { type: 'click', target: el, stopPropagation() { parado = true; }, preventDefault() {} };
      el.focus();
      this.disparar('click', ev, true);
      if (parado) return;
      if (el.onclick) el.onclick(ev);
      el.ouvintes.forEach(([tipo, fn]) => tipo === 'click' && fn(ev));
    });
    if (parado) throw new Error(`Clique em ${s} ignorado: a tela do treino só aceita cliques 600 ms depois de desenhada. Avance o relógio antes. Tela atual: ${this.situacao()}`);
    return this;
  }
  /* fecha o app, deixa o tempo passar e abre de novo com o mesmo armazenamento. O jeito de fechar decide o que o app fica sabendo:
     'pagina' avisa que a página fechou, 'segundo plano' avisa que ela saiu da tela, 'queda' não avisa nada (TV fora da tomada) */
  fecharEReabrir(ms, jeito = 'pagina') {
    if (jeito === 'pagina') this.rodar('fechar', () => this.disparar('pagehide', { type: 'pagehide' }));
    else if (jeito === 'segundo plano') this.rodar('ir para segundo plano', () => { this.documento.visibilityState = 'hidden'; this.disparar('visibilitychange', { type: 'visibilitychange' }); });
    else if (jeito !== 'queda') throw new Error(`Jeito de fechar desconhecido: ${jeito}`);
    this.fechado = true;
    return new App({ agora: this.relogio.agora + ms, dados: this.dados, ...this.opcoes });
  }
  /* registro mais recente de uma lista gravada pelo app (hist, vol) */
  ultimo(chave) { return JSON.parse(this.dados['tv:' + chave] || '[]')[0] || 'nenhum registro'; }
  nome(id) { const e = this.interno.EX[id]; if (!e) throw new Error(`O exercício "${id}", citado no teste, não existe mais na biblioteca.`); return e.n; }

  /* ---------- leitura da tela, em texto ---------- */
  ler(s) { const e = this.$(s); return e ? e.textContent.trim() : ''; }
  titulo() { const h = this.$('h1'); return h ? h.filhos.filter(f => typeof f === 'string').join('').trim() : ''; }
  situacao() {
    const t = this.titulo(), st = this.$('#st'), ex = this.ler('h2'), rotulo = this.ler('#st .reps');
    if (!this.$('button')) return 'tela vazia, sem botões';
    if (t === 'Treino na TV') return this.$('#go') && this.$('#lib') ? 'início ' + (this.$('#res') ? `com o botão "${this.ler('#res')}"` : 'sem o botão Continuar') : 'início incompleto, sem os botões';
    if (st && this.$('#sk')) return `${t}: ${rotulo === ex ? ex : ex + ' · ' + rotulo}${this.ler('#st .ring').includes('Pausado') ? ' (pausado)' : ''}`;
    if (st && this.$('#ok')) return `${t}: ${ex}, ${rotulo.toLowerCase()}`;
    if (st && this.$('#skip')) return /^Aquecimento/.test(rotulo) ? `${t}: ${rotulo.toLowerCase()} (${ex})` : `${t}: ${rotulo.toLowerCase()} antes de ${ex}, ${/série \d+ de \d+/.exec(st.textContent)[0]}`;
    return `tela "${t || ex}"`;
  }
  /* segundos mostrados no cronômetro do anel */
  segundos() { const m = /^(\d+):(\d\d)$/.exec(this.ler('#cd')); return m ? +m[1] * 60 + +m[2] : `sem cronômetro (${this.situacao()})`; }
}

/* quadroMs = intervalo entre os quadros da animação; é longo porque só os testes de desenhos precisam de muitos.
   sessao = conteúdo de tv:sess (objeto ou texto cru); dados = outras chaves, sem o prefixo tv: */
function abrir({ agora = semana(2), sessao, dados = {}, quadroMs = 5000, sorteio = () => 0 } = {}) {
  const guardado = {};
  for (const [k, v] of Object.entries({ cfg: { start: INICIO }, ...dados })) guardado['tv:' + k] = JSON.stringify(v);
  if (sessao !== undefined) guardado['tv:sess'] = typeof sessao === 'string' ? sessao : JSON.stringify(sessao);
  return new App({ agora, dados: guardado, quadroMs, sorteio });
}

/* atalhos: chegam às telas pelos mesmos botões que a pessoa usa */
const iniciarForca = (app, k) => app.clicar('#w-' + k).clicar('#start');
const iniciarIntervalo = (app, k) => app.clicar('#q-' + k).clicar('#start');

module.exports = { abrir, conferir, iniciarForca, iniciarIntervalo, semana, SEG, MIN, HORA };
