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
        this.priority_elem_type = model.priority_elem_type;
        this.priority_bool = model.priority_bool;
        this.priority_number = model.priority_number;
        this.priority = model.priority; // Para el categorico
    }

    // When source component sends element
    receive(elems, source_id){
        elems.forEach((elem) => {
            if (this.failed) {
                // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Rejects: ${elem.id} (Component fail)`);
                this.sim.logs.push(`${`🚨 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Rejects: ${elem.id} (Component fail)`)
            } else if (this.limited) {
                if (this.element_queue.length < this.capacity){

                    elem.info[this.name] = this.sim.time.toFixed(4);
                    this.sim.info = {...this.sim.info, [elem.id]: elem.info}
                    this.element_queue.push(elem);

                    this.sensor_check(this.component_tracker[source_id])
                    
                    // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.id} Capacity ${this.element_queue.length}/${this.capacity}`);
                    this.sim.logs.push(`${`⏳ At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.id} Capacity ${this.element_queue.length}/${this.capacity}`)
                } else {
                    // If queue is full, the element doesn't count as arrived
                    // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Is full, rejects element`)
                    this.sim.logs.push(`${`⏳ At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Is full, rejects element`)
                }
            } else {
                
                elem.info[this.name] = this.sim.time.toFixed(4);
                this.sim.info = {...this.sim.info, [elem.id]: elem.info}
                this.element_queue.push(elem);

                this.sensor_check(this.component_tracker[source_id])

                // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.id}`);
                this.sim.logs.push(`${`⏳ At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`Queue ${this.id}`.padEnd(20)}  Receives: ${elem.id}`)
            }
        });
    }

    // When target component asks for element
    provide(target_id){
        if (this.failed) return null;

        this.sim.elem_outputs_counter[this.id] += 1
        switch(this.strategy){
            case 'FIFO':
                if (this.element_queue.length){
                    // SENSOR
                    this.sensor_check(this.component_tracker[target_id])
                    //if (this.counter) this.counter.check(this.component_tracker[target_id]);
                    return this.element_queue.shift()
                } else {
                    return null
                }

            case 'LIFO':
                if (this.element_queue.length){
                    // SENSOR
                    this.sensor_check(this.component_tracker[target_id])
                    //if (this.counter) this.counter.check(this.component_tracker[target_id]);
                    return this.element_queue.pop()
                } else {
                    return null
                }

            case 'Random':
                if (!this.element_queue.length) return null;

                this.sensor_check(this.component_tracker[target_id])
                //if (this.counter) this.counter.check(this.component_tracker[target_id]);

                const random_idx = Math.floor(Math.random() * this.element_queue.length)

                const random_elem = this.element_queue[random_idx];
                this.element_queue = this.element_queue.filter((elem, idx) => idx !== random_idx);
                return random_elem;
                
            case 'Priority':
                if (!this.element_queue.length) return null;
                
                this.sensor_check(this.component_tracker[target_id])
                //if (this.counter) this.counter.check(this.component_tracker[target_id]);
                
                if (this.priority_elem_type == 'bool') {
                    // Return element that fits priority
                    for (const elem of this.element_queue) {
                        if (`${elem[this.priority_field]}` == `${this.priority_bool}`){
                            // console.log(`Prioritized elem ${elem.id}`)
                            this.element_queue = this.element_queue.filter((el) => el.id!=elem.id)
                            return elem
                        }
                    }
                    // Return first if there isn't any
                    return this.element_queue.shift()
                }
                if (this.priority_elem_type == 'number') {
                    if (this.priority_number == 'desc'){
                        const maxObj = this.element_queue.length ? this.element_queue.reduce((max, obj) => obj[this.priority_field] > max[this.priority_field] ? obj : max) : null
                        if (maxObj) {
                            // console.log(`Prioritized elem ${maxObj.id}, ${maxObj[this.priority_field]}`)
                            this.element_queue = this.element_queue.filter((el) => el.id!=maxObj.id)
                            return maxObj
                        } else {
                            return this.element_queue.shift()
                        }
                    }
                    else {
                        if (this.priority_number == 'asc'){
                        const minObj = this.element_queue.lenght ? this.element_queue.reduce((min, obj) => obj[this.priority_field] > min[this.priority_field] ? obj : min) : null
                        if (minObj) {
                            // console.log(`Prioritized elem ${minObj.id}, ${minObj[this.priority_field]}`)
                            this.element_queue = this.element_queue.filter((el) => el.id!=minObj.id)
                            return minObj
                        } else {
                            return this.element_queue.shift()
                        }
                    }
                    }
                }
                if (this.priority_elem_type == 'text') {
                    for (const pr of this.priority) {
                        const elem = this.element_queue.filter((el) => el[this.priority_field] == pr)[0];
                        if (elem) {
                            //console.log(elem)
                            this.element_queue = this.element_queue.filter((el) => el.id != elem.id)
                            return elem
                        }
                    }
                    return this.element_queue.shift()
                }
        }
    }

    check(){
        if (this.failed) return 0;
        return this.element_queue.length;
    }
}

module.exports = Queue;