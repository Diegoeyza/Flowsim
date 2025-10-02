class Fail{
    constructor(instance, sim, model){
        this.instance = instance;
        this.sim = sim;

        this.id = model.id;
        this.type = "Fail";
        this.activation_distribution = model.activation_distribution;
        this.activation = model.activation;
        this.duration_distribution = model.duration_distribution;
        this.duration = model.duration;

        this.activation_lambda = model.activation_lambda;
        this.activation_a = model.activation_a;
        this.activation_b = model.activation_b;
        this.activation_mu = model.activation_mu;
        this.activation_sigma = model.activation_sigma;
        this.activation_fixed_time = model.activation_fixed_time;

        this.duration_lambda = model.duration_lambda;
        this.duration_a = model.duration_a;
        this.duration_b = model.duration_b;
        this.duration_mu = model.duration_mu;
        this.duration_sigma = model.duration_sigma;
        this.duration_fixed_time = model.duration_fixed_time;
    }
    start(){

        let activation_time;
        switch(this.activation_distribution){
            case 'Uniform':
                activation_time = this.activation_a + (this.activation_b - this.activation_a) * Math.random();
                break;
            case 'Exponential':
                activation_time = -Math.log(Math.random()) / this.activation_lambda;
                break;
            case 'Normal':
                activation_time = 0;
                while (activation_time <= 0){
                    activation_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.activation_sigma + this.activation_mu;
                }
                break;
            case 'Fixed':
                activation_time = this.activation_fixed_time;
                break;
        }
        
        const activation_t = Number(this.sim.time) + Number(activation_time)

        let duration_time;
        switch(this.duration_distribution){
            case 'Uniform':
                duration_time = this.duration_a + (this.duration_b - this.duration_a) * Math.random();
                break;
            case 'Exponential':
                duration_time = -Math.log(Math.random()) / this.duration_lambda;
                break;
            case 'Normal':
                duration_time = 0;
                while (duration_time <= 0){
                    duration_time = Math.sqrt(-2.0 * Math.log(Math.random())) * Math.cos(2.0 * Math.PI * Math.random()) * this.duration_sigma + this.duration_mu;
                }
                break;
            case 'Fixed':
                duration_time = this.duration_fixed_time;
                break;
        }
        
        const duration_t = Number(activation_t) + Number(duration_time)
        
        const action_1 = () => {
            this.instance.failed = true;
            this.instance.current_fails += 1;
            // console.log(`${`At time: ${activation_t.toFixed(4)}`.padEnd(20)}  ${`${this.instance.type} ${this.instance.id}`.padEnd(20)}  Fails for ${duration_time.toFixed(4)}`);
            this.sim.logs.push(`${`🚨 At time: ${activation_t.toFixed(4)}`.padEnd(20)}  ${`${this.instance.type} ${this.instance.id}`.padEnd(20)}  Fails for ${duration_time.toFixed(4)}`);
            this.start();
        }

        const action_2 = () => {
            this.instance.current_fails -= 1;
            if (this.instance.current_fails == 0) {
                this.instance.failed = false;
                // console.log(`${`At time: ${duration_t.toFixed(4)}`.padEnd(20)}  ${`${this.instance.type} ${this.instance.id}`.padEnd(20)}  Starts working again`);
                this.sim.logs.push(`${`🚨 At time: ${duration_t.toFixed(4)}`.padEnd(20)}  ${`${this.instance.type} ${this.instance.id}`.padEnd(20)}  Starts working again`);
            }
        }

        this.sim.schedule({time: activation_t, action: action_1, component: this.type, component_id: this.id});
        this.sim.schedule({time: duration_t, action: action_2, component: this.type, component_id: this.id});
    }
}

module.exports = Fail;