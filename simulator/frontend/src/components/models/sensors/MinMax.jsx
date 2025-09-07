import BaseSensor from "./BaseSensor";

export default class MinMax extends BaseSensor{
    constructor(component_id, model) {
    super(component_id, "MinMax");
    this.counts = {};
    this.model = model;
    this.min = 0;
    this.max = 0;
  }
}