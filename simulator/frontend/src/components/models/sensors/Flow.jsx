import BaseSensor from "./BaseSensor";

export default class Flow extends BaseSensor{
    constructor(component_id, model) {
    super(component_id, "Flow");
    this.model = model
    this.counts = {}
  }
}