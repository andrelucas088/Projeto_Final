class Inimigo extends Nave {
  #direcaoX;
  #cor;

  constructor(x, y, l, a, vel, mira, energia, cor = "purple") {
    super(x, y, l, a, vel, mira, energia);
    this.#direcaoX = 1;
    this.#cor = cor;
  }

  automover() {
    const proximoX = this.getPosX() + this.#direcaoX * this.getVelocidade();

    if (proximoX <= 0) {
      this.setPosX(0);
      this.#direcaoX = 1;
    } else if (proximoX + this.getLargura() >= width) {
      this.setPosX(width - this.getLargura());
      this.#direcaoX = -1;
    } else {
      this.setPosX(proximoX);
    }
  }

  show() {
    push();
    fill(this.#cor);
    rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura());
    pop();
  }

  getCor() {
    return this.#cor;
  }
}