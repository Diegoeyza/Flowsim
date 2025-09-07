import BaseComponent from './BaseComponent';

export default class Generator extends BaseComponent{
  constructor(id) {
    super(id, "Generator");
    this.element = "Void"
    this.limited = false
    this.ammount = 1000;
    this.distribution = "uniform";
    this.fixed_time = 0;
    this.name = this.type;
    this.outputs = 1;
    this.attrs = {};
  }
}