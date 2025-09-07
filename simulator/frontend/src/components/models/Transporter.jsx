import BaseComponent from './BaseComponent';

export default class Transporter extends BaseComponent{
  constructor(id) {
    super(id, "Transporter");
    this.mode = "Continuous";
    this.travel_time_distribution = "uniform";
    this.fixed_time = 0;
    this.continuous_max_time = 3;
    this.mobile_max_capacity = 0;
    this.mobile_max_time = 0;
    this.name = this.type;
    this.inputs = 1;
    this.outputs = 1;
  }
}