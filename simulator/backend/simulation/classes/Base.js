class Base{
    constructor(model, sim) {
        this.id = model.id;
        //this.name = `${model.type} ${model.id}`;
        this.name = model.id;
        this.type = model.type;
        this.sim = sim;
        this.a = model.a;
        this.b = model.b;
        this.sigma = model.sigma;
        this.mu = model.mu;
        this.lambda = model.lamda;
        this.fixed_time = model.fixed_time;
        this.fails = model.fails || null;
        this.busy = false; // Also for fails
        this.current_fails = 0;

        this.target_component_counter = {} // target_elem_counter[instance.id] = 0 o 1, indicando el num de entrada o salida
        this.source_component_counter = {}

        this.Counter;
        this.Flow;
        this.MaxMin;
        this.OnPercentage;
        this.WorkingPercentage;
    }
}

module.exports = Base;