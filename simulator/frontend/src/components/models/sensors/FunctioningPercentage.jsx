import BaseSensor from "./BaseSensor";

export default class FunctioningPercentage extends BaseSensor{
    constructor(component_id, model) {
    super(component_id, "FunctioningPercentage");
    this.model = model;
    this.percentage = 0;
  }
}