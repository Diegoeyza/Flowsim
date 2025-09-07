import BaseComponent from './BaseComponent';

export default class ConsumerTransformer extends BaseComponent{
  constructor(id) {
    super(id, "ConsumerTransformer");
    this.inputs = 1;
    this.outputs = 1;
    this.output_element = "Void";
    this.time_distribution = "Uniform";
    this.fixed_time = 0;
    this.name = this.type;
  }
}