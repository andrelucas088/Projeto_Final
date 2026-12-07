class PowerUp extends Entidade {
  #valorCura;
  #velocidadeY;

  constructor(x, y, valorCura = 25) {
    super(x, y, 22, 22);
    this.#valorCura = valorCura;
    this.#velocidadeY = 1.5;
  }

  automover() {
    this.setPosY(this.getPosY() + this.#velocidadeY);
  }

  foraDaTela() {
    return this.getPosY() > height;
  }

  aplicar(nave) {
    nave.curar(this.#valorCura);
  }

  show() {
    push();
    fill("lime");
    rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura());
    fill("black");
    textSize(14);
    textAlign(CENTER, CENTER);
    text("+", this.getPosX() + this.getLargura() / 2, this.getPosY() + this.getAltura() / 2);
    pop();
  }
}