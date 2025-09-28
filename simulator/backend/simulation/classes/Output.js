const Base = require('./Base')

class Output extends Base {
    constructor(model, sim){
        super(model, sim)

        this.source_components = [];
        this.sim.elem_outputs_counter[this.id] = 0;
        this.stats = {};
    }
    
    receive(elems){

        for (const elem of elems){
            if (this.sim.condition_element && this.sim.condition_amount && elem.name == this.sim.condition_element) this.sim.condition_amount -= 1;
            elem.info[this.id] = this.sim.time.toFixed(4);
            console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Output ${this.id}`.padEnd(20)}  Receives: ${elem.id}`);
            this.stats = { ...this.stats, [elem.id]: elem.info}

            this.sim.elem_outputs_counter[this.id] += 1;
            if (this.sim.condition_element && this.sim.condition_amount && this.sim.condition_amount == 0) break
        }
    }
}

module.exports = Output;