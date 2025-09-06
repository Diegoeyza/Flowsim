export default class BaseSensor {
  constructor(component_id, type) {
    this.id = `${type}-${component_id}`;
    this.type = type;
  }
}