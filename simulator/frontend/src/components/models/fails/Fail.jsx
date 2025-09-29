export default class Fail{
    constructor(component_id, model) {
    this.id = `Fail-${component_id}-${model.fails.length}`;
    this.type = "Fail";
    this.activation_distribution = "Uniform";
    this.activation = 0;
    this.duration_distribution = "Uniform";
    this.duration = 0;
    this.model = model;

    this.activation_lambda = 0; // Exp
    this.activation_a = 0; // Uni
    this.activation_b = 0;
    this.activation_mu = 0; // Norm
    this.activation_sigma = 0;
    this.activation_fixed_time = 0;

    this.duration_lambda = 0; // Exp
    this.duration_a = 0; // Uni
    this.duration_b = 0;
    this.duration_mu = 0; // Norm
    this.duration_sigma = 0;
    this.duration_fixed_time = 0;
  }
}