const Base = require('./Base')

class Output extends Base {
    constructor(model, sim){
        super(model, sim)

        this.source_components = [];
        this.sim.elem_outputs_counter[this.id] = 0;
        this.stats = {};
    }
    
    receive(elems, source_id){

        for (const elem of elems){
            if (this.failed) {
                // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Output ${this.id}`.padEnd(20)}  Rejects: ${elem.id} (Component fail)`);
                this.sim.logs.push(`${`🚨 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Output ${this.id}`.padEnd(20)}  Rejects: ${elem.id} (Component fail)`);
                continue;
            }

            if (this.sim.condition_element && this.sim.condition_amount && elem.name == this.sim.condition_element) this.sim.condition_amount -= 1;

            elem.info[this.name] = this.sim.time.toFixed(4);
            this.sim.info = {...this.sim.info, [elem.id]: elem.info};

            // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Output ${this.id}`.padEnd(20)}  Receives: ${elem.id}`);
            this.sim.logs.push(`${`📦 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Output ${this.id}`.padEnd(20)}  Receives: ${elem.id}`)
            this.stats = { ...this.stats, [elem.id]: elem.info}

            this.sim.elem_outputs_counter[this.id] += 1;

            // SENSOR
            // Pending so that if the sensor reaches it's condition, it cuts off the sim immediately, could return a bool
            //if (this.counter) this.counter.check(this.component_tracker[source_id]);
            this.sensor_check(this.component_tracker[source_id]);
            // Element sim condition
            if (this.sim.condition_element && this.sim.condition_amount && this.sim.condition_amount == 0) break
        }
    }
}

module.exports = Output;