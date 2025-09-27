const Base = require('./Base')

const weightedChoice = (optProbObj) => {
    r = Math.random();

    let acc = 0
    for (const optProb of optProbObj){
        acc += optProb.prob;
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

        this.busy = false;
    }

    demand(){
        if (this.busy) return
        this.mode === 'Consumer' ? this.consumer() : this.transformer()
    }

    transformer(){
        for (const element of this.output_elements) {
            const possible = element.requirements.map((req, idx) => {
                const inst = this.input_elements[idx]

                return inst.check(req) // Vera si  cuenta con cantidad req que proporcionar, True o False
            })

            if (possible.includes(false)) continue  //Salta a siguiente creo

            
        }
    }

    consumer(){

    }

}

module.exports = ConsumerTransformer;