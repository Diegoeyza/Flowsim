export default class Fail{
    constructor(component_id, model) {
    this.id = component_id
    this.type = "Fail"
    this.counts = {}
    this.model = model
  }
}