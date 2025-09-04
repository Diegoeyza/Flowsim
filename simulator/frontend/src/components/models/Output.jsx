import BaseComponent from './BaseComponent';

export default class Output extends BaseComponent{
  constructor(id) {
    super(id, "Output");
    this.inputs = 1;
    this.name = this.type;
  }
}