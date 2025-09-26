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
    receive(elem){
        if (this.limited){
            if (this.element_queue.length < this.capacity){
                this.element_queue.push(elem);
                console.log(`At time: ${this.sim.time} - Queue ${this.id} receives: ${elem} - Capacity ${this.element_queue.length}/${this.capacity}`);
            } else {
                console.log(`At time: ${this.sim.time} - Queue ${this.id} is full, rejects element`)
            }
        } else {
            this.element_queue.push(elem);
            console.log(`At time: ${this.sim.time} - Queue ${this.id} receives: ${elem}`);
        }
        
        //console.log(this.element_queue)
    }

    // When target component asks for element
    provide(){
        this.sim.elem_outputs_counter[this.id] += 1
        switch(this.strategy){
            case 'FIFO':
                //this.target_components.find((t_comp) => t_comp.id == id).receive(this.element_queue.shift())
                return this.element_queue.length ? this.element_queue.shift() : null;
                break;
            case 'LIFO':
                //this.target_component.find((t_comp) => t_comp.id == id).receive(this.element_queue.pop())
                return this.element_queue.length ? this.element_queue.pop() : null;
                break;
            case 'Random':
                if (!this.element_queue.length) return null;

                const random_idx = Math.floor(Math.random() * this.element_queue.length)
                //this.target_component.find((t_comp) => t_comp.id == id).receive(this.element_queue[random_idx])

                const random_elem = this.element_queue[random_idx];
                this.element_queue = this.element_queue.filter((elem, idx) => idx !== random_idx);
                return random_elem;
                break;
            case 'Priority':
                break;
        }
    }
}

module.exports = Queue;