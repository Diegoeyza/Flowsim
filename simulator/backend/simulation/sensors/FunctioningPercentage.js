class FunctioningPercentage{
    constructor(instance, sim , model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;

        this.last_time = 0;
        this.on_time = 0;
    }

    check(){
        switch(this.instance.type){
            case 'Queue':
                if (!this.instance.failed && this.instance.element_queue.length > 0) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
            case 'Generator':
                if (!this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
            case 'Selector':
                if (!this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
            case 'Transporter':
                if (!this.instance.failed && this.instance.busy) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
            case 'ConsumerTransformer':
                if (!this.instance.failed && this.instance.busy) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
            case 'Output':
                if (!this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: ((this.on_time*100)/this.sim.time).toFixed(4), time: (this.sim.time).toFixed(4)}}
                break;
        }
    }
}

module.exports = FunctioningPercentage;