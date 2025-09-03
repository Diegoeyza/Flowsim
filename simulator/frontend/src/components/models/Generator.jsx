export default class Generator {
  constructor(id) {
    this.id = id;
    this.type = "Generador";
    this.interval = 1000;
    this.distribution = "uniform";
  }
}