export default class Queue {
  constructor(id) {
    this.id = id;
    this.type = "Queue";
    this.strategy = "FIFO";
    this.capacity = Infinity;
  }
}