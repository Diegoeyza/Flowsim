import BaseComponent from './BaseComponent';

export default class ConsumerTransformer extends BaseComponent{
  constructor(id) {
    super(id, "ConsumerTransformer");
    this.variant = "Consumer" //can be either consumer or transformer
    this.output_materials = []  //this list will have dictionaries inside with the output element, its atribute if it is a transformer, and the element recipe (how many items of a certain element are needed)
    this.inputs = 1;
    this.input_elements = [] //this list will have the elements, its atributes and the distribution asociated with that atribute
    this.outputs = 1;
    this.output_element = "Void";
    this.output_elements = [];
    this.time_distribution = "Uniform";
    this.fixed_time = 0;
    this.name = this.type;
  }
}