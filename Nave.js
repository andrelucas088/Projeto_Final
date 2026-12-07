class Nave extends Entidade {
  #velocidade;
  #mira;
  #energia;
  #energiaMax;
  #cooldown;
  #ultimoTiro;

  constructor(x, y, l, a, vel, mira, energia) {
    super(x, y, l, a);
    this.#velocidade = vel;
    this.#mira = mira;
    this.#energia = energia;
    this.#energiaMax = energia;
    this.#cooldown = 300;
    this.#ultimoTiro = 0;
  }

  mover(sentido) {
    const novoX = this.getPosX() + sentido.dx * this.#velocidade;
    const novoY = this.getPosY() + sentido.dy * this.#velocidade;

    this.setPosX(constrain(novoX, 0, width - this.getLargura()));
    this.setPosY(constrain(novoY, 0, height - this.getAltura()));
  }

  atirar(dano = 10) {
    const agora = millis();

    if (agora - this.#ultimoTiro < this.#cooldown) {
      return null;
    }

    this.#ultimoTiro = agora;

    const larguraBala = 6;
    const alturaBala = 14;
    const centroX = this.getPosX() + this.getLargura() / 2 - larguraBala / 2;

    let posY = this.getPosY() - alturaBala;
    if (this.#mira === Globais.SUL) {
      posY = this.getPosY() + this.getAltura();
    }

    return new Bala(centroX, posY, larguraBala, alturaBala, 7, dano);
  }

  receberDano(valor) {
    this.#energia = Math.max(0, this.#energia - valor);
  }

  curar(valor) {
    this.#energia = Math.min(this.#energiaMax, this.#energia + valor);
  }

  estaViva() {
    return this.#energia > 0;
  }

  getEnergiaMax() {
    return this.#energiaMax;
  }

  setVelocidade(v) {
    this.#velocidade = v;
  }

  getVelocidade() {
    return this.#velocidade;
  }

  setMira(m) {
    this.#mira = m;
  }

  getMira() {
    return this.#mira;
  }

  getEnergia() {
    return this.#energia;
  }

  setEnergia(x) {
    this.#energia = x;
  }

  setCooldown(ms) {
    this.#cooldown = ms;
  }

  getCooldown() {
    return this.#cooldown;
  }

  setUltimoTiro(ms) {
    this.#ultimoTiro = ms;
  }

  getUltimoTiro() {
    return this.#ultimoTiro;
  }
}