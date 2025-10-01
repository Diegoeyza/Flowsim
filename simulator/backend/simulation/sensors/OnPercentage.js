class OnPercentage{
    constructor(instance, sim , model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;

        this.last_time = 0;
        this.on_time = 0;
    }

    check(){
        if (!this.instance.failed) this.on_time += this.sim.time - this.last_time;

        this.last_time = this.sim.time
        this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
    }
}

module.exports = OnPercentage;