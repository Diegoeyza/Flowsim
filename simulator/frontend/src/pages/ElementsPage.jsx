import { useNavigate, useParams } from "react-router-dom";
import "../CSSstyles/ElementsPage.css";
import { useState, useEffect } from "react";
import { API_URL } from "../config";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { IconButton } from "@mui/material";

export default function Elements({ user }) {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [elementName, setElementName] = useState("");
  const [attributes, setAttributes] = useState([
    { type: null, name: "", value: null },
  ]);
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [processConfigs, setProcessConfigs] = useState([]);

  // Fetch elements
  useEffect(() => {
    const fetchElements = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/projects/${projectId}/elements`
        );
        if (!response.ok) throw new Error("Failed to fetch elements");
        const data = await response.json();
        setElements(data);
      } catch (err) {
        console.error(err);
        alert("Error fetching elements");
      }
    };
    fetchElements();
  }, [projectId]);

  // Fetch process configs
  useEffect(() => {
    const fetchProcessConfigs = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/projects/${projectId}/processes/configs`
        );
        if (!response.ok) throw new Error("Failed to fetch process configs");
        const data = await response.json();
        setProcessConfigs(data); // make sure you have: const [processConfigs, setProcessConfigs] = useState([]);
      } catch (err) {
        console.error(err);
        alert("Error fetching process configs");
      }
    };

    fetchProcessConfigs();
  }, [projectId]);

  const processesMapping = new Map();

  processConfigs.forEach((process) => {
    // Use a Set to avoid duplicate elements
    const elementSet = new Set();

    process.config.nodes.forEach((node) => {
      if (node.data?.element) {
        elementSet.add(node.data.element);
      }
    });

    // Store as an array
    processesMapping.set(process.id, {
      processName: process.name,
      elements: Array.from(elementSet),
    });
  });
  const processesElements = Array.from(processesMapping.values());
  console.log(processesElements);

  // Reset form
  const initialAttributes = [{ type: null, name: "", value: null }];
  const resetForm = () => {
    setElementName("");
    setAttributes(initialAttributes);
    setSelectedElement(null);
  };

  // Attribute helpers
  const handleAddAttribute = (
    attrList = attributes,
    setAttrList = setAttributes
  ) => {
    setAttrList([...attrList, { type: null, name: "", value: null }]);
  };

  const handleAttrChange = (
    field,
    value,
    index,
    attrList = attributes,
    setAttrList = setAttributes
  ) => {
    const updatedAttributes = [...attrList];
    const updatedAttribute = { ...updatedAttributes[index] };
    if (field === "type") {
      updatedAttribute.type = value;
      updatedAttribute.value =
        value === "text"
          ? [{ option: "", prob: 0.1 }]
          : value === "number"
          ? 0
          : value === "bool"
          ? true
          : null;
    } else if (field === "value" && updatedAttribute.type === "number") {
      updatedAttribute.value = value === "" ? "" : parseFloat(value);
    } else {
      updatedAttribute[field] = value;
    }
    updatedAttributes[index] = updatedAttribute;
    setAttrList(updatedAttributes);
  };

  const handleAddVariation = (
    attrIndex,
    attrList = attributes,
    setAttrList = setAttributes
  ) => {
    const updatedAttributes = [...attrList];
    const newVariation = { option: "", prob: 0.1 };
    updatedAttributes[attrIndex].value = [
      ...(updatedAttributes[attrIndex].value || []),
      newVariation,
    ];
    setAttrList(updatedAttributes);
  };

  const handleVariationChange = (
    attrIndex,
    variationIndex,
    field,
    newValue,
    attrList = attributes,
    setAttrList = setAttributes
  ) => {
    const updatedAttributes = [...attrList];
    const updatedVariations = [...(updatedAttributes[attrIndex].value || [])];
    updatedVariations[variationIndex] = {
      ...updatedVariations[variationIndex],
      [field]: field === "prob" ? parseFloat(newValue) || 0 : newValue ?? "",
    };
    updatedAttributes[attrIndex].value = updatedVariations;
    setAttrList(updatedAttributes);
  };

  // Create element
  const handleSubmit = async (e) => {
    e.preventDefault();
    const sanitizedAttributes = attributes.map((attr) => {
      if (attr.type === "number")
        return {
          ...attr,
          value:
            attr.value === "" || attr.value === null
              ? null
              : parseFloat(attr.value),
        };
      if (attr.type === "text")
        return {
          ...attr,
          value: Array.isArray(attr.value)
            ? attr.value.map((v) => ({
                option: v.option ?? "",
                prob: isNaN(parseFloat(v.prob)) ? 0 : parseFloat(v.prob),
              }))
            : [],
        };
      return attr;
    });
    const newElement = {
      name: elementName,
      type: null,
      data: sanitizedAttributes,
      project_id: parseInt(projectId),
    };
    try {
      const response = await fetch(`${API_URL}/api/elements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newElement),
      });
      if (!response.ok) throw new Error("Failed to create element");
      const createdElement = await response.json();
      setElements((prev) => [...prev, createdElement]);
      resetForm();
    } catch (err) {
      console.error(err);
      alert("Error creating element");
    }
  };

  // Save edits
  const handleSaveChanges = async () => {
    if (!selectedElement) return;

    // Check if element is used in any process
    const usedIn = processesElements.filter((process) =>
      process.elements.includes(selectedElement.name)
    );

    if (usedIn.length > 0) {
      // Restriction: element is used, cannot update
      const processNames = usedIn.map((p) => p.processName).join(", ");
      alert(
        `Cannot update element because it's used in the following process: ${processNames}`
      );
      return;
    }

    const sanitizedAttributes = attributes.map((attr) => {
      if (attr.type === "number")
        return {
          ...attr,
          value:
            attr.value === "" || attr.value === null
              ? null
              : parseFloat(attr.value),
        };
      if (attr.type === "text")
        return {
          ...attr,
          value: Array.isArray(attr.value)
            ? attr.value.map((v) => ({
                option: v.option ?? "",
                prob: isNaN(parseFloat(v.prob)) ? 0 : parseFloat(v.prob),
              }))
            : [],
        };
      return attr;
    });
    const updatedElement = {
      ...selectedElement,
      data: sanitizedAttributes,
      project_id: parseInt(projectId),
    };
    try {
      const response = await fetch(
        `${API_URL}/api/elements/${selectedElement.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedElement),
        }
      );
      if (!response.ok) throw new Error("Failed to update element");
      const updated = await response.json();
      setElements((prev) =>
        prev.map((el) => (el.id === updated.id ? updated : el))
      );
      setSelectedElement(updated);
      alert("Changes saved!");
    } catch (err) {
      console.error(err);
      alert("Error updating element");
    }
  };

  const handleDeleteElement = async (el) => {
    // Check if element is used in any process
    const usedIn = processesElements.filter((process) =>
      process.elements.includes(el.name)
    );

    if (usedIn.length > 0) {
      // Restriction: element is used, cannot delete
      const processNames = usedIn.map((p) => p.processName).join(", ");
      alert(
        `Cannot delete element because it's used in the following process: ${processNames}`
      );
      return;
    }

    // Safe to delete, call API
    try {
      const response = await fetch(`${API_URL}/api/elements/${el.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to delete element");
      }

      const result = await response.json();
      alert(`Element deleted: ${result.element.name}`);

      // Optional: remove the element from local state
      setElements((prev) => prev.filter((e) => e.id !== el.id));
    } catch (err) {
      console.error(err);
      alert("Error deleting element: " + err.message);
    }
  };

  const handleSelectElement = (el) => {
    setSelectedElement(el);
    setAttributes(el.data);
  };

  const handleCloseEditor = () => {
    setSelectedElement(null);
    resetForm();
  };

  return (
    <div className="process-container">
      <div className="process-card" style={{ position: "relative" }}>
        <IconButton
          onClick={() => navigate(`/processes/${projectId}`)}
          style={{
            position: "absolute",
            top: "1rem",
            left: "1rem",
            color: "white",
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <h1 className="home-title">Project Elements</h1>

        {/* Elements list */}
        <div
          className="recent-projects"
          style={{
            width: "100%",
            marginTop: "1rem",
            maxHeight: "200px",
            overflowY: "auto",
            padding: "0.5rem",
            backgroundColor: "#2a2a2a",
            borderRadius: "12px",
          }}
        >
          {elements.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {elements.map((el) => (
                <li
                  key={el.id}
                  style={{
                    padding: "0.5rem 1rem",
                    marginBottom: "0.5rem",
                    borderRadius: "10px",
                    backgroundColor: "#3a3a3a",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{el.name}</span>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => handleSelectElement(el)}>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteElement(el)}
                      style={{ color: "red" }}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "#aaa" }}>No elements found</p>
          )}
        </div>

        {/* New element form box */}
        <div
          style={{
            marginTop: "1rem",
            padding: "1rem",
            backgroundColor: "#1e1e1e",
            border: "1px solid #555",
            borderRadius: "12px",
          }}
        >
          <form>
            <div
              style={{ display: "flex", gap: "8px", marginBottom: "0.5rem" }}
            >
              <label>Element Name</label>
              <input
                type="text"
                value={elementName}
                onChange={(e) => setElementName(e.target.value)}
              />
            </div>

            <h4>Attributes</h4>
            {attributes.map((attribute, index) => (
              <div
                key={index}
                style={{
                  marginBottom: "0.5rem",
                  padding: "0.5rem",
                  border: "1px solid #444",
                  borderRadius: "8px",
                }}
              >
                <div
                  style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                >
                  <input
                    type="text"
                    placeholder="Attribute Name"
                    value={attribute.name}
                    onChange={(e) =>
                      handleAttrChange("name", e.target.value, index)
                    }
                  />
                  <select
                    value={attribute.type ?? ""}
                    onChange={(e) =>
                      handleAttrChange("type", e.target.value, index)
                    }
                  >
                    <option value="">Select a value type</option>
                    <option value="bool">Boolean</option>
                    <option value="text">Categoric</option>
                    <option value="number">Number</option>
                  </select>
                  {attribute.type === "bool" && (
                    <select
                      value={attribute.value ?? true}
                      onChange={(e) =>
                        handleAttrChange(
                          "value",
                          e.target.value === "true",
                          index
                        )
                      }
                    >
                      <option value={true}>True</option>
                      <option value={false}>False</option>
                    </select>
                  )}
                  {attribute.type === "number" && (
                    <input
                      type="number"
                      value={attribute.value ?? 0}
                      onChange={(e) =>
                        handleAttrChange("value", e.target.value, index)
                      }
                    />
                  )}
                </div>

                {attribute.type === "text" && (
                  <div style={{ marginTop: "0.5rem" }}>
                    <h4>Variations</h4>

                    {/* Header row */}
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontWeight: "bold",
                        marginBottom: "4px",
                      }}
                    >
                      <span style={{ width: "150px" }}>Value</span>
                      <span style={{ width: "120px" }}>Probability</span>
                    </div>

                    {attribute.value?.map((variation, vIndex) => (
                      <div
                        key={vIndex}
                        style={{
                          display: "flex",
                          gap: "8px",
                          marginBottom: "4px",
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Value"
                          value={variation.option}
                          onChange={(e) =>
                            handleVariationChange(
                              index,
                              vIndex,
                              "option",
                              e.target.value
                            )
                          }
                          style={{ width: "150px" }}
                        />
                        <input
                          type="number"
                          min="0"
                          max="1"
                          step="0.01"
                          value={!isNaN(variation.prob) ? variation.prob : ""}
                          onChange={(e) =>
                            handleVariationChange(
                              index,
                              vIndex,
                              "prob",
                              parseFloat(e.target.value)
                            )
                          }
                          style={{ width: "120px" }}
                        />
                      </div>
                    ))}

                    {/* Warning if probabilities don’t sum to 1 */}
                    {(() => {
                      const totalProb = attribute.value?.reduce(
                        (sum, v) => sum + (parseFloat(v.prob) || 0),
                        0
                      );
                      return totalProb !== 1 ? (
                        <p style={{ color: "orange", marginTop: "4px" }}>
                          ⚠️ Probabilities must add up to 1. Current total:{" "}
                          {totalProb.toFixed(2)}
                        </p>
                      ) : null;
                    })()}

                    <button
                      type="button"
                      onClick={() => handleAddVariation(index)}
                      style={{ marginTop: "0.5rem" }}
                    >
                      Add variation
                    </button>
                  </div>
                )}
              </div>
            ))}
            <button type="button" onClick={() => handleAddAttribute()}>
              Add Attribute
            </button>
          </form>
        </div>

        {/* Add element button outside form */}
        <div style={{ marginTop: "1rem" }}>
          <button type="button" onClick={handleSubmit}>
            Add Element
          </button>
        </div>
      </div>

      {/* Popup editor */}
      {selectedElement && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#1f1f1f",
              padding: "1rem",
              borderRadius: "12px",
              width: "500px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <button style={{ float: "right" }} onClick={handleCloseEditor}>
              Close
            </button>
            <h3>Editing Element: {selectedElement.name}</h3>
            {attributes.map((attribute, index) => (
              <div key={index} style={{ marginBottom: "0.5rem" }}>
                <hr />
                <div
                  style={{ display: "flex", gap: "8px", marginBottom: "4px" }}
                >
                  <input
                    type="text"
                    placeholder="Attribute Name"
                    value={attribute.name}
                    onChange={(e) =>
                      handleAttrChange("name", e.target.value, index)
                    }
                  />
                  <select
                    value={attribute.type ?? ""}
                    onChange={(e) =>
                      handleAttrChange("type", e.target.value, index)
                    }
                  >
                    <option value="">Select a value type</option>
                    <option value="bool">Boolean</option>
                    <option value="text">Categoric</option>
                    <option value="number">Number</option>
                  </select>
                  {attribute.type === "bool" && (
                    <select
                      value={attribute.value ?? true}
                      onChange={(e) =>
                        handleAttrChange(
                          "value",
                          e.target.value === "true",
                          index
                        )
                      }
                    >
                      <option value={true}>True</option>
                      <option value={false}>False</option>
                    </select>
                  )}
                  {attribute.type === "number" && (
                    <input
                      type="number"
                      value={attribute.value ?? 0}
                      onChange={(e) =>
                        handleAttrChange("value", e.target.value, index)
                      }
                    />
                  )}
                </div>

                {attribute.type === "text" && (
                  <div style={{ marginTop: "0.5rem" }}>
                    <h4>Variations</h4>

                    {/* Header row */}
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontWeight: "bold",
                        marginBottom: "4px",
                      }}
                    >
                      <span style={{ width: "150px" }}>Value</span>
                      <span style={{ width: "120px" }}>Probability</span>
                    </div>

                    {attribute.value?.map((variation, vIndex) => (
                      <div
                        key={vIndex}
                        style={{
                          display: "flex",
                          gap: "8px",
                          marginBottom: "4px",
                        }}
                      >
                        <input
                          type="text"
                          placeholder="Value"
                          value={variation.option}
                          onChange={(e) =>
                            handleVariationChange(
                              index,
                              vIndex,
                              "option",
                              e.target.value
                            )
                          }
                          style={{ width: "150px" }}
                        />
                        <input
                          type="number"
                          min="0"
                          max="1"
                          step="0.01"
                          value={!isNaN(variation.prob) ? variation.prob : ""}
                          onChange={(e) =>
                            handleVariationChange(
                              index,
                              vIndex,
                              "prob",
                              parseFloat(e.target.value)
                            )
                          }
                          style={{ width: "120px" }}
                        />
                      </div>
                    ))}

                    {/* Warning if probabilities don’t sum to 1 */}
                    {(() => {
                      const totalProb = attribute.value?.reduce(
                        (sum, v) => sum + (parseFloat(v.prob) || 0),
                        0
                      );
                      return totalProb !== 1 ? (
                        <p style={{ color: "orange", marginTop: "4px" }}>
                          ⚠️ Probabilities must add up to 1. Current total:{" "}
                          {totalProb.toFixed(2)}
                        </p>
                      ) : null;
                    })()}

                    <button
                      type="button"
                      onClick={() => handleAddVariation(index)}
                      style={{ marginTop: "0.5rem" }}
                    >
                      Add variation
                    </button>
                  </div>
                )}
              </div>
            ))}
            <button onClick={handleSaveChanges} style={{ marginTop: "1rem" }}>
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
