class Fail{
    constructor(instance, sim, model){
        this.instance = instance;
        this.sim = sim;

        this.id = model.id;
        this.type = "Fail";
        this.activation_distribution = model.activation_distribution;
        this.activation = model.activation;
        this.duration_distribution = model.duration_distribution;
        this.duration = model.duration;

        this.activation_lamda = model.activation_lamda;
        this.activation_a = model.activation_a;
        this.activation_b = model.activation_b;
        this.activation_mu = model.activation_mu;
        this.activation_sigma = model.activation_sigma;
        this.activation_fixed_time = model.activation_fixed_time;

        this.duration_lamda = model.duration_lamda;
        this.duration_a = model.duration_a;
        this.duration_b = model.duration_b;
        this.duration_mu = model.duration_mu;
        this.duration_sigma = model.duration_sigma;
        this.duration_fixed_time = model.duration_fixed_time;
    }
    start(){
        
    }
}

module.exports = Fail;