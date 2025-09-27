class Simulation{
    constructor(model){
        if (model.periodType === 'time') this.timeLimit = model.simulationTime;
        if (model.periodType === 'condition'){
            this.condition_amount = model.condition.amount;
            this.condition_element = model.condition.element;
        }
        this.time = 0;
        this.eventQueue = [];
        this.elem_outputs_counter = {};
        this.instances;
    }

    schedule(event) {
        this.eventQueue.push(event);
        this.eventQueue.sort((a, b) => a.time - b.time);
    }

    run() {
        if (this.timeLimit){
            this.componentsDemand()
            console.log('RUFUS')
            while (this.eventQueue.length > 0) {
                let event = this.eventQueue.shift();
                if (event.time > this.timeLimit) break;

                this.time = event.time;
                
                //console.log(`At time: ${this.time} - ${event.component}`)
                //if (event.element) console.log(`Element: ${event.element}`)
                
                event.action()
                // Make all active components listen for elements in their sources, or maybe just consumer
                //this.componentsDemand()
            }
            console.log(this.elem_outputs_counter)
        }
        if (this.condition_element && this.condition_amount) {
            this.componentsDemand()
            while (this.eventQueue.length > 0 && this.condition_amount > 0) {
                let event = this.eventQueue.shift();
                //console.log(event)
                //if (event.component == 'Generator' && event.element.name == this.condition_element) {
                //    this.condition_amount -= 1
                //}
                if (this.condition_amount < 0) break;

                this.time = event.time;

                //console.log(`At time: ${this.time} - ${event.component}`)
                //if (event.element) console.log(`Element: ${event.element}`)
                
                if (event.action) event.action()
                
                //this.componentsDemand()
            }
            console.log(this.elem_outputs_counter)
        }
        for (const output of this.instances.filter((instance) => instance.type == 'Output')){
            console.log(output.stats)
        }
    }

    componentsDemand(){
        for(const instance of this.instances){
            if (['Transporter', 'ConsumerTransformer'].includes(instance.type)){
                instance.demand();
            }
        }
    }
}

module.exports = Simulation