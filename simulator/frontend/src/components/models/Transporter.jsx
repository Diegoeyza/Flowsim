import BaseComponent from './BaseComponent';

export default class Transporter extends BaseComponent{
  constructor(id) {
    super(id, "Transporter");
    this.mode = "Continuous";
    this.distribution = "Uniform";
    this.fixed_time = 1;
    this.continuous_max_time = 3;
    this.mobile_max_capacity = 1;
    this.mobile_max_time = 1;
    this.name = this.type;
    this.inputs = 1;
    this.outputs = 1;
  }
}