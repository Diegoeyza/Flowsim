import BaseComponent from './BaseComponent';

export default class Generator extends BaseComponent{
  constructor(id) {
    super(id, "Generator");
    this.element = "";
    this.on_demand = false
    this.element_id = 0;
    this.limited = false
    this.ammount = 1000;
    this.distribution = "Uniform";
    this.generation_time_dist = "Uniform";
    this.name = this.type;
    this.outputs = 1;
    this.attrs = [];
  }
}