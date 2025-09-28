const Base = require('./Base')

class Queue extends Base {
    constructor(model, sim){
        super(model, sim);

        this.strategy = model.strategy;
        this.limited = model.limited;
        this.capacity = model.capacity;

        this.target_components = [];
        this.source_components = [];
        this.element_queue = [];
        this.sim.elem_outputs_counter[this.id] = 0;

        // Pending
        this.order = model.order;
        this.priority_field = model.priority_field;
        this.priority = model.priority;
    }

    // When source component sends element
    receive(elems){
        elems.forEach((elem) => {
            if (this.limited){
                if (this.element_queue.length < this.capacity){

                    elem.info[this.name] = this.sim.time.toFixed(4);
                    this.sim.info = {...this.sim.info, [elem.id]: elem.info}
                    this.element_queue.push(elem);
                    
                    console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.name} Capacity ${this.element_queue.length}/${this.capacity}`);
                    this.sim.logs.push(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.name} Capacity ${this.element_queue.length}/${this.capacity}`)
                } else {
                    // If queue is full, the element doesn't count as arrived
                    console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Is full, rejects element`)
                    this.sim.logs.push(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Is full, rejects element`)
                }
            } else {
                
                elem.info[this.name] = this.sim.time.toFixed(4);
                this.sim.info = {...this.sim.info, [elem.id]: elem.info}
                this.element_queue.push(elem);
                console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.name}`);
                this.sim.logs.push(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.name}`)
            }
        });
    }

    // When target component asks for element
    provide(){
        this.sim.elem_outputs_counter[this.id] += 1
        switch(this.strategy){
            case 'FIFO':
                return this.element_queue.length ? this.element_queue.shift() : null;

            case 'LIFO':
                return this.element_queue.length ? this.element_queue.pop() : null;

            case 'Random':
                if (!this.element_queue.length) return null;

                const random_idx = Math.floor(Math.random() * this.element_queue.length)

                const random_elem = this.element_queue[random_idx];
                this.element_queue = this.element_queue.filter((elem, idx) => idx !== random_idx);
                return random_elem;
                
            case 'Priority':
        }
    }
    /*
    check(num){
        return this.element_queue.length >= num
    }
    */
    check(){
        return this.element_queue.length
    }
}

module.exports = Queue;