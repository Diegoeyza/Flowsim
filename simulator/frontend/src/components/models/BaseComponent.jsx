export default class BaseComponent {
  constructor(id, type) {
    this.id = id;
    this.type = type;
    this.sensors = [];
    this.fails = [];
  }
}