class MinMax{
    constructor(instance, sim, model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;
        
        this.min = 0;
        this.max = 0;
    }

    check(){
        //console.log(this.instance.element_queue.length)
        if (this.instance.element_queue.length > this.max) {
            this.max = this.instance.element_queue.length;
            this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: `Min: ${this.min}, Max: ${this.max}`, time: (this.sim.time).toFixed(4)}};
        }
    }
}

module.exports = MinMax;