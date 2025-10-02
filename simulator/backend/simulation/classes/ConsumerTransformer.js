const Base = require('./Base')

const weightedChoice = (optProbObj) => {
    const r = Math.random();

    let total_prob = 0;
    let acc = 0;

    for (const optProb of optProbObj){
        total_prob += optProb.prob;
    }

    for (const optProb of optProbObj){
        acc += (optProb.prob/total_prob);
        if (r < acc) return optProb.option;
    }
}

class ConsumerTransformer extends Base{
    constructor(model, sim){
        super(model, sim);

        this.mode = model.variant; // Consumer or transformer
        this.distribution = model.distribution;

        this.input_elements = model.input_elements;
        this.output_elements = model.output_elements;

        // Key       Val
        // out-n9-0: instance -> 0: instance

        // Output elements follows same order
        this.target_components = {};

        // Key       Val
        // in-n9-0: instance -> 0: instance

        // Input elements follows same order
        this.source_components = {};

        this.sim.elem_outputs_counter[this.id] = 0;
        this.inner_element_counter = Object.fromEntries(this.output_elements.map((elem) => [elem.element, 1]));
        this.alt_distributions = model.alt_distributions;
        this.busy = false;
    }

    demand(){
        if (this.busy || this.failed) return
    
        this.transformer()
        // They work the same 
        //this.mode === 'Consumer' ? this.consumer() : this.transformer()
    }

    transformer(){
        const transformed_elements = []

        let local_alt_distributions = this.alt_distributions.map((alt_dist) => ({...alt_dist, check: false}))

        for (let i = 0; i < this.output_elements.length; i++) {
            const element = this.output_elements[i]

            const possible = element.requirements.map((req, idx) => {
                const src_instance = this.source_components[idx]
                //console.log(src_instance)

                // True or false if src component can provide the required number of elems
                //return src_instance.check(req)
                return src_instance.check() >= req
            })

            // Skip to next output element
            if (possible.includes(false)) continue

            element.requirements.forEach((req, idx) => {
                const src_instance = this.source_components[idx]

                // Retrieve elements
                const src_elements = Array.from({length: req}).map((_, idx2) => {
                    // SENSOR
                    this.sensor_check(this.component_tracker[src_instance.id])
                    //if (this.counter) this.counter.check(this.component_tracker[src_instance.id])
                    return src_instance.provide(this.id)
                })

                src_elements.forEach((elem) => {
                    // console.log(`${`At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`${this.mode} ${this.id}`.padEnd(20)}  Receives ${elem.id}`);
                    this.sim.logs.push(`${`🔧 At time: ${this.sim.time.toFixed(4)}`.padEnd(20)}  ${`${this.mode} ${this.id}`.padEnd(20)}  Receives ${elem.id}`)
                    elem.info[this.name] = this.sim.time.toFixed(4);
                    this.sim.info = {...this.sim.info, [elem.id]: elem.info}
                    
                    // Check if some trigger an alt distribution
                    this.check_alts(local_alt_distributions, elem)
                })
            })

            //  Proceed to generate element
            let elemVal = element.attrs.map((attr) => {
                if (attr.type != 'text'){
                    return [attr.name, attr.value]
                } else {
                    return [attr.name, weightedChoice(attr.value)]
                }
            })

            elemVal = {
                ...Object.fromEntries(elemVal),
                name: element.element,
                id: `${element.element} ${this.sim.element_count[element.element]}`,
                info: Object.fromEntries(this.sim.instances.map((instance) => ([instance.id, null])))
            }

            this.sim.elements.push(elemVal)

            this.inner_element_counter[element.element] += 1;
            this.sim.element_count[element.element] += 1;

            transformed_elements.push([elemVal, i]);
        }

        if (transformed_elements.length == 0) return
        this.busy = true;
        //this.current_fails +=1 ;

        // Only determine distribution time once, it is the same for all outputs
        const dist = this.determine_distribution(local_alt_distributions)
        let generation_time

        switch(dist.distribution){
            case 'Uniform':
                generation_time = dist.a + (dist.b - dist.a) * Math.random();
                break;
            case 'Exponential':
                generation_time = -Math.log(Math.random()) / dist.lambda;
                break;
            case 'Normal':
                generation_time = 0;
                while (generation_time <= 0){
                    generation_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.sigma + this.mu;
                }
                break;
            case 'Fixed':
                generation_time = dist.fixed_time;
                break;
        }
        const t = Number(this.sim.time) + Number(generation_time)

        const action = (elements) => {
            if (this.getCurrentFails() == 0){
                elements.forEach((t_elem) => {
                    t_elem[0].info[this.name] = t.toFixed(4);
                    this.sim.info = {...this.sim.info, [t_elem[0].id]: t_elem[0].info}
                    this.target_components[t_elem[1]].receive([t_elem[0]], this.id)
                    
                    // SENSOR
                    this.sensor_check(this.component_tracker[this.target_components[t_elem[1]].id])
                })
                this.sim.elem_outputs_counter[this.id] += transformed_elements.length
            }

            this.busy = false;
        }
        
        this.sim.schedule({time: t, action: () => action(transformed_elements), element: transformed_elements, component: this.type, component_id: this.id})
    }

    check_alts(distributions, element){
        distributions.forEach((distribution) => {
            if(distribution.element == element.name){
                const attr = distribution.attr
                const val = distribution.value
                console.log(attr, val, element[attr])

                switch(distribution.type){
                case 'bool':
                    if(val == element[attr]) distribution.check = true;
                    break;

                case 'number':
                    if (distribution.condition == '=' && element[attr] == val) distribution.check = true;
                    if (distribution.condition == '<' && element[attr] < val) distribution.check = true;
                    if (distribution.condition == '>' && element[attr] > val) distribution.check = true;
                    break;

                case 'text':
                    if(val == element[attr]) distribution.check = true;
                    break;
                }
            }
            console.log(distribution)
        })
    }

    determine_distribution(distributions){
        let selected = distributions.find((dist) => dist.check == true)

        if (selected) return selected
        return {
            distribution: this.distribution,
            sigma: this.sigma,
            lambda: this.lambda,
            mu: this.mu,
            a: this.a,
            b: this.b,
            fixed_time: this.fixed_time
        }
    }

    getCurrentFails(){
        return this.current_fails;
    }
}

module.exports = ConsumerTransformer;