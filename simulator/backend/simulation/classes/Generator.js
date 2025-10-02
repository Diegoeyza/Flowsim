const Base = require('./Base')

const weightedChoice = (optProbObj) => {
    const r = Math.random();

    let total_prob = 0;
    let acc = 0;

    for (const optProb of optProbObj){
        total_prob += optProb.prob;
    }

    for (const optProb of optProbObj){
        acc += (optProb.prob/total_prob);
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
        this.inner_element_counter = 1; //To assign ids
    
        this.sim.elem_outputs_counter[this.id] = 0;
    }

  start(){
    if (!this.on_demand){
        this.generate();
    }
    //console.log('Target components: ', this.target_components)
  }

  generate(){
    if (this.limited && this.ammount < 1) return;
    
    let generation_time
    switch(this.distribution){
        case 'Uniform':
            generation_time = this.a + (this.b - this.a) * Math.random();
            break;
        case 'Exponential':
            generation_time = -Math.log(Math.random()) / this.lambda;
            break;
        case 'Normal':
            generation_time = 0;
            while (generation_time <= 0){
                generation_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.sigma + this.mu;
            }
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

    // elemVal.info.n4 -> Time when elem arrives at component n4
    elemVal = {
        ...Object.fromEntries(elemVal),
        name: this.element,
        id: `${this.element} ${this.sim.element_count[this.element]}`,
        info: Object.fromEntries(this.sim.instances.map((instance) => ([instance.id, null])))
    }

    this.inner_element_counter += 1;
    this.sim.element_count[this.element] += 1;

    elemVal.info[this.name] = this.sim.time.toFixed(4);
    this.sim.info = {...this.sim.info, [elemVal.id]: elemVal.info}
    
    const action = () => {
        const failed = this.isFailed()
        this.generate()
        if(!failed){
            // console.log(`${`At time: ${t.toFixed(4)}`.padEnd(20)}  ${`Generator ${this.id}`.padEnd(20)}  Generates: ${elemVal.name} ${elemVal.id}`);
            this.sim.logs.push(`${`🌟 At time: ${t.toFixed(4)}`.padEnd(20)}  ${`Generator ${this.id}`.padEnd(20)}  Generates: ${elemVal.id}`)

            this.sim.elements.push(elemVal)
            this.target_components[0].receive([elemVal], this.id)

            // Check if target component ID is tracked in sensor
            this.sensor_check(this.component_tracker[this.target_components[0].id])
            //if (this.counter) {this.counter.check(this.component_tracker[this.target_components[0].id])}
            
            this.sim.elem_outputs_counter[this.id] += 1
        }
    }

    this.sim.schedule({time: t, action: action, element: elemVal, component: this.type, component_id: this.id})
    if (this.limited) this.ammount -= 1;
  }

  // When On demand
    provide(target_id){
        if (this.failed) return null;
        if (this.limited && this.ammount < 1) return null;

        let elemVal = this.attrs.map((attr) => {
            if (attr.type != 'text'){
                return [attr.name, attr.value]
            } else {
                return [attr.name, weightedChoice(attr.value)]
            }
        })

        elemVal = {
            ...Object.fromEntries(elemVal),
            name: this.element,
            id: `${this.element} ${this.sim.element_count[this.element]}`,
            info: Object.fromEntries(this.sim.instances.map((instance) => ([instance.id, null])))
        }

        this.inner_element_counter += 1;
        this.sim.element_count[this.element] += 1;

        elemVal.info[this.name] = this.sim.time.toFixed(4);
        this.sim.info = {...this.sim.info, [elemVal.id]: elemVal.info}

        this.sim.elements.push(elemVal)
        
        this.sim.elem_outputs_counter[this.id] += 1
        if (this.limited) this.ammount -= 1;
        // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Generator ${this.id}`.padEnd(20)}  Generates: ${elemVal.id}`);
        this.sim.logs.push(`${`🌟 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Generator ${this.id}`.padEnd(20)}  Generates: ${elemVal.id}`)

        // SENSOR
        this.sensor_check(this.component_tracker[target_id])
        //if (this.counter && target_id) {this.counter.check(this.component_tracker[target_id])}

        return elemVal;
    }
    check(){
        if (this.failed) return 0
        if (this.limited) return this.ammount;
        return 10000000
    }
    isFailed(){
        return this.failed
    }
}

module.exports = Generator;