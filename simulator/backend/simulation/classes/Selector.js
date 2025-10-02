const Base = require('./Base')

class Selector extends Base{
    constructor(model, sim){
        super(model, sim)

        this.strategy = model.strategy;
        this.priority_order = model.priority_order;
        this.sim.elem_outputs_counter[this.id] = 0;

        this.target_components = {};
        // Key       Val
        // in-n9-0: instance -> 0: instance
        this.source_components = {};

        this.idx = 0;
    }

    // Cuando le piden
    provide(target_id){
        if (this.failed) {
            // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Can't select (Component fail)`);
            this.sim.logs.push(`${`🚨 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Can't select (Component fail)`);
            return null;
        }
        if (this.strategy == 'Priority') {
            for (const idx of this.priority_order){
                const instance = this.source_components[idx-1];
                const elem = instance.provide(this.id);

                if (elem == null) continue;

                this.sensor_check(this.component_tracker[instance.id])
                //if (this.counter) this.counter.check(this.component_tracker[instance.id])

                // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`);
                this.sim.logs.push(`${`🔀 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`)
                this.sim.elem_outputs_counter[this.id] += 1;
                elem.info[this.name] = this.sim.time.toFixed(4);
                this.sim.info = {...this.sim.info, [elem.id]: elem.info}

                this.sensor_check(this.component_tracker[target_id])
                //if (this.counter) this.counter.check(this.component_tracker[target_id])

                return elem;
            }
            return null
        } else {
            // Change to a for loop of source_components length, sees all source components once in the order it carries with this.idx
            for (let i = 0; i < Object.values(this.source_components).length; i++){
                const instance = this.source_components[this.idx];
                const elem = instance.provide(this.id);

                this.idx == Object.values(this.source_components).length - 1 ? this.idx = 0 : this.idx += 1;
                
                if (elem){

                    this.sensor_check(this.component_tracker[instance.id])
                    //if (this.counter) this.counter.check(this.component_tracker[instance.id])

                    // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`);
                    this.sim.logs.push(`${`🔀 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`)
                    this.sim.elem_outputs_counter[this.id] += 1;
                    elem.info[this.name] = this.sim.time.toFixed(4);
                    this.sim.info = {...this.sim.info, [elem.id]: elem.info}

                    this.sensor_check(this.component_tracker[target_id])
                    //if (this.counter) this.counter.check(this.component_tracker[target_id])

                    return elem;
                }
            }
            return null
        }
    }

    check(){
        if (this.failed) return 0;
        let count = 0;
        Object.values(this.source_components).forEach((instance) => count += instance.check())
        return count;
    }
}

module.exports = Selector;