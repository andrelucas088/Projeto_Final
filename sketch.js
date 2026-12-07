let n1, n2, h1, h2;
let jogador2Ativo = false;

let btnIniciar, btnJogador2Menu, btnGuiaMenu, btnVoltarGuia;
let btnReiniciar, btnVoltarMenu;

let estadoJogo = 'menu'; // "menu" | "guia" | "jogando" | "morte"

// Sprites carregados no preload
let sprites = {};

// Controle de tempo e ondas vencidas
let tempoDecorridoMs = 0;
let ultimoFrameMs = 0;
let ondasVencidas = 0;

let municao1 = [],
  municao2 = [],
  balasInimigos = [];
let inimigos = [];
let powerUps = [];
let ultimoPowerUp = 0;

// Controle de ondas e dificuldade progressiva
let ondaAtual = 1;
let vidaComumOnda = 5;
let multiplicadorDanoInimigo = 1;
let intervaloTiroInimigoAtual = 1400; // ms (começa devagar)

// Estado individual por jogador
let estadoP1, estadoP2;

const TIPOS_POWERUP = ['vida', 'multitiro', 'velocidade', 'dano'];

const DANO_TIRO_INICIAL = 5;
const INCREMENTO_DANO_TIRO = 5;
const DURACAO_ESPECIAL_INICIAL_MS = 1000; // 1 segundo inicialmente
const INCREMENTO_TEMPO_ESPECIAL_MS = 500; // +0,5 segundo por power-up de dano
const INTERVALO_TIQUE_FEIXE_MS = 100; // tique a cada 0,1 segundo

const ESPECIAL_MAX = 100;
const GANHO_ESPECIAL_ABATE = 25;

function preload() {
  sprites.fundo = loadImage('Nebulosa Roxa com Planetas e Estrelas.png');

  sprites.naveP1 = loadImage('Nave 1.png');
  sprites.naveP2 = loadImage('Nave 2.png');
  sprites.tiroP1 = loadImage('Tiro 1.png');
  sprites.tiroP2 = loadImage('Tiro 2.png');

  // Conjunto A (ondas ímpares)
  sprites.bossA = loadImage('Nave 5.png');
  sprites.comumA = loadImage('Nave 6.png');

  // Conjunto B (ondas pares)
  sprites.bossB = loadImage('Nave 7.png');
  sprites.comumB = loadImage('Nave 8.png');

  // Tiros inimigos
  sprites.tiroComum = loadImage('Tiro comun.png');
  sprites.tiroBoss = loadImage('Tiro Boss.png');

  // Power-ups
  sprites.powerUp = loadImage('Orbe de Energia Cibernético.png');
}

function Background() {
  background(14, 17, 28);
  if (!sprites.fundo || sprites.fundo.width <= 0 || sprites.fundo.height <= 0)
    return;

  const imgW = sprites.fundo.width;
  const imgH = sprites.fundo.height;
  const escala = max(width / imgW, height / imgH);
  const drawW = imgW * escala;
  const drawH = imgH * escala;
  const offsetX = (width - drawW) * 0.5;
  const offsetY = (height - drawH) * 0.5;

  push();
  imageMode(CORNER);
  image(sprites.fundo, offsetX, offsetY, drawW, drawH);
  pop();
}

function criarEstadoJogador(nave, corFeixe) {
  const velBase =
    nave && typeof nave.getVelocidade === 'function'
      ? nave.getVelocidade()
      : 3.5;
  return {
    ultimoTiro: 0,
    intervaloTiro: 450,
    qtdBalas: 1,
    danoTiro: DANO_TIRO_INICIAL,
    velocidadeAtual: velBase,
    especial: 0,
    especialMax: ESPECIAL_MAX,
    teclaEspecialLiberada: true,
    duracaoEspecialMs: DURACAO_ESPECIAL_INICIAL_MS,
    feixeAtivoAte: 0,
    ultimoTiqueFeixe: 0,
    corFeixe: corFeixe || [0, 220, 255],
  };
}

function estilizarBotao(btn, bgCor, textoCor = '#ffffff', largura = 180) {
  btn.size(largura, 42);
  btn.style('background-color', bgCor);
  btn.style('color', textoCor);
  btn.style('border', 'none');
  btn.style('border-radius', '8px');
  btn.style('font-size', '15px');
  btn.style('font-weight', 'bold');
  btn.style('cursor', 'pointer');
}

function atualizarLabelBotaoJogador2() {
  if (!btnJogador2Menu) return;
  btnJogador2Menu.html(jogador2Ativo ? 'Iniciar Coop: ATIVO' : 'Iniciar Coop');
  btnJogador2Menu.style(
    'background-color',
    jogador2Ativo ? '#1e88e5' : '#455a64'
  );
}

function posicionarElementosUI() {
  const cx = width * 0.5;
  const cy = height * 0.5;

  if (btnIniciar) {
    btnIniciar.position(cx - 90, cy - 28);
  }
  if (btnJogador2Menu) {
    btnJogador2Menu.position(cx - 90, cy + 26);
  }
  if (btnGuiaMenu) {
    btnGuiaMenu.position(cx - 90, cy + 80);
  }
  if (btnVoltarGuia) {
    btnVoltarGuia.position(cx - 85, cy + 168);
  }
  if (btnReiniciar) {
    btnReiniciar.position(cx - 185, cy + 85);
  }
  if (btnVoltarMenu) {
    btnVoltarMenu.position(cx + 15, cy + 85);
  }

  if (h1) {
    h1.setPosX(20);
    h1.setPosY(height - 44);
  }
  if (h2) {
    h2.setPosX(width - 150);
    h2.setPosY(height - 44);
  }
}

function esconderTodosBotoes() {
  if (btnIniciar) btnIniciar.hide();
  if (btnJogador2Menu) btnJogador2Menu.hide();
  if (btnGuiaMenu) btnGuiaMenu.hide();
  if (btnVoltarGuia) btnVoltarGuia.hide();
  if (btnReiniciar) btnReiniciar.hide();
  if (btnVoltarMenu) btnVoltarMenu.hide();
}

function mostrarBotoesMenu() {
  esconderTodosBotoes();
  atualizarLabelBotaoJogador2();
  if (btnIniciar) btnIniciar.show();
  if (btnJogador2Menu) btnJogador2Menu.show();
  if (btnGuiaMenu) btnGuiaMenu.show();
  posicionarElementosUI();
}

function mostrarBotoesGuia() {
  esconderTodosBotoes();
  if (btnVoltarGuia) btnVoltarGuia.show();
  posicionarElementosUI();
}

function mostrarBotoesMorte() {
  esconderTodosBotoes();
  if (btnReiniciar) btnReiniciar.show();
  if (btnVoltarMenu) btnVoltarMenu.show();
  posicionarElementosUI();
}

function setup() {
  createCanvas(windowWidth, windowHeight);

  Controles.carregar({
    jogador1: {
      esquerda: LEFT_ARROW,
      direita: RIGHT_ARROW,
      cima: UP_ARROW,
      baixo: DOWN_ARROW,
      tiro: 32, // Espaço -> Especial P1
    },
    jogador2: {
      esquerda: 65, // A
      direita: 68, // D
      cima: 87, // W
      baixo: 83, // S
      tiro: 70, // F -> Especial P2
    },
  });

  // Botões do Menu
  btnIniciar = createButton('Iniciar');
  estilizarBotao(btnIniciar, '#2e7d32', '#ffffff', 180);
  btnIniciar.mousePressed(Startandopartida);

  btnJogador2Menu = createButton('Iniciar Coop');
  estilizarBotao(btnJogador2Menu, '#455a64', '#ffffff', 180);
  btnJogador2Menu.mousePressed(Ativarjogador2);

  btnGuiaMenu = createButton('Controles & Power-ups');
  estilizarBotao(btnGuiaMenu, '#5e35b1', '#ffffff', 180);
  btnGuiaMenu.mousePressed(Guia);

  // Botão da Aba Guia
  btnVoltarGuia = createButton('Voltar');
  estilizarBotao(btnVoltarGuia, '#37474f', '#ffffff', 170);
  btnVoltarGuia.mousePressed(Menu);

  // Botões da Tela de Morte
  btnReiniciar = createButton('Reiniciar');
  estilizarBotao(btnReiniciar, '#2e7d32', '#ffffff', 170);
  btnReiniciar.mousePressed(Startandopartida);

  btnVoltarMenu = createButton('Menu');
  estilizarBotao(btnVoltarMenu, '#37474f', '#ffffff', 170);
  btnVoltarMenu.mousePressed(Retornarmenu);

  Preparandopartida();
  Menu();
}

function Ativarjogador2() {
  jogador2Ativo = !jogador2Ativo;
  atualizarLabelBotaoJogador2();
}

function Guia() {
  estadoJogo = 'guia';
  mostrarBotoesGuia();
}

function Menu() {
  estadoJogo = 'menu';
  mostrarBotoesMenu();
}

function Retornarmenu() {
  Preparandopartida();
  Menu();
}

function Preparandopartida() {
  municao1 = [];
  municao2 = [];
  balasInimigos = [];
  inimigos = [];
  powerUps = [];
  ultimoPowerUp = millis();

  tempoDecorridoMs = 0;
  ultimoFrameMs = millis();
  ondasVencidas = 0;

  // Proporção das naves dos jogadores (~0.83 largura/altura)
  n1 = new Nave(
    width * 0.5 - 55,
    height - 105,
    50,
    60,
    3.5,
    Globais.NORTE,
    100
  );
  estadoP1 = criarEstadoJogador(n1, [255, 70, 70]);

  h1 = new Hud(20, height - 44, 130, 16, 'green');
  h1.setTexto('P1');

  if (jogador2Ativo) {
    const posX2 = min(width - 60, n1.getPosX() + 70);
    const posY2 = n1.getPosY();
    n2 = new Nave(posX2, posY2, 50, 60, 3.5, Globais.NORTE, 100);
    estadoP2 = criarEstadoJogador(n2, [0, 220, 255]);

    h2 = new Hud(width - 150, height - 44, 130, 16, 'blue');
    h2.setTexto('P2');
  } else {
    n2 = null;
    estadoP2 = null;
    h2 = null;
  }

  iniciarOnda(1);
  posicionarElementosUI();
}

function Startandopartida() {
  Preparandopartida();
  estadoJogo = 'jogando';
  ultimoFrameMs = millis();
  esconderTodosBotoes();
}

function iniciarOnda(numeroOnda) {
  ondaAtual = numeroOnda;

  // Alterna conjuntos: ondas ímpares = Conjunto A, ondas pares = Conjunto B
  const usarConjuntoA = numeroOnda % 2 === 1;
  const spriteComumOnda = usarConjuntoA ? sprites.comumA : sprites.comumB;
  const spriteBossOnda = usarConjuntoA ? sprites.bossA : sprites.bossB;

  // Vida dos inimigos comuns começa em 5 e aumenta em 10 a cada onda
  vidaComumOnda = 5 + (numeroOnda - 1) * 10;

  if (numeroOnda === 1) {
    multiplicadorDanoInimigo = 1;
    intervaloTiroInimigoAtual = 1400; // tiro lento no início
  } else {
    multiplicadorDanoInimigo += 0.25; // +25% de dano por onda
    intervaloTiroInimigoAtual = max(350, intervaloTiroInimigoAtual - 200); // atira mais rápido a cada onda
  }

  inimigos = [];
  const totalNormais = min(8, 2 + numeroOnda);

  for (let i = 0; i < totalNormais; i++) {
    const fracX = (i + 1) / (totalNormais + 1);
    const x = width * fracX - 22;
    const y = random(height * 0.12, height * 0.35);
    const cor = i % 2 === 0 ? 'purple' : 'indigo';
    const velBase = random(1.8, 2.8) + (numeroOnda - 1) * 0.25;

    const ini = new Inimigo(
      x,
      y,
      44,
      44,
      velBase,
      Globais.SUL,
      vidaComumOnda,
      cor
    );
    Ondasdeinimigos(ini, vidaComumOnda, false, spriteComumOnda);
    inimigos.push(ini);
  }

  // Boss sempre tem 5x mais vida que os inimigos comuns
  const vidaBoss = vidaComumOnda * 5;
  const especial = new InimigoEspecial(width * 0.5 - 38, height * 0.14);
  if (typeof especial.setLargura === 'function') especial.setLargura(76);
  if (typeof especial.setAltura === 'function') especial.setAltura(76);
  Ondasdeinimigos(especial, vidaBoss, true, spriteBossOnda);
  inimigos.push(especial);
}

function Ondasdeinimigos(ini, vidaTotal, ehBoss, spriteImg) {
  if (typeof ini.setEnergiaMax === 'function') ini.setEnergiaMax(vidaTotal);
  if (typeof ini.setEnergia === 'function') ini.setEnergia(vidaTotal);
  ini._vidaAtual = vidaTotal;
  ini._vidaMax = vidaTotal;
  ini._ehBoss = ehBoss;
  ini._sprite = spriteImg;
  ini._ultimoTiro = millis() + random(0, intervaloTiroInimigoAtual);
  ini._danoBase = round(10 * multiplicadorDanoInimigo);
}

function Especial(estado, quantidade) {
  estado.especial = min(estado.especialMax, estado.especial + quantidade);
}

function aplicarDanoInimigo(
  ini,
  dano,
  estadoAtacante,
  contarParaEspecial = true
) {
  const jaEstavaVivo = inimigoEstaVivo(ini);
  ini.receberDano(dano);
  if (typeof ini._vidaAtual === 'number') {
    ini._vidaAtual -= dano;
    if (
      ini._vidaAtual <= 0 &&
      typeof ini.estaViva === 'function' &&
      ini.estaViva()
    ) {
      if (typeof ini.setEnergia === 'function') ini.setEnergia(0);
    }
  }

  if (
    contarParaEspecial &&
    jaEstavaVivo &&
    !inimigoEstaVivo(ini) &&
    estadoAtacante
  ) {
    Especial(estadoAtacante, GANHO_ESPECIAL_ABATE);
  }
}

function inimigoEstaVivo(ini) {
  if (typeof ini._vidaAtual === 'number') {
    return ini._vidaAtual > 0 && ini.estaViva();
  }
  return ini.estaViva();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  posicionarElementosUI();
}

function formatarTempo(ms) {
  const totalSegundos = floor(max(0, ms) / 1000);
  const minutos = floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return `${nf(minutos, 2)}:${nf(segundos, 2)}`;
}

// --- Funções de Renderização dos Sprites ---

function desenharNaveJogador(nave, imgSprite) {
  if (!imgSprite) {
    nave.show();
    return;
  }

  const x = nave.getPosX();
  const y = nave.getPosY();
  const w = nave.getLargura();
  const h = nave.getAltura();

  push();
  imageMode(CENTER);
  translate(x + w * 0.5, y + h * 0.5);
  // Gira 180° para a frente da nave apontar para o norte (cima)
  rotate(PI);
  image(imgSprite, 0, 0, w, h);
  pop();
}

function desenharInimigo(ini) {
  if (!ini._sprite) {
    ini.show();
    return;
  }

  const x = ini.getPosX();
  const y = ini.getPosY();
  const w = ini.getLargura();
  const h = ini.getAltura();

  push();
  imageMode(CORNER);
  image(ini._sprite, x, y, w, h);

  // Barra de vida discreta acima do inimigo
  if (typeof ini._vidaMax === 'number' && ini._vidaMax > 0) {
    const vidaAtual = max(0, ini._vidaAtual);
    const prop = constrain(vidaAtual / ini._vidaMax, 0, 1);
    const barraW = w;
    const barraH = ini._ehBoss ? 6 : 4;
    const barraY = max(2, y - barraH - 4);

    noStroke();
    fill(30, 30, 35, 190);
    rect(x, barraY, barraW, barraH, 2);
    fill(ini._ehBoss ? color(255, 70, 90) : color(255, 190, 50));
    rect(x, barraY, barraW * prop, barraH, 2);
  }
  pop();
}

function desenharBalaJogador(bala, imgSprite) {
  if (!imgSprite) {
    bala.show();
    return;
  }

  const x = bala.getPosX();
  const y = bala.getPosY();
  const w = typeof bala.getLargura === 'function' ? bala.getLargura() : 8;
  const h = typeof bala.getAltura === 'function' ? bala.getAltura() : 16;
  const angulo = typeof bala._anguloLeque === 'number' ? bala._anguloLeque : 0;

  // Recorta apenas a região central útil da imagem do tiro (removendo bordas largas)
  const cropW = imgSprite.width * 0.16;
  const cropH = imgSprite.height * 0.92;
  const cropX = (imgSprite.width - cropW) * 0.5;
  const cropY = (imgSprite.height - cropH) * 0.5;

  push();
  imageMode(CENTER);
  translate(x + w * 0.5, y + h * 0.5);
  rotate(angulo);
  image(
    imgSprite,
    0,
    0,
    max(10, w * 1.35),
    max(24, h * 1.6),
    cropX,
    cropY,
    cropW,
    cropH
  );
  pop();
}

function desenharBalaInimigo(bala) {
  const ehBoss = Boolean(bala._ehTiroBoss);
  const imgSprite = ehBoss ? sprites.tiroBoss : sprites.tiroComum;

  if (!imgSprite) {
    bala.show();
    return;
  }

  const x = bala.getPosX();
  const y = bala.getPosY();
  const w = typeof bala.getLargura === 'function' ? bala.getLargura() : 12;
  const h = typeof bala.getAltura === 'function' ? bala.getAltura() : 12;

  push();
  imageMode(CENTER);

  if (ehBoss) {
    const cropSize = min(imgSprite.width, imgSprite.height) * 0.85;
    const cropX = (imgSprite.width - cropSize) * 0.5;
    const cropY = (imgSprite.height - cropSize) * 0.5;
    const diam = max(34, max(w, h) * 2.4);
    image(
      imgSprite,
      x + w * 0.5,
      y + h * 0.5,
      diam,
      diam,
      cropX,
      cropY,
      cropSize,
      cropSize
    );
  } else {
    // Recorta o núcleo do Tiro comun.png centralizado na imagem
    const cropSize = min(imgSprite.width, imgSprite.height) * 0.52;
    const cropX = (imgSprite.width - cropSize) * 0.5;
    const cropY = (imgSprite.height - cropSize) * 0.54;
    const diam = max(18, max(w, h) * 1.5);
    image(
      imgSprite,
      x + w * 0.5,
      y + h * 0.5,
      diam,
      diam,
      cropX,
      cropY,
      cropSize,
      cropSize
    );
  }
  pop();
}

function draw() {
  Background();

  if (estadoJogo === 'menu') {
    desenharTelaMenu();
    return;
  }

  if (estadoJogo === 'guia') {
    desenharTelaGuia();
    return;
  }

  if (estadoJogo === 'morte') {
    desenharTelaMorte();
    return;
  }

  // estadoJogo === "jogando"
  const agora = millis();
  tempoDecorridoMs += max(0, agora - ultimoFrameMs);
  ultimoFrameMs = agora;

  if (!n1) return;

  const equipeDerrotada = jogador2Ativo
    ? !n1.estaViva() && (!n2 || !n2.estaViva())
    : !n1.estaViva();

  if (equipeDerrotada) {
    estadoJogo = 'morte';
    mostrarBotoesMorte();
    desenharTelaMorte();
    return;
  }

  if (n1.estaViva()) {
    const cmd1 = Controles.lerJogador('jogador1');
    moverNaveComVelocidade(n1, cmd1, estadoP1);
    atualizarDesenharEspecial(n1, estadoP1);
    desenharNaveJogador(n1, sprites.naveP1);

    dispararAutomaticoJogador(n1, estadoP1, municao1);
    processarBotaoEspecial(cmd1, estadoP1);
  }

  if (jogador2Ativo && n2 && n2.estaViva()) {
    const cmd2 = Controles.lerJogador('jogador2');
    moverNaveComVelocidade(n2, cmd2, estadoP2);
    atualizarDesenharEspecial(n2, estadoP2);
    desenharNaveJogador(n2, sprites.naveP2);

    dispararAutomaticoJogador(n2, estadoP2, municao2);
    processarBotaoEspecial(cmd2, estadoP2);
  }

  atualizarInimigos();
  verificarAvancoDeOnda();
  atualizarPowerUps();
  atualizarMunicao();
  executaColisao();
  atualizarHud();
  exibirHudOnda();
}

function desenharTelaMenu() {
  push();
  const cx = width * 0.5;
  const cy = height * 0.5;

  fill(22, 26, 44, 215);
  stroke(120, 110, 210);
  strokeWeight(2);
  rectMode(CENTER);
  rect(cx, cy + 22, min(420, width - 40), 275, 14);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(32);
  textStyle(BOLD);
  text('CO-OP SHOOTER', cx, cy - 78);

  fill(205, 215, 245);
  textSize(13);
  textStyle(NORMAL);
  text(
    jogador2Ativo
      ? 'Modo: 2 Jogadores (Co-op Ativado)'
      : 'Modo: 1 Jogador (Clique em Iniciar Coop para 2P)',
    cx,
    cy - 50
  );
  pop();
}

function desenharItemPowerUpGuia(x, y, corTint, label, descricao) {
  push();
  imageMode(CENTER);
  if (sprites.powerUp && sprites.powerUp.width > 0) {
    tint(corTint);
    image(sprites.powerUp, x, y, 26, 26);
    noTint();
  } else {
    noStroke();
    fill(corTint);
    ellipse(x, y, 20, 20);
  }

  noStroke();
  textAlign(LEFT, CENTER);
  textSize(12.5);
  fill(corTint);
  textStyle(BOLD);
  text(`${label}: `, x + 20, y);

  const larguraLabel = textWidth(`${label}: `);
  fill(235, 240, 255);
  textStyle(NORMAL);
  text(descricao, x + 20 + larguraLabel, y);
  pop();
}

function desenharTelaGuia() {
  push();
  const cx = width * 0.5;
  const cy = height * 0.5;
  const painelW = min(540, width - 32);
  const painelH = min(430, height - 32);
  const esqX = cx - painelW * 0.5 + 28;

  fill(18, 22, 38, 232);
  stroke(135, 115, 230);
  strokeWeight(2);
  rectMode(CENTER);
  rect(cx, cy, painelW, painelH, 14);

  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(24);
  textStyle(BOLD);
  text('CONTROLES & POWER-UPS', cx, cy - painelH * 0.5 + 32);

  // Controles dos jogadores
  textAlign(LEFT, CENTER);
  fill(155, 195, 255);
  textSize(14);
  textStyle(BOLD);
  text(
    'CONTROLES (tiro principal é automático)',
    esqX,
    cy - painelH * 0.5 + 72
  );

  fill(235, 240, 255);
  textSize(12.5);
  textStyle(NORMAL);
  text(
    '• Jogador 1 (Vermelho): Setas para mover  |  ESPAÇO ativa o Especial',
    esqX,
    cy - painelH * 0.5 + 98
  );
  text(
    '• Jogador 2 (Azul): W, A, S, D para mover  |  F ativa o Especial',
    esqX,
    cy - painelH * 0.5 + 120
  );

  // Power-ups por cor
  fill(155, 195, 255);
  textSize(14);
  textStyle(BOLD);
  text('POWER-UPS (orbes)', esqX, cy - painelH * 0.5 + 158);

  const baseOrbeX = esqX + 14;
  const baseOrbeY = cy - painelH * 0.5 + 190;
  const espacoLinha = 34;

  desenharItemPowerUpGuia(
    baseOrbeX,
    baseOrbeY,
    color(46, 204, 113),
    'Verde',
    'Recupera vida'
  );
  desenharItemPowerUpGuia(
    baseOrbeX,
    baseOrbeY + espacoLinha,
    color(255, 165, 50),
    'Laranja',
    '+1 tiro em leque (até 5x)'
  );
  desenharItemPowerUpGuia(
    baseOrbeX,
    baseOrbeY + espacoLinha * 2,
    color(90, 200, 255),
    'Azul / Ciano',
    '+velocidade de movimento e disparo'
  );
  desenharItemPowerUpGuia(
    baseOrbeX,
    baseOrbeY + espacoLinha * 3,
    color(255, 85, 85),
    'Vermelho',
    '+5 dano no tiro e +0,5s no Especial'
  );

  pop();
}

function desenharTelaMorte() {
  push();
  fill(18, 12, 16, 175);
  rect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.5;

  fill(36, 24, 30, 235);
  stroke(210, 65, 85);
  strokeWeight(2);
  rectMode(CENTER);
  rect(cx, cy, min(440, width - 40), 275, 14);

  noStroke();
  fill(255, 85, 105);
  textAlign(CENTER, CENTER);
  textSize(30);
  textStyle(BOLD);
  text('FIM DE JOGO', cx, cy - 92);

  fill(240);
  textSize(17);
  textStyle(NORMAL);
  text(`Ondas vencidas: ${ondasVencidas}`, cx, cy - 42);
  text(`Tempo de jogo: ${formatarTempo(tempoDecorridoMs)}`, cx, cy - 10);
  text(`Parou na Onda ${ondaAtual}`, cx, cy + 20);
  pop();
}

function moverNaveComVelocidade(nave, cmd, estado) {
  const velOriginal =
    typeof nave.getVelocidade === 'function' ? nave.getVelocidade() : 3.5;
  const fator = velOriginal > 0 ? estado.velocidadeAtual / velOriginal : 1;

  if (typeof nave.setVelocidade === 'function') {
    nave.setVelocidade(estado.velocidadeAtual);
    nave.mover(cmd);
    nave.setVelocidade(velOriginal);
    return;
  }

  const antesX = nave.getPosX();
  const antesY = nave.getPosY();
  nave.mover(cmd);
  const deltaX = (nave.getPosX() - antesX) * fator;
  const deltaY = (nave.getPosY() - antesY) * fator;
  nave.setPosX(constrain(antesX + deltaX, 0, width - nave.getLargura()));
  nave.setPosY(constrain(antesY + deltaY, 0, height - nave.getAltura()));
}

function clonarBalaComOffset(balaBase, nave, offsetX, danoBala, anguloRad = 0) {
  const baseX =
    typeof balaBase.getPosX === 'function'
      ? balaBase.getPosX()
      : nave.getPosX() + nave.getLargura() * 0.5;
  const baseY =
    typeof balaBase.getPosY === 'function'
      ? balaBase.getPosY()
      : nave.getPosY();
  const novaX = constrain(baseX + offsetX, 0, width);

  if (typeof Bala === 'function') {
    const velBala =
      typeof balaBase.getVelocidade === 'function'
        ? balaBase.getVelocidade()
        : typeof balaBase.velocidade === 'number'
        ? balaBase.velocidade
        : 6;
    const mira =
      typeof nave.getMira === 'function' ? nave.getMira() : Globais.NORTE;
    const larguraBala =
      typeof balaBase.getLargura === 'function' ? balaBase.getLargura() : 8;
    const alturaBala =
      typeof balaBase.getAltura === 'function' ? balaBase.getAltura() : 14;

    try {
      const novaBala = new Bala(
        novaX,
        baseY,
        larguraBala,
        alturaBala,
        velBala,
        mira,
        danoBala
      );
      if (typeof novaBala.setDano === 'function') {
        novaBala.setDano(danoBala);
      }
      novaBala._danoCustom = danoBala;
      novaBala._anguloLeque = anguloRad;
      return novaBala;
    } catch (e) {
      // Fallback caso o construtor da classe Bala tenha outra assinatura
    }
  }

  balaBase._danoCustom = danoBala;
  balaBase._anguloLeque = anguloRad;
  return balaBase;
}

function configurarBalaSaida(bala, offsetX, danoAtual, anguloRad) {
  if (!bala) return;
  if (typeof bala.setPosX === 'function') {
    bala.setPosX(constrain(bala.getPosX() + offsetX, 0, width));
  }
  if (typeof bala.setDano === 'function') {
    bala.setDano(danoAtual);
  }
  bala._danoCustom = danoAtual;
  bala._anguloLeque = anguloRad;
}

function dispararAutomaticoJogador(nave, estado, arrayMunicao) {
  const agora = millis();
  if (agora - estado.ultimoTiro < estado.intervaloTiro) return;

  const danoAtual = estado.danoTiro;
  const balaBase = nave.atirar(danoAtual);
  if (!balaBase) return;

  estado.ultimoTiro = agora;
  const qtd = estado.qtdBalas;

  // 1 ou 2 balas: saem retas, lado a lado
  if (qtd <= 2) {
    const espacamentoReto = 12;
    const offsetX = qtd === 1 ? 0 : (0 - 0.5) * espacamentoReto;
    configurarBalaSaida(balaBase, offsetX, danoAtual, 0);
    arrayMunicao.push(balaBase);

    if (qtd === 2) {
      const offsetX2 = (1 - 0.5) * espacamentoReto;
      arrayMunicao.push(
        clonarBalaComOffset(balaBase, nave, offsetX2 - offsetX, danoAtual, 0)
      );
    }
    return;
  }

  // 3 ou mais balas: uma sai reta do centro e as demais abrem levemente em leque
  const passoAngulo = 0.14; // inclinação suave em radianos (~8° por nível de abertura)
  const espacamentoLeque = 10;

  for (let k = 0; k < qtd; k++) {
    const deslocamentoCentro = k - (qtd - 1) * 0.5;
    const ehCentro = abs(deslocamentoCentro) < 0.001;
    const angulo = ehCentro ? 0 : deslocamentoCentro * passoAngulo;
    const offsetX = deslocamentoCentro * espacamentoLeque;

    if (k === 0) {
      configurarBalaSaida(balaBase, offsetX, danoAtual, angulo);
      arrayMunicao.push(balaBase);
    } else {
      arrayMunicao.push(
        clonarBalaComOffset(balaBase, nave, offsetX, danoAtual, angulo)
      );
    }
  }
}

function moverBalaJogador(bala, nave) {
  const mira =
    nave && typeof nave.getMira === 'function' ? nave.getMira() : Globais.NORTE;
  const angulo = typeof bala._anguloLeque === 'number' ? bala._anguloLeque : 0;

  bala.automover(mira.sentido, mira.eixo);

  if (
    angulo !== 0 &&
    typeof bala.getPosX === 'function' &&
    typeof bala.setPosX === 'function'
  ) {
    const velBala =
      typeof bala.getVelocidade === 'function'
        ? bala.getVelocidade()
        : typeof bala.velocidade === 'number'
        ? bala.velocidade
        : 6;
    const passoLateral = sin(angulo) * velBala;
    bala.setPosX(bala.getPosX() + passoLateral);
  }
}

function processarBotaoEspecial(cmd, estado) {
  if (!cmd.tiro) {
    estado.teclaEspecialLiberada = true;
    return;
  }

  if (estado.teclaEspecialLiberada && estado.especial >= estado.especialMax) {
    const agora = millis();
    estado.teclaEspecialLiberada = false;
    estado.especial = 0;
    estado.feixeAtivoAte = agora + estado.duracaoEspecialMs;
    estado.ultimoTiqueFeixe = agora - INTERVALO_TIQUE_FEIXE_MS;
  }
}

function EspecialAtivo(estado) {
  return estado && millis() < estado.feixeAtivoAte;
}

function atualizarDesenharEspecial(nave, estado) {
  if (!EspecialAtivo(estado)) return;

  const agora = millis();
  const centroX = nave.getPosX() + nave.getLargura() * 0.5;
  const topoNaveY = nave.getPosY();
  const pulso = sin(agora * 0.05) * 6;
  const larguraExterna = 44 + pulso;
  const larguraMedia = 24 + pulso * 0.5;
  const larguraNucleo = 10;

  const [r, g, b] = estado.corFeixe;

  push();
  noStroke();

  fill(r, g, b, 70);
  rect(centroX - larguraExterna * 0.5, 0, larguraExterna, topoNaveY);

  fill(r, g, b, 160);
  rect(centroX - larguraMedia * 0.5, 0, larguraMedia, topoNaveY);

  fill(255, 255, 255, 240);
  rect(centroX - larguraNucleo * 0.5, 0, larguraNucleo, topoNaveY);

  fill(r, g, b, 140);
  ellipse(centroX, topoNaveY, larguraExterna * 1.2, 26);
  fill(255, 255, 255, 245);
  ellipse(centroX, topoNaveY, larguraMedia * 0.8, 14);
  pop();

  const aplicarTiqueAgora =
    agora - estado.ultimoTiqueFeixe >= INTERVALO_TIQUE_FEIXE_MS;
  if (aplicarTiqueAgora) {
    estado.ultimoTiqueFeixe = agora;
  }

  const danoPorTique = estado.danoTiro * 2;
  const feixeMinX = centroX - larguraExterna * 0.5;
  const feixeMaxX = centroX + larguraExterna * 0.5;

  for (let j = inimigos.length - 1; j >= 0; j--) {
    const ini = inimigos[j];
    const iniMinX = ini.getPosX();
    const iniMaxX = ini.getPosX() + ini.getLargura();
    const iniMaxY = ini.getPosY() + ini.getAltura();

    const colideHorizontal = iniMaxX >= feixeMinX && iniMinX <= feixeMaxX;
    const acimaDaNave = iniMaxY >= 0 && ini.getPosY() <= topoNaveY;

    if (colideHorizontal && acimaDaNave) {
      if (aplicarTiqueAgora) {
        aplicarDanoInimigo(ini, danoPorTique, estado, true);
      }

      push();
      noStroke();
      fill(255, 255, 255, 220);
      ellipse(
        ini.getPosX() + ini.getLargura() * 0.5,
        iniMaxY,
        random(18, 30),
        random(10, 18)
      );
      pop();
    }
  }
}

function atualizarInimigos() {
  const agora = millis();

  for (let i = inimigos.length - 1; i >= 0; i--) {
    const ini = inimigos[i];
    ini.automover();
    desenharInimigo(ini);

    if (typeof ini._ultimoTiro !== 'number') {
      ini._ultimoTiro = agora;
    }

    if (agora - ini._ultimoTiro >= intervaloTiroInimigoAtual) {
      ini._ultimoTiro = agora;
      const danoTiro = ini._danoBase || round(10 * multiplicadorDanoInimigo);
      const tiroIni = ini.atirar(danoTiro);
      if (tiroIni) {
        if (typeof tiroIni.setDano === 'function') {
          tiroIni.setDano(danoTiro);
        }
        tiroIni._ehTiroBoss = Boolean(ini._ehBoss);
        if (tiroIni._ehTiroBoss) {
          if (typeof tiroIni.setLargura === 'function') tiroIni.setLargura(20);
          if (typeof tiroIni.setAltura === 'function') tiroIni.setAltura(20);
        }
        balasInimigos.push(tiroIni);
      }
    }

    if (!inimigoEstaVivo(ini)) {
      inimigos.splice(i, 1);
    }
  }
}

function verificarAvancoDeOnda() {
  if (inimigos.length === 0) {
    ondasVencidas += 1;
    iniciarOnda(ondaAtual + 1);
  }
}

function criarPowerUpVariado(x, y, tamanho) {
  const tipo = random(TIPOS_POWERUP);
  const pu = new PowerUp(x, y, tamanho);
  pu._tipoPowerUp = tipo;
  return pu;
}

function desenharPowerUpVariado(pu) {
  const tipo = pu._tipoPowerUp || 'vida';
  const x = pu.getPosX();
  const y = pu.getPosY();
  const w = typeof pu.getLargura === 'function' ? pu.getLargura() : 25;
  const h = typeof pu.getAltura === 'function' ? pu.getAltura() : 25;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;

  let corTint = color(46, 204, 113); // vida: verde

  if (tipo === 'multitiro') {
    corTint = color(255, 165, 50); // multitiro: laranja
  } else if (tipo === 'velocidade') {
    corTint = color(90, 200, 255); // velocidade: azul/ciano
  } else if (tipo === 'dano') {
    corTint = color(255, 85, 85); // dano: vermelho
  }

  push();
  imageMode(CENTER);
  if (sprites.powerUp && sprites.powerUp.width > 0) {
    tint(corTint);
    const tamVisual = max(w, h) * 1.35;
    image(sprites.powerUp, cx, cy, tamVisual, tamVisual);
    noTint();
  } else {
    pu.show();
  }
  pop();
}

function aplicarPowerUpVariado(pu, nave, estado) {
  const tipo = pu._tipoPowerUp || 'vida';

  if (tipo === 'vida') {
    pu.aplicar(nave);
  } else if (tipo === 'multitiro') {
    estado.qtdBalas = min(5, estado.qtdBalas + 1);
  } else if (tipo === 'velocidade') {
    estado.velocidadeAtual = min(
      8.5,
      Number((estado.velocidadeAtual + 0.8).toFixed(2))
    );
    estado.intervaloTiro = max(110, round(estado.intervaloTiro * 0.78));
  } else if (tipo === 'dano') {
    estado.danoTiro += INCREMENTO_DANO_TIRO;
    estado.duracaoEspecialMs += INCREMENTO_TEMPO_ESPECIAL_MS;
  }
}

function atualizarPowerUps() {
  if (millis() - ultimoPowerUp > 6500) {
    ultimoPowerUp = millis();
    const xAleatorio = random(20, max(40, width - 42));
    powerUps.push(criarPowerUpVariado(xAleatorio, -20, 25));
  }

  for (let i = powerUps.length - 1; i >= 0; i--) {
    powerUps[i].automover();
    desenharPowerUpVariado(powerUps[i]);

    if (powerUps[i].foraDaTela()) {
      powerUps.splice(i, 1);
    }
  }
}

function atualizarMunicao() {
  for (let i = municao1.length - 1; i >= 0; i--) {
    moverBalaJogador(municao1[i], n1);
    desenharBalaJogador(municao1[i], sprites.tiroP1);
    if (municao1[i].foraDaTela()) {
      municao1.splice(i, 1);
    }
  }

  if (jogador2Ativo && n2) {
    for (let i = municao2.length - 1; i >= 0; i--) {
      moverBalaJogador(municao2[i], n2);
      desenharBalaJogador(municao2[i], sprites.tiroP2);
      if (municao2[i].foraDaTela()) {
        municao2.splice(i, 1);
      }
    }
  }

  for (let i = balasInimigos.length - 1; i >= 0; i--) {
    balasInimigos[i].automover(Globais.SUL.sentido, Globais.SUL.eixo);
    desenharBalaInimigo(balasInimigos[i]);
    if (balasInimigos[i].foraDaTela()) {
      balasInimigos.splice(i, 1);
    }
  }
}

function resolverColisaoJogadores() {
  if (!jogador2Ativo || !n1 || !n2 || !n1.estaViva() || !n2.estaViva()) return;
  if (!Colisor.verificar(n1, n2)) return;

  const cx1 = n1.getPosX() + n1.getLargura() * 0.5;
  const cy1 = n1.getPosY() + n1.getAltura() * 0.5;
  const cx2 = n2.getPosX() + n2.getLargura() * 0.5;
  const cy2 = n2.getPosY() + n2.getAltura() * 0.5;

  let dx = cx1 - cx2;
  let dy = cy1 - cy2;

  if (dx === 0 && dy === 0) {
    dx = 1;
  }

  const sobreposicaoX = (n1.getLargura() + n2.getLargura()) * 0.5 - abs(dx);
  const sobreposicaoY = (n1.getAltura() + n2.getAltura()) * 0.5 - abs(dy);

  if (sobreposicaoX > 0 && sobreposicaoY > 0) {
    if (sobreposicaoX < sobreposicaoY) {
      const empurrao = sobreposicaoX * 0.5;
      const sinalX = dx >= 0 ? 1 : -1;
      n1.setPosX(
        constrain(n1.getPosX() + sinalX * empurrao, 0, width - n1.getLargura())
      );
      n2.setPosX(
        constrain(n2.getPosX() - sinalX * empurrao, 0, width - n2.getLargura())
      );
    } else {
      const empurrao = sobreposicaoY * 0.5;
      const sinalY = dy >= 0 ? 1 : -1;
      n1.setPosY(
        constrain(n1.getPosY() + sinalY * empurrao, 0, height - n1.getAltura())
      );
      n2.setPosY(
        constrain(n2.getPosY() - sinalY * empurrao, 0, height - n2.getAltura())
      );
    }
  }
}

function obterDanoBalaJogador(bala, estado) {
  if (typeof bala._danoCustom === 'number') return bala._danoCustom;
  return estado ? estado.danoTiro : DANO_TIRO_INICIAL;
}

function executaColisao() {
  resolverColisaoJogadores();

  for (let i = municao1.length - 1; i >= 0; i--) {
    let atingiu = false;
    const danoBala1 = obterDanoBalaJogador(municao1[i], estadoP1);

    for (let j = inimigos.length - 1; j >= 0 && !atingiu; j--) {
      if (Colisor.verificar(municao1[i], inimigos[j])) {
        aplicarDanoInimigo(inimigos[j], danoBala1, estadoP1, true);
        atingiu = true;
      }
    }

    if (atingiu) {
      municao1.splice(i, 1);
    }
  }

  if (jogador2Ativo) {
    for (let i = municao2.length - 1; i >= 0; i--) {
      let atingiu = false;
      const danoBala2 = obterDanoBalaJogador(municao2[i], estadoP2);

      for (let j = inimigos.length - 1; j >= 0 && !atingiu; j--) {
        if (Colisor.verificar(municao2[i], inimigos[j])) {
          aplicarDanoInimigo(inimigos[j], danoBala2, estadoP2, true);
          atingiu = true;
        }
      }

      if (atingiu) {
        municao2.splice(i, 1);
      }
    }
  }

  for (let i = balasInimigos.length - 1; i >= 0; i--) {
    const danoBala =
      balasInimigos[i].getDano() || round(10 * multiplicadorDanoInimigo);

    if (n1.estaViva() && Colisor.verificar(balasInimigos[i], n1)) {
      n1.receberDano(danoBala);
      balasInimigos.splice(i, 1);
      continue;
    }

    if (
      jogador2Ativo &&
      n2 &&
      n2.estaViva() &&
      Colisor.verificar(balasInimigos[i], n2)
    ) {
      n2.receberDano(danoBala);
      balasInimigos.splice(i, 1);
    }
  }

  for (let i = inimigos.length - 1; i >= 0; i--) {
    const danoContato = round(15 * multiplicadorDanoInimigo);
    if (n1.estaViva() && Colisor.verificar(inimigos[i], n1)) {
      n1.receberDano(danoContato);
      aplicarDanoInimigo(inimigos[i], 20, estadoP1, true);
    }
    if (
      jogador2Ativo &&
      n2 &&
      n2.estaViva() &&
      Colisor.verificar(inimigos[i], n2)
    ) {
      n2.receberDano(danoContato);
      aplicarDanoInimigo(inimigos[i], 20, estadoP2, true);
    }
  }

  for (let i = powerUps.length - 1; i >= 0; i--) {
    if (n1.estaViva() && Colisor.verificar(powerUps[i], n1)) {
      aplicarPowerUpVariado(powerUps[i], n1, estadoP1);
      powerUps.splice(i, 1);
      continue;
    }

    if (
      jogador2Ativo &&
      n2 &&
      n2.estaViva() &&
      Colisor.verificar(powerUps[i], n2)
    ) {
      aplicarPowerUpVariado(powerUps[i], n2, estadoP2);
      powerUps.splice(i, 1);
    }
  }
}

function desenharBarraEspecial(x, y, largura, altura, estado, rotulo) {
  const ativo = EspecialAtivo(estado);
  const tempoRestante = max(0, estado.feixeAtivoAte - millis());
  const proporcao = ativo
    ? constrain(tempoRestante / max(1, estado.duracaoEspecialMs), 0, 1)
    : constrain(estado.especial / estado.especialMax, 0, 1);
  const pronto = estado.especial >= estado.especialMax;

  push();
  stroke(80);
  strokeWeight(1);
  fill(35, 40, 55);
  rect(x, y, largura, altura, 3);

  noStroke();
  if (ativo) {
    fill(0, 220, 255);
  } else {
    fill(pronto ? color(180, 70, 255) : color(130, 80, 210));
  }
  rect(x + 1, y + 1, max(0, (largura - 2) * proporcao), altura - 2, 2);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(10);
  textStyle(BOLD);
  let textoBarra = `${rotulo} ESPECIAL: ${estado.especial}/${estado.especialMax}`;
  if (ativo)
    textoBarra = `${rotulo} FEIXE (${(tempoRestante / 1000).toFixed(1)}s)`;
  else if (pronto) textoBarra = `${rotulo} ESPECIAL: PRONTO!`;

  text(textoBarra, x + largura * 0.5, y + altura * 0.5 + 0.5);
  pop();
}

function atualizarHud() {
  h1.atualizarBarra(n1.getEnergia(), n1.getEnergiaMax());
  h1.setTexto(
    `P1: ${n1.getEnergia()} | D:${estadoP1.danoTiro} | ${estadoP1.qtdBalas}x`
  );
  h1.show();
  desenharBarraEspecial(20, height - 24, 130, 14, estadoP1, 'P1');

  if (jogador2Ativo && h2 && n2) {
    h2.atualizarBarra(n2.getEnergia(), n2.getEnergiaMax());
    h2.setTexto(
      `P2: ${n2.getEnergia()} | D:${estadoP2.danoTiro} | ${estadoP2.qtdBalas}x`
    );
    h2.show();
    desenharBarraEspecial(width - 150, height - 24, 130, 14, estadoP2, 'P2');
  }
}

function exibirHudOnda() {
  push();
  fill(235, 240, 255);
  textAlign(CENTER, TOP);
  textSize(16);
  textStyle(BOLD);
  text(`ONDA ${ondaAtual}`, width * 0.5, 14);
  pop();
}
