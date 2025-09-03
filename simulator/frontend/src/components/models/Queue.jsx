export default class Queue {
  constructor(id) {
    this.id = id;
    this.type = "Fila";
    this.strategy = "FIFO";
    this.capacity = Infinity;
  }
}