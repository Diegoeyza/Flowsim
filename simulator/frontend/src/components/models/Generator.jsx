export default class Generator {
  constructor(id) {
    this.id = id;
    this.type = "Generator";
    this.element = "Void"
    this.limited = false
    this.ammount = 1000;
    this.distribution = "uniform";
  }
}