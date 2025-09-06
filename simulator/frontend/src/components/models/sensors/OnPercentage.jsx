import BaseSensor from "./BaseSensor";

export default class OnPercentage extends BaseSensor{
    constructor(component_id, model) {
    super(component_id, "OnPercentage");
    this.model = model;
    this.percentage = 0;
  }
}