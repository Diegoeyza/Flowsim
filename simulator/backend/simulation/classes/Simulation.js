class Simulation{
    constructor(model){
        this.model = model
        if (model.periodType === 'time') this.timeLimit = model.simulationTime;
        if (model.periodType === 'condition'){
            if (model.condition.type === 'sensor'){
                this.condition_sensor = model.condition.sensor;
                this.condition_limit = model.condition.limit;
            } else {
                this.condition_amount = model.condition.amount;
                this.condition_element = model.condition.element;
            }
        }
        this.time = 0;
        this.eventQueue = [];
        this.elem_outputs_counter = {}; // How many elements exit a node
        this.instances;
        this.info = {};
        this.output = [];
        this.element_count = {}; // How many of a certain element produced in the whole sim

        this.fails = [];
        this.sensors = [];

        this.elements = [];
        this.prev_elements = [];
        this.output_elements = [];

        this.logs = [];
        this.prev_logs = [];
        this.output_logs = [];

        this.sensor_info = {};
        this.output_sensor_info = [];
    }

    schedule(event) {
        this.eventQueue.push(event);
        this.eventQueue.sort((a, b) => a.time - b.time);
    }

    run(mode) {
        if (this.timeLimit){
            this.componentsDemand()
            while (this.eventQueue.length > 0) {
                let event = this.eventQueue.shift();
                if (event.time > this.timeLimit) break;

                this.time = event.time;
                if (this.eventQueue.length>1000){
                    console.log("overflow")
                    break
                }

                this.instances.forEach((inst) => {
                    inst.sensor_check()
                })

                if (mode!=="full"){
                    this.output_elements.push(this.elements.filter((elem) => {
                        if (this.prev_elements.includes(elem)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output_logs.push(this.logs.filter((log) => {
                        if (this.prev_logs.includes(log)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output.push(this.info);
                    
                    this.prev_elements = [ ...this.elements];
                    this.prev_logs = [ ...this.logs];
                }
                this.output_sensor_info.push(this.sensor_info);

                if (event.action) event.action()
               
                this.consumerTransformerDemand()
            }
            // console.log(this.elem_outputs_counter)
        }
        if (this.condition_element && this.condition_amount) {
            this.componentsDemand()
            while (this.eventQueue.length > 0 && this.condition_amount > 0) {
                let event = this.eventQueue.shift();
                if (this.condition_amount < 0) break;

                this.time = event.time;
                if (this.eventQueue.length>1000){
                    console.log("overflow")
                    break
                }

                this.instances.forEach((inst) => {
                    inst.sensor_check()
                })

                if (mode!=="full"){
                    this.output_elements.push(this.elements.filter((elem) => {
                        if (this.prev_elements.includes(elem)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output_logs.push(this.logs.filter((log) => {
                        if (this.prev_logs.includes(log)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output.push(this.info);
                    
                    this.prev_elements = [ ...this.elements];
                    this.prev_logs = [ ...this.logs];
                }
                this.output_sensor_info.push(this.sensor_info);

                if (event.action) event.action()

                this.consumerTransformerDemand()
            }
            // console.log(this.elem_outputs_counter)
        }
        if (this.condition_sensor && this.condition_limit) {
            const condition_sensor = this.sensors.find((sensor) => sensor.id == this.condition_sensor)
            condition_sensor.is_condition = true;

            this.componentsDemand()
            while (this.eventQueue.length > 0 && this.condition_limit > 0) {
                let event = this.eventQueue.shift();
                if (this.condition_limit < 0) break;

                this.time = event.time;
                if (this.eventQueue.length>1000){
                    console.log("overflow")
                    break
                }

                this.instances.forEach((inst) => {
                    inst.sensor_check()
                })



                if (mode!=="full"){
                    this.output_elements.push(this.elements.filter((elem) => {
                        if (this.prev_elements.includes(elem)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output_logs.push(this.logs.filter((log) => {
                        if (this.prev_logs.includes(log)){
                            return false
                        } else {
                            return true
                        }
                    }))
                    this.output.push(this.info);
                    
                    this.prev_elements = [ ...this.elements];
                    this.prev_logs = [ ...this.logs];
                }
                this.output_sensor_info.push(this.sensor_info);

                if (event.action) event.action()

                this.consumerTransformerDemand()
            }
            // console.log(this.elem_outputs_counter)
        }
        // console.log(this.output_sensor_info)
        //console.log(this.output_logs)
        //console.log(this.output)
        // console.log(this.logs)
        for (const output of this.instances.filter((instance) => instance.type == 'Output')){
            // console.log(output.stats)
        }

        if (mode==="full"){
            return {elem_info: this.info, logs: this.logs, elements: this.elements, sensor_info: this.output_sensor_info, simConfig: this.model}
        }
        return {elem_info: this.output, logs: this.output_logs, elements: this.output_elements, sensor_info: this.output_sensor_info, simConfig: this.model}
    }

    componentsDemand(){
        for(const instance of this.instances){
            if (['Transporter', 'ConsumerTransformer'].includes(instance.type)){
                instance.demand();
            }
        }
    }

    consumerTransformerDemand(){
        for(const instance of this.instances){
            if (instance.type == 'ConsumerTransformer') instance.demand();
        }
    }    
}

module.exports = Simulation