class Counter{
    constructor(instance, sim , model){

        this.instance = instance;
        this.sim = sim;

        this.type = model.type;
        this.id = model.id;
        this.tracking = model.counts;
        this.count = 0;
    }

    check(id){
        if(Object.keys(this.tracking).includes(id)){
            //console.log('component has released element from a tracked output');
            this.count += 1;
        }
    }
}

module.exports = Counter;