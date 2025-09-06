export default class Fail{
    constructor(component_id, model) {
    this.id = `Fail-${component_id}-${model.fails.length}`;
    this.type = "Fail";
    this.activation_dist = "Uniform";
    this.activation = 0;
    this.duration_dist = "Uniform";
    this.duration = 0;
    this.model = model;
  }
}