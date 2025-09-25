//Separar en archivo para cada clase

const weightedChoice = (optProbObj) => {
    r = Math.random();

    let acc = 0
    for (const optProb of optProbObj){
        acc += optProb.prob;
        if (r < acc) return optProb.option;
    }
  }

class Base{
    constructor(model, sim) {
        this.sim = sim;
        this.a = model.a;
        this.b = model.b;
        this.sigma = model.sigma;
        this.mu = model.mu;
        this.lambda = model.lambda;
        this.fixed_time = model.fixed_time;
    }
}

class Generator extends Base{
    constructor(model, sim) {
        super(model, sim);

        this.id = model.id;
        this.type = model.type;
        this.on_demand = model.on_demand;
        this.element_id = model.element_id;
        this.limited = model.limited;
        this.ammount = model.ammount;
        this.distribution = model.distribution;
        this.attrs = model.attrs;
        this.element = model.element;

        this.sim.elem_outputs_counter[this.id] = 0;
    }

  start(){
    if (!this.on_demand){
        this.generate();
    }
  }

  generate(){
    let generation_time
    switch(this.distribution){
        case 'Uniform':
            generation_time = this.a + (this.b - this.a) * Math.random();
            break;
        case 'Exponential':
            generation_time = -Math.log(Math.random()) / this.lambda;
            break;
        case 'Normal':
            generation_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.sigma + this.mu;
            break;
        case 'Fixed':
            generation_time = this.fixed_time;
            break;
    }
    const t = Number(this.sim.time) + Number(generation_time)

    const elemVal = this.attrs.map((attr) => {
        if (attr.type != 'text'){
            return [attr.name, attr.value]
        } else {
            return [attr.name, weightedChoice(attr.value)]
        }
    })
    
    this.sim.schedule({time: t, action: () => this.generate(), element: {...Object.fromEntries(elemVal), name: this.element}, component: this.type, component_id: this.id})
    
  }
}

class Simulation{
    constructor(model){
        if (model.periodType === 'time') this.timeLimit = model.simulationTime;
        if (model.periodType === 'condition'){
            this.condition_amount = model.condition.amount;
            this.condition_element = model.condition.element;
        }
        this.time = 0;
        this.eventQueue = [];
        this.elem_outputs_counter = {};
    }

    schedule(event) {
        this.eventQueue.push(event);
        this.eventQueue.sort((a, b) => a.time - b.time);
    }

    run() {
        if (this.timeLimit){
            while (this.eventQueue.length > 0) {
                let event = this.eventQueue.shift();
                if (event.time > this.timeLimit) break;

                this.elem_outputs_counter[event.component_id] += 1
                this.time = event.time;
                console.log(this.time, event.component, event.element)
                event.action();
            }
            console.log(this.elem_outputs_counter)
        }
        if (this.condition_element && this.condition_amount) {
            while (this.condition_amount > 0) {
                let event = this.eventQueue.shift();
                console.log(event)
                if (event.component == 'Generator' && event.element.name == this.condition_element) {
                    this.condition_amount -= 1
                }
                if (this.condition_amount < 0) break;

                this.elem_outputs_counter[event.component_id] += 1
                this.time = event.time;
                console.log(this.time, event.component, event.element)
                event.action();
            }
            console.log(this.elem_outputs_counter)
        }
    }
}

module.exports = { Generator, Simulation };