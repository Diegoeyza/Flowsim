const Simulation = require("./classes/Simulation");
const Generator = require("./classes/Generator");
const Queue = require("./classes/Queue");
const Transporter = require("./classes/Transporter");
const Output = require("./classes/Output");
const ConsumerTransformer = require("./classes/ConsumerTransformer");
const Selector = require("./classes/Selector");
const Fail = require("./classes/Fail");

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
    // source.target_component_counter[target.id] = edge.sourceHandle.split("-").pop();
    // target.source_component_counter[source.id] = edge.targetHandle.split("-").pop();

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
  });

  const generators = instances.filter((gen) => gen.type === "Generator");

  sim.fails.forEach((fail) => fail.start());

  for (const generator of generators) {
    generator.start();
  }

  const output = sim.run(mode);
  return output;
}

module.exports = simulation;
