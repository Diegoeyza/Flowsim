export default class BaseSensor {
  constructor(component_id, type) {
    this.id = `${type}-${component_id}`;
    this.type = type;

    this.time_start = 0;
    this.time_stop = 1;
  }
}