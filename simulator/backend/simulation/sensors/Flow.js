class Flow{
    constructor(instance, sim, model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;

        this.tracking = model.counts;
        this.count = 0;

        this.is_condition = false;
    }

    check(id){
        if(Object.keys(this.tracking).includes(id)){
            this.count += 1;
            this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: (this.count/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
            console.log('Flow updated:', this.count/this.sim.time);
        }
    }
}

module.exports = Flow;