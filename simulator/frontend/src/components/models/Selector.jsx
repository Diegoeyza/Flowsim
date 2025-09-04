import BaseComponent from './BaseComponent';

export default class Selector extends BaseComponent {
  constructor(id) {
    super(id, "Selector");
    this.inputs = 1;
    this.outputs = 1;
    this.strategy = "priority";
    this.name = this.type
  }
}