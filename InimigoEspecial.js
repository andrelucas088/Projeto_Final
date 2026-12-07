class InimigoEspecial extends Inimigo {
  constructor(x, y) {
    super(x, y, 64, 36, 2, Globais.SUL, 60, "crimson");
    this.setCooldown(900);
  }

  show() {
    super.show();
    push();
    fill("white");
    textSize(11);
    textAlign(CENTER, CENTER);
    text(
      `BOSS HP: ${this.getEnergia()}`,
      this.getPosX() + this.getLargura() / 2,
      this.getPosY() + this.getAltura() / 2
    );
    pop();
  }
}