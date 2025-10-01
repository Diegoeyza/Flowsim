class Simulation{
    constructor(model){
        this.model = model
        if (model.periodType === 'time') this.timeLimit = model.simulationTime;
        if (model.periodType === 'condition'){
            this.condition_amount = model.condition.amount;
            this.condition_element = model.condition.element;
        }
        this.time = 0;
        this.eventQueue = [];
        this.elem_outputs_counter = {}; // How many elements exit a node
        this.instances;
        this.info = {};
        this.sensor_info = {};
        this.output = [];
        this.element_count = {}; // How many of a certain element produced in the whole sim
        this.fails = [];

        this.elements = [];
        this.prev_elements = [];
        this.output_elements = [];

        this.logs = [];
        this.prev_logs = [];
        this.output_logs = [];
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

                if (event.action) event.action()
               
                this.consumerTransformerDemand()

                if (mode!=="full"){
                    this.output_elements.push(this.elements.filter((elem) => {
                        if (this.prev_elements.includes(elem)){
                            //console.log('rufo')
                            return false
                        } else {
                            //console.log('no rufus')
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
                    this.output.push(this.info)
                    this.prev_elements = [ ...this.elements];
                    this.prev_logs = [ ...this.logs];
                }
            }
            console.log(this.elem_outputs_counter)
        }
        if (this.condition_element && this.condition_amount) {
            this.componentsDemand()
            while (this.eventQueue.length > 0 && this.condition_amount > 0) {
                let event = this.eventQueue.shift();
                if (this.condition_amount < 0) break;

                this.time = event.time;

                if (event.action) event.action()

                this.consumerTransformerDemand()

                //this.output.push(this.info)
                this.logs = [...this.logs]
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
                    this.output.push(this.info)
                    this.prev_elements = [ ...this.elements];
                    this.prev_logs = [ ...this.logs];
                }
            }
            console.log(this.elem_outputs_counter)
        }
        
        for (const output of this.instances.filter((instance) => instance.type == 'Output')){
            console.log(output.stats)
        }
        //console.log(this.info)
        console.log(this.output_logs)
        console.log(this.logs)
        if (mode==="full"){
            return {elem_info: this.info, logs: this.logs, elements: this.elements}
        }
        return {elem_info: this.output, logs: this.output_logs, elements: this.output_elements, simConfig: this.model}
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