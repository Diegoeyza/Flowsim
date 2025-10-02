class Counter{
    constructor(instance, sim , model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;
        this.tracking = model.counts;
        this.count = 0;

        this.time_start = model.time_start;
        this.time_stop = model.time_stop;
        this.active = false;

        this.is_condition = false;
    }

    check(id){
        if (this.active) {
            console.log("its active " + this.sim.time)
            if(Object.keys(this.tracking).includes(id)){
                this.count += 1;
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.count, time: (this.sim.time).toFixed(4)}}
                if (this.is_condition) this.sim.condition_limit -= 1;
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

module.exports = Counter;