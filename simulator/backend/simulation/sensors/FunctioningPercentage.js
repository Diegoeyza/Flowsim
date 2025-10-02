class FunctioningPercentage{
    constructor(instance, sim , model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;

        this.last_time = 0;
        this.on_time = 0;

        this.time_start = model.time_start;
        this.time_stop = model.time_stop;
        this.active = false;
    }

    check(){
        switch(this.instance.type){
            case 'Queue':
                if (this.active && !this.instance.failed && this.instance.element_queue.length > 0) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
            case 'Generator':
                if (this.active && !this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
            case 'Selector':
                if (this.active && !this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
            case 'Transporter':
                if (this.active && !this.instance.failed && this.instance.busy) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
            case 'ConsumerTransformer':
                if (this.active && !this.instance.failed && this.instance.busy) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
            case 'Output':
                if (this.active && !this.instance.failed) this.on_time += this.sim.time - this.last_time;

                this.last_time = this.sim.time
                this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {val: this.sim.time != 0 ? ((this.on_time*100)/this.sim.time).toFixed(4) : '100.000', time: (this.sim.time).toFixed(4)}}
                if (!this.active) this.sim.sensor_info = {...this.sim.sensor_info, [this.id]: {...this.sim.sensor_info[this.id], val: (0).toFixed(4)}}
                break;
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

module.exports = FunctioningPercentage;