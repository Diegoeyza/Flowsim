class MinMax{
    constructor(instance, sim, model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;
        
        this.min = 0;
        this.max = 0;

        this.time_start = model.time_start;
        this.time_stop = model.time_stop;
        this.active = false;
    }

    check(){
        if (this.active) {
            if (!this.max) this.max = this.instance.element_queue.length;
            if (!this.min) this.min = this.instance.element_queue.length;

            if (this.instance.element_queue.length > this.max) {
                this.max = this.instance.element_queue.length;
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: `Min: ${this.min}, Max: ${this.max}`, time: (this.sim.time).toFixed(4)}};
            }
            if (this.instance.element_queue.length < this.min) {
                this.max = this.instance.element_queue.length;
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: `Min: ${this.min}, Max: ${this.max}`, time: (this.sim.time).toFixed(4)}};
            }
        }
    }

    start(){
        if (Number(this.time_start)===Number(this.time_stop) || Number(this.time_start)>Number(this.time_stop)){
            this.time_start=0
            this.time_stop=Infinity
        }

        
        this.sim.schedule({time: Number(this.time_start), action: () => this.active = true, component: this.type, component_id: this.id})
        this.sim.schedule({time: Number(this.time_stop), action: () => this.active = false, component: this.type, component_id: this.id})
    }
}

module.exports = MinMax;