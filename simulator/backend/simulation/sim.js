const { Generator, Simulation } = require('./classes')

function simulation(config){
    //console.log(config)
    const { nodes, edges, models, simConfig} = config

    const sim = new Simulation(simConfig);

    const instances = Object.entries(models).map(([key, model]) => {
        switch(model.type){
            case 'Generator':
                return new Generator(model, sim)
            case 'Queue':
                return ''
            case 'Selector':
                return ''
            case 'Transporter':
                return ''
            case 'ConsumerTransformer':
                return ''
            case 'Output':
                return ''
        }
    })
    //console.log(instances)

    const gen = instances.find((gen) => gen.type === 'Generator')
    console.log(gen)
    gen.start()
    sim.run()
}

module.exports = simulation;