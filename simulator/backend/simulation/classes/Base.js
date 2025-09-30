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
        this.lambda = model.lambda;
        this.fixed_time = model.fixed_time;
        this.fails = model.fails || null;
        this.busy = false; // Also for fails
        this.current_fails = 0;
    }
}

module.exports = Base;