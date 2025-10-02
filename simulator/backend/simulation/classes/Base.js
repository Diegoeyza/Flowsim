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

        this.failed = false;
        this.current_fails = 0;

        this.component_tracker = {} // target_elem_counter[instance.id] = 0 o 1, indicando el num de entrada o salida

        this.sensors = model.sensors;

        this.counter;
        this.flow;
        this.minMax;
        this.onPercentage;
        this.functioningPercentage;
    }

    sensor_check(id){
        if (id && this.counter) this.counter.check(id);
        if (id && this.flow) this.flow.check(id);
        if (this.minMax) this.minMax.check();
        if (this.onPercentage) this.onPercentage.check();
        if (this.functioningPercentage) this.functioningPercentage.check();
    }
}

module.exports = Base;