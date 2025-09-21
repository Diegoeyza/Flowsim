import BaseComponent from './BaseComponent';

export default class Queue extends BaseComponent{
  constructor(id) {
    super(id, "Queue");
    this.inputs = 1;
    this.outputs = 1;
    this.strategy = "FIFO";
    this.capacity = 0;
    this.limited = false;
    this.name = this.type;
    this.priority = [""];
    this.priority_field = "";
    this.order = "Descending";
  }
}