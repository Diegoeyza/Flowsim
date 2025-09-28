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
    provide(){
        // return Source_component.provide o algo asi
        if (this.strategy == 'Priority') {
            for (const idx of this.priority_order){
                const instance = this.source_components[idx-1];
                const elem = instance.provide();

                if (elem == null) continue;

                console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`);
                this.sim.logs.push(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`)
                this.sim.elem_outputs_counter[this.id] += 1;
                elem.info[this.name] = this.sim.time.toFixed(4);
                this.sim.info = {...this.sim.info, [elem.id]: elem.info}

                return elem;
            }
        } else {
            while (true) {
                const instance = this.source_components[this.idx];
                //console.log(this.source_components)
                const elem = instance.provide();

                this.idx == Object.values(this.source_components).length - 1 ? this.idx = 0 : this.idx += 1;
                
                if (elem){
                    console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`);
                    this.sim.logs.push(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Selector ${this.id}`.padEnd(20)}  Passes: ${elem.id}`)
                    this.sim.elem_outputs_counter[this.id] += 1;
                    elem.info[this.name] = this.sim.time.toFixed(4);
                    this.sim.info = {...this.sim.info, [elem.id]: elem.info}

                    return elem;
                }
            }
        }
    }

    check(){
        let count = 0;
        Object.values(this.source_components).forEach((instance) => count += instance.check())
        return count;
    }
}

module.exports = Selector;