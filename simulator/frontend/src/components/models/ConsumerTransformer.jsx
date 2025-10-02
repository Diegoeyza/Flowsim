import BaseComponent from './BaseComponent';

export default class ConsumerTransformer extends BaseComponent{
  constructor(id) {
    super(id, "ConsumerTransformer");
    this.variant = "Consumer" //can be either consumer or transformer
    this.inputs = 1;
    this.input_elements = [] //this list will have the elements, its atributes and the distribution asociated with that atribute
    this.outputs = 1;
    this.output_element = "Void";
    this.output_elements = [];
    this.distribution = "Uniform";
    this.fixed_time = 1;
    this.alt_distributions = [];
    this.name = this.type;
  }
}