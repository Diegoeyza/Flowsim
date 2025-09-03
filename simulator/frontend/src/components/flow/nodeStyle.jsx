export const nodeStyle = (type) => ({
  padding: 10,
  borderRadius: 4,
  border: "1px solid #555",
  background: {
    Generador: "#c8e6c9",
    Fila: "#ffe082",
    Seleccionador: "#bbdefb",
    Transportador: "#ffe0b2",
    "Consumidor/Transformador": "#f8bbd0",
    Salida: "#d7ccc8",
  }[type] || "#e0e0e0",
});