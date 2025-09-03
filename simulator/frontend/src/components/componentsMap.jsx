export class BaseComponent {
  constructor(id, type) {
    this.id = id;
    this.type = type;
  }
}

// Example classes with defaults
export class Generator extends BaseComponent {
  constructor(id) {
    super(id, "Generador");
    this.interval = 1000;        // ms
    this.distribution = "uniform";
    this.limit = null;           // null = infinite
  }
}

export class Queue extends BaseComponent {
  constructor(id) {
    super(id, "Fila");
    this.strategy = "FIFO";
    this.capacity = Infinity;
  }
}
