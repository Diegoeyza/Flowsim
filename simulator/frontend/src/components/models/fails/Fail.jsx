export default class Fail{
    constructor(component_id, model) {
    this.id = `Fail-${component_id}-${model.fails.length}`;
    this.type = "Fail";
    this.activation_distribution = "Uniform";
    this.activation = 0;
    this.duration_distribution = "Uniform";
    this.duration = 0;
    this.model = model;

    this.activation_lambda = 1; // Exp
    this.activation_a = 1; // Uni
    this.activation_b = 1;
    this.activation_mu = 1; // Norm
    this.activation_sigma = 1;
    this.activation_fixed_time = 1;

    this.duration_lambda = 1; // Exp
    this.duration_a = 1; // Uni
    this.duration_b = 1;
    this.duration_mu = 1; // Norm
    this.duration_sigma = 1;
    this.duration_fixed_time = 1;
  }
}