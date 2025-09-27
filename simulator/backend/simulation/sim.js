const Simulation = require('./classes/Simulation')
const Generator = require('./classes/Generator')
const Queue = require('./classes/Queue')
const Transporter = require('./classes/Transporter')
const Output = require('./classes/Output')

function simulation(config){
    const { nodes, edges, models, simConfig} = config
    //console.log(nodes)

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
                return new Output(model, sim);
        }
    })

    // Make every component know their source and targets
    for (const edge of edges){
        const source = instances.find((inst) => inst.id == edge.source)
        const target = instances.find((inst) => inst.id == edge.target)

        if (target === 'ConsumerTransformer'){
            target.source_components = { ...target.source_components, [edge.targetHandle.split('-').pop()]: source}
        } else {
            target.source_components.push(source)
        }

        if (source === 'ConsumerTransformer'){
            source.target_components = { ...source.target_components, [edge.sourceHandle.split('-').pop()]: target}
        } else {
            source.target_components.push(target)
        }
    }

    const component_ids = nodes.map((node) => node.id);

    sim.instances = instances.filter((instance) => component_ids.includes(instance.id));

    const generators = instances.filter((gen) => gen.type === 'Generator');

    for (const generator of generators){
        generator.start()
    }

    sim.run()
}

module.exports = simulation;