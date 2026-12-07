class Bala extends Entidade {
  #velocidade;
  #dano;

  constructor(x, y, l, a, velocidade, dano) {
    super(x, y, l, a);
    this.#velocidade = velocidade;
    this.#dano = dano;
  }

  automover(sentido, eixo) {
    if (eixo === "y") {
      this.setPosY(this.getPosY() + sentido * this.#velocidade);
    } else {
      this.setPosX(this.getPosX() + sentido * this.#velocidade);
    }
  }

  foraDaTela() {
    const foraY = this.getPosY() < -this.getAltura() || this.getPosY() > height;
    const foraX = this.getPosX() < -this.getLargura() || this.getPosX() > width;
    return foraY || foraX;
  }

  setDano(d) {
    this.#dano = d;
  }

  getDano() {
    return this.#dano;
  }
}