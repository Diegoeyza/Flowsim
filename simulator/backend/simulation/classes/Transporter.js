const Base = require('./Base')

class Transporter extends Base{
    constructor(model, sim){
        super(model, sim);

        this.mode = model.mode;
        this.distribution = model.distribution;
        this.continuous_max_time = model.continuous_max_time; // Should be named min time, but it's stuck that way for now
        this.mobile_max_capacity = model.mobile_max_capacity;
        this.mobile_max_time = model.mobile_max_time;

        this.source_components = [];
        this.target_components = [];
        this.sim.elem_outputs_counter[this.id] = 0;

        this.active_transports = 0;

    }

    // Demand element from source component
    demand(){
        this.mode === 'Mobile' ? this.mobile() : this.continuous()
    }

    mobile(){

        if(this.failed){
            this.sim.schedule({time: this.sim.time + this.mobile_max_time, action: () => {this.demand()}, component: this.type, component_id: this.id})
            return
        }

        let elems = Array.from({length: this.mobile_max_capacity}).map((_, idx) => this.source_components[0].provide(this.id))

        elems = elems.filter((elem) => elem != null);
        if (!elems.length) {
            // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Doesn't do anything (Will wai for ${this.mobile_max_time} more secs)`)
            this.sim.logs.push(`${`🚚 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Doesn't do anything (Will wai for ${this.mobile_max_time} more secs)`)
            this.sim.schedule({time: this.sim.time + this.mobile_max_time, action: () => {this.demand()}, component: this.type, component_id: this.id})
            return
        }

        this.busy = true;

        for (const elem of elems) {
            this.sensor_check(this.component_tracker[this.source_components[0].id])
            //if (this.counter) this.counter.check(this.component_tracker[this.source_components[0].id])
            elem.info[this.name] = this.sim.time.toFixed(4);
            this.sim.info = {...this.sim.info, [elem.id]: elem.info}
        }

        // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Begins transporting ${elems.length} elements`)
        this.sim.logs.push(`${`🚚 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Begins transporting ${elems.length} elements`)

        let transport_time;
        switch(this.distribution){
            case 'Uniform':
                transport_time = this.a + (this.b - this.a) * Math.random();
                break;
            case 'Exponential':
                transport_time = -Math.log(Math.random()) / this.lambda;
                break;
            case 'Normal':
                transport_time = 0;
                while (transport_time <= 0){
                    transport_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.sigma + this.mu;
                }
                break;
            case 'Fixed':
                transport_time = this.fixed_time;
                break;
        }

        const t_1 = Number(this.sim.time) + Number(transport_time) // Time for elements to arrive at target
        const t_2 = t_1 + this.mobile_max_time // Time after the transporter waits to fill up

        const action_1 = () => {
            this.busy = false;     
            if(this.getCurrentFails() == 0){
                this.target_components[0].receive(elems, this.id);
            }
        }
        const action_2 = () => {
            this.demand();
        }

        //for (const elem of elems){
        //    this.sim.schedule({time: t_1, action: () => action_1(elem), element: elems, component: this.type, component_id: this.id})
        //}
        this.sim.schedule({time: t_1, action: action_1, element: elems, component: this.type, component_id: this.id})
        this.sim.schedule({time: t_2, action: action_2, component: this.type, component_id: this.id})

        this.sim.elem_outputs_counter[this.id] += elems.length
    }

    continuous(){

        if(this.failed){
            this.sim.schedule({time: this.sim.time + this.continuous_max_time, action: () => {this.demand()}, component: this.type, component_id: this.id})
            return
        }

        const elem = this.source_components[0].provide(this.id);

        if (elem == null) {
            // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Waiting for elements`)
            this.sim.logs.push(`${`🚚 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Waiting for elements`)
            this.sim.schedule({time: this.sim.time + this.continuous_max_time, action: () => {this.demand()}, component: this.type, component_id: this.id})
            return
        }

        this.busy = true;
        this.active_transports += 1;

        this.sensor_check(this.component_tracker[this.source_components[0].id])
        //if (this.counter) this.counter.check(this.component_tracker[this.source_components[0].id])

        elem.info[this.name] = this.sim.time.toFixed(4);
        this.sim.info = {...this.sim.info, [elem.id]: elem.info}

        // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Begins transporting element ${elem.id}`)
        this.sim.logs.push(`${`🚚 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Transporter ${this.id}`.padEnd(20)}  Begins transporting element ${elem.id}`)

        let transport_time;
        switch(this.distribution){
            case 'Uniform':
                transport_time = this.a + (this.b - this.a) * Math.random();
                break;
            case 'Exponential':
                transport_time = -Math.log(Math.random()) / this.lambda;
                break;
            case 'Normal':
                transport_time = 0;
                while (transport_time <= 0){
                    transport_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.sigma + this.mu;
                }
                break;
            case 'Fixed':
                transport_time = this.fixed_time;
                break;
        }

        const t_1 = Number(this.sim.time) + Number(transport_time) // Time for element to arrive at target
        const t_2 = Number(this.sim.time) + this.continuous_max_time // Time for next element to run down the line

        const action_1 = () => {
            this.active_transports -= 1;
            if (this.active_transports == 0) this.busy = false;
            
            this.target_components[0].receive([elem], this.id)
            this.sensor_check(this.component_tracker[this.target_components[0].id])
        }
        const action_2 = () => {
            this.demand();
        }

        this.sim.schedule({time: t_1, action: action_1, element: elem, component: this.type, component_id: this.id})
        this.sim.schedule({time: t_2, action: action_2, component: this.type, component_id: this.id})

        this.sim.elem_outputs_counter[this.id] += 1
    }

    getCurrentFails(){
        return this.current_fails;
    }
}

module.exports = Transporter;