import { useNavigate, useLocation } from "react-router-dom";
import { InputLabel } from "@mui/material";
import "../CSSstyles/ElementsPage.css";
import { useState } from "react";
import { Element } from "../components/models/componentsMap"

export default function Elements() {
    const navigate = useNavigate();
    const location = useLocation();

    const [elementName, setElementName] = useState("");
    const [attributes, setAttributes] = useState([{type: null, name: "", value: null}]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Manda al backend un nuevo objeto de la clase Element?
        // new Element(type, name, value)
        // Para empezar a usarlo ahora sin backend se podria hacer un context por mientras y tener un state con lista de objetos element
        console.log({name: elementName, attributes});
    };

    const handleAttrChange = (field, value, index) => {
        let updatedAttributes = [...attributes];
        let updatedAttribute = { ...updatedAttributes[index] };

        if (field === 'type') {
            updatedAttribute.type = value;
            updatedAttribute.value = value === "text" ? [] : null;
        } else {
            updatedAttribute[field] = value;
        }

        updatedAttributes[index] = updatedAttribute;
        setAttributes(updatedAttributes);
    };

    const handleAddAttribute = () => {
        const updatedAttributes = [...attributes, {type: null, name: "", value: null}]
        setAttributes(updatedAttributes)
    }

    const handleVariationChange = (attrIndex, variationIndex, field, newValue) => {
        const updatedAttributes = [...attributes];
        const updatedVariations = [...(updatedAttributes[attrIndex].value || [])];

        updatedVariations[variationIndex] = {
        ...updatedVariations[variationIndex],
        [field]: field === "prob" ? parseFloat(newValue) : newValue,
        };

        updatedAttributes[attrIndex].value = updatedVariations;
        setAttributes(updatedAttributes);
    };

    const handleAddVariation = (attrIndex) => {
        const updatedAttributes = [...attributes];
        const newVariation = { option: "", prob: 0 };
        updatedAttributes[attrIndex].value = [
        ...(updatedAttributes[attrIndex].value || []),
        newVariation,
        ];
        setAttributes(updatedAttributes);
    };

    return(
        <div className="process-container">
            <div className="process-card">
                {/* Welcome section */}
                <div>
                    <h1 className="home-title">Project Elements</h1>
                </div>
                {'(Listar elementos aca)'}
                
                {/* Element creation form */}
                <form onSubmit={handleSubmit}>
                    <div style={{
                        display: "flex",
                        gap: "8px",
                        marginBottom: "4px",
                        }}
                    >
                        <label>Element Name</label>
                        <input type="text" value={elementName} onChange={(e) => setElementName(e.target.value)}></input>
                    </div>

                    <h4>Attributes</h4>
                    {attributes.map((attribute, index) => (
                        <div kay={index} style={{ marginBottom: "0.5rem" }}>
                            <hr />
                            <div style={{
                                display: "flex",
                                gap: "8px",
                                marginBottom: "4px",
                                }}
                            >
                                <input type="text" placeholder="Attribute Name" value={attribute.name} onChange={(e) => handleAttrChange('name', e.target.value, index)}></input>

                                <select type="text" value={attribute.type ?? ""} onChange={(e) => handleAttrChange('type', e.target.value, index)}>
                                    <option value="">Select a value type</option>
                                    <option value="bool" > Boolean </option>
                                    <option value="text" > Categoric </option>
                                    <option value="number" > Number </option>
                                </select>
                            
                                { attribute.type == 'bool' && (
                                    <>
                                        <select value={attribute.value ?? true} onChange={(e) => handleAttrChange('value', e.target.value == "true", index)} >
                                            <option value={true}> True </option>
                                            <option value={false}> False </option>
                                        </select>
                                    </>
                                )}
                            
                                { attribute.type == 'number' && (
                                    <>
                                        <input type="number" value={attribute.value ?? 0} onChange={(e) => handleAttrChange('value', e.target.value, index)}></input>
                                    </>
                                )}
                            </div>

                            {attribute.type === "text" && (
                                <div style={{ marginTop: "0.5rem" }}>

                                    <h4>Variations</h4>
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
                                                onChange={(e) => handleVariationChange(index, vIndex, "option", e.target.value)}
                                            />
                                            <input
                                                type="number"
                                                step="0.01"
                                                placeholder="Probability"
                                                value={variation.prob}
                                                onChange={(e) =>
                                                handleVariationChange(index, vIndex, "prob", e.target.value)}
                                            />
                                            </div>
                                    ))}
                                    <button type="button" onClick={() => handleAddVariation(index)}>
                                        Add variation
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    <div style={{ marginTop: "0.5rem" }}>
                        <button onClick={handleAddAttribute}> Add attribute </button>
                    </div>
                    <div style={{ marginTop: "0.5rem" }}>
                        <button type="submit"> Add Element </button>
                    </div>
                </form>

            </div>
        </div>
    )
}