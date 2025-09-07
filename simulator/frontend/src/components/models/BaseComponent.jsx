export default class BaseComponent {
  constructor(id, type) {
    this.id = id;
    this.type = type;
    this.sensors = [];
    this.fails = [];
    this.inputs = 0;
    this.outputs = 0;
  }
}