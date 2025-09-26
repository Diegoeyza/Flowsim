const Simulation = require('./classes/Simulation')
const Generator = require('./classes/Generator')
const Queue = require('./classes/Queue')
const Transporter = require('./classes/Transporter')

function simulation(config){
    const { nodes, edges, models, simConfig} = config
    console.log(models)

    const sim = new Simulation(simConfig);

    const instances = Object.entries(models).map(([key, model]) => {
        switch(model.type){
            case 'Generator':
                return new Generator(model, sim);
            case 'Queue':
                return new Queue(model, sim);
            case 'Selector':
                return ''
            case 'Transporter':
                return new Transporter(model, sim);
            case 'ConsumerTransformer':
                return ''
            case 'Output':
                return ''
        }
    })

    sim.instances = instances;

    // Make every component know their source and targets
    for (const edge of edges){
        const source = instances.find((inst) => inst.id == edge.source)
        const target = instances.find((inst) => inst.id == edge.target)
        //console.log(source.type)
        //console.log(target.type)
        source.target_components.push(target)
        target.source_components.push(source)
        //console.log(source.target_components)
        //console.log(target.source_components)
    }

    const gen = instances.find((gen) => gen.type === 'Generator')
    const generators = instances.filter((gen) => gen.type === 'Generator')
    //console.log(instances.find((inst) => inst.type === 'Transporter'))
    
    gen.start()
    sim.run()
}

module.exports = simulation;