class Hud extends Entidade {
  #cor;
  #borda;
  #texto;
  #temTexto;
  #larguraMax;

  constructor(x, y, l, a, cor, borda = "black") {
    super(x, y, l, a);
    this.#cor = cor;
    this.#borda = borda;
    this.#texto = "";
    this.#temTexto = false;
    this.#larguraMax = l;
  }

  atualizarBarra(energiaAtual, energiaMax) {
    const proporcao = constrain(energiaAtual / energiaMax, 0, 1);
    this.setLargura(this.#larguraMax * proporcao);

    if (proporcao > 0.5) {
      this.#cor = "green";
    } else if (proporcao > 0.25) {
      this.#cor = "orange";
    } else {
      this.#cor = "red";
    }
  }

  show() {
    push();
    // Fundo/borda da barra completa
    stroke(this.#borda);
    noFill();
    rect(this.getPosX(), this.getPosY(), this.#larguraMax, this.getAltura());

    // Preenchimento atual
    noStroke();
    fill(this.#cor);
    rect(this.getPosX(), this.getPosY(), this.getLargura(), this.getAltura());

    if (this.#temTexto && this.#texto) {
      fill("black");
      textSize(11);
      textAlign(LEFT, CENTER);
      text(
        this.#texto,
        this.getPosX() + 4,
        this.getPosY() + this.getAltura() / 2
      );
    }
    pop();
  }

  getCor() {
    return this.#cor;
  }

  setCor(c) {
    this.#cor = c;
  }

  setTexto(txt) {
    this.#texto = txt;
    this.#temTexto = Boolean(txt);
  }

  getTexto() {
    return this.#texto;
  }
}