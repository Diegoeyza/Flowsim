export const nodeStyle = (type) => ({
  padding: 10,
  borderRadius: 4,
  border: "1px solid #555",
  background: {
    Generator: "#c8e6c9",
    Queue: "#ffe082",
    Selector: "#bbdefb",
    Transporter: "#ffe0b2",
    "Consumer/Transformer": "#f8bbd0",
    Output: "#d7ccc8",
  }[type] || "#e0e0e0",
});