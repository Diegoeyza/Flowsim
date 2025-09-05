import BaseSensor from "./BaseSensor";

export default class Counter extends BaseSensor{
    constructor(component_id, model) {
    super(component_id, "Counter");
    this.counts = {}
    this.model = model
  }
}