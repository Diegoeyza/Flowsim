export default class BaseComponent {
  constructor(id, type) {
    this.id = id;
    this.type = type;
    this.sensors = [];
    this.fails = [];
    this.inputs = 0;
    this.outputs = 0;
    this.element_list = []  //a list with the objects produced by or stored by the component, this objects will have the element and their atribute, they will be a class
      
    this.lamda = 0; // Exp
    this.a = 0; // Uni
    this.b = 0;
    this.mu = 0; // Norm
    this.sigma = 0;
    this.fixed_time = 0;
  }
}