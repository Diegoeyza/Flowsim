const Simulation = require("./classes/Simulation");
const Generator = require("./classes/Generator");
const Queue = require("./classes/Queue");
const Transporter = require("./classes/Transporter");
const Output = require("./classes/Output");
const ConsumerTransformer = require("./classes/ConsumerTransformer");
const Selector = require("./classes/Selector");
const Fail = require("./classes/Fail");
const Counter = require("./sensors/Counter");
const Flow = require("./sensors/Flow");
const MinMax = require("./sensors/MinMax");
const OnPercentage = require("./sensors/OnPercentage")
const FunctioningPercentage = require("./sensors/FunctioningPercentage");

function simulation(config) {
  let { nodes, edges, models, simConfig, mode } = config;

  models = Object.fromEntries(
    Object.entries(models).filter(([id, model]) =>
      nodes.some((node) => node.id === id)
    )
  );

  const sim = new Simulation(simConfig);

  const instances = Object.entries(models).map(([key, model]) => {
    switch (model.type) {
      case "Generator":
        return new Generator(model, sim);
      case "Queue":
        return new Queue(model, sim);
      case "Selector":
        return new Selector(model, sim);
      case "Transporter":
        return new Transporter(model, sim);
      case "ConsumerTransformer":
        return new ConsumerTransformer(model, sim);
      case "Output":
        return new Output(model, sim);
    }
  });

  // Make every component know their source and targets
  for (const edge of edges) {
    const source = instances.find((inst) => inst.id == edge.source);
    const target = instances.find((inst) => inst.id == edge.target);

    // Cuando se llama a provide o receive desde otro componente,  pasar la id para saber el num del output o input y ver si esta en aquellos que cuento en mi sensor
    source.component_tracker[target.id] = `Output-${parseInt(edge.sourceHandle.split("-").pop())+1}`;
    target.component_tracker[source.id] = `Input-${parseInt(edge.targetHandle.split("-").pop())+1}`;

    if (["ConsumerTransformer", "Selector"].includes(target.type)) {
      target.source_components = {
        ...target.source_components,
        [edge.targetHandle.split("-").pop()]: source,
      };
    } else {
      target.source_components.push(source);
      //console.log(target.source_components)
    }

    if (["ConsumerTransformer", "Selector"].includes(source.type)) {
      source.target_components = {
        ...source.target_components,
        [edge.sourceHandle.split("-").pop()]: target,
      };
    } else {
      source.target_components.push(target);
      //console.log(source.target_components)
    }
  }

  const component_ids = nodes.map((node) => node.id);

  sim.instances = instances.filter((instance) =>
    component_ids.includes(instance.id)
  );

  //console.log(sim.instances)

  sim.instances.forEach((component) => {
    if (component.type == "Generator") {
      sim.element_count[component.element] = 0;
    } else if (component.type == "ConsumerTransformer") {
      component.output_elements.forEach((elem) => {
        sim.element_count[elem.element] = 0;
      });
    }

    if (component.fails){
      component.fails.forEach((fail) => {
        sim.fails.push(new Fail(component, sim, fail))
      })
    }

    if (component.sensors){
      component.sensors.map((sensor) => {
        switch (sensor.type){
          case 'Counter':
            component.counter = new Counter(component, sim, sensor);
            sim.sensors.push(component.counter);
            sim.sensor_info[component.counter.id] = {val: null, time: null};
            break;
          case 'Flow':
            component.flow = new Flow(component, sim, sensor);
            sim.sensors.push(component.flow);
            sim.sensor_info[component.flow.id] = {val: null, time: null};
            break;
          case 'MinMax':
            component.minMax = new MinMax(component, sim, sensor);
            sim.sensors.push(component.minMax);
            sim.sensor_info[component.minMax.id] = {val: null, time: null};
            break;
          case 'OnPercentage':
            component.onPercentage = new OnPercentage(component, sim, sensor);
            sim.sensors.push(component.onPercentage);
            sim.sensor_info[component.onPercentage.id] = {val: null, time: null};
            break;
          case 'FunctioningPercentage':
            component.functioningPercentage = new FunctioningPercentage(component, sim, sensor);
            sim.sensors.push(component.functioningPercentage);
            sim.sensor_info[component.functioningPercentage.id] = {val: null, time: null};
            break;
        }
      })
    }
  });

  const generators = instances.filter((gen) => gen.type === "Generator");

  sim.fails.forEach((fail) => fail.start());
  sim.sensors.forEach((sensor) => sensor.start());

  for (const generator of generators) {
    generator.start();
  }

  const output = sim.run(mode);

  sim.instances.forEach((inst) => {
    //console.log(inst.component_tracker)
    //if (inst.counter) console.log(inst.type, inst.counter.id, inst.counter.count)
  })

  return output;
}

module.exports = simulation;
