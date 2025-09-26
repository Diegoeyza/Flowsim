const Base = require('./Base')

const weightedChoice = (optProbObj) => {
    r = Math.random();

    let acc = 0
    for (const optProb of optProbObj){
        acc += optProb.prob;
        if (r < acc) return optProb.option;
    }
}

class Generator extends Base{
    constructor(model, sim) {
        super(model, sim);

        this.on_demand = model.on_demand;
        this.element_id = model.element_id;
        this.limited = model.limited;
        this.ammount = model.ammount;
        this.distribution = model.distribution;
        this.attrs = model.attrs;
        this.element = model.element;

        this.target_components = [];
    
        this.sim.elem_outputs_counter[this.id] = 0;
    }

  start(){
    if (!this.on_demand){
        this.generate();
    }
  }

  generate(){
    if (this.limited && this.ammount < 1) return;
    
    //If generator isn't on demand 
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

    let elemVal = this.attrs.map((attr) => {
        if (attr.type != 'text'){
            return [attr.name, attr.value]
        } else {
            return [attr.name, weightedChoice(attr.value)]
        }
    })
    elemVal = {...Object.fromEntries(elemVal), name: this.element}
    
    const action = () => {
        this.generate()
        this.target_components[0].receive(elemVal)
    }

    this.sim.schedule({time: t, action: action, element: elemVal, component: this.type, component_id: this.id})
    this.sim.elem_outputs_counter[this.id] += 1
    if (this.limited) this.ammount -= 1;
  }
}

module.exports = Generator;