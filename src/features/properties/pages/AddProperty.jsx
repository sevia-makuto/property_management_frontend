
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, MapPin } from "lucide-react";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";

import { createProperty } from "../../../services/authService";

import "./AddProperty.css";

function AddProperty() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    property_name: "",
    address: "",
    county: "",
    town: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
    }));

    setMessage("");
  }

  function validateForm() {
    const newErrors = {};

    const propertyName = formData.property_name.trim();
    const address = formData.address.trim();

    if (propertyName.length < 3) {
      newErrors.property_name =
        "Property name must contain at least 3 characters.";
    } else if (propertyName.length > 150) {
      newErrors.property_name =
        "Property name cannot exceed 150 characters.";
    }

    if (!address) {
      newErrors.address = "Property address is required.";
    } else if (address.length > 255) {
      newErrors.address = "Address cannot exceed 255 characters.";
    }

    if (formData.county.trim().length > 100) {
      newErrors.county = "County cannot exceed 100 characters.";
    }

    if (formData.town.trim().length > 100) {
      newErrors.town = "Town cannot exceed 100 characters.";
    }

    if (formData.description.trim().length > 2000) {
      newErrors.description =
        "Description cannot exceed 2000 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");

    if (!validateForm()) {
      setMessage("Please correct the highlighted fields.");
      return;
    }

    try {
      setLoading(true);

      const propertyData = {
        property_name: formData.property_name.trim(),
        address: formData.address.trim(),
        county: formData.county.trim(),
        town: formData.town.trim(),
        description: formData.description.trim(),
      };

      const response = await createProperty(propertyData);

      // Return to the properties page after successful creation.
      navigate("/properties", {
        replace: true,
        state: {
          successMessage:
            response.message || "Property created successfully.",
        },
      });

    } catch (error) {
      setMessage(
        error.message || "Unable to create property. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="add-property-page">
      <div className="add-property-heading">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/properties")}
          disabled={loading}
        >
          <ArrowLeft size={18} />
          <span>Back to properties</span>
        </button>

        <div className="add-property-title">
          <div className="page-title-icon">
            <Building2 size={24} />
          </div>

          <div>
            <h1>Add a property</h1>
            <p>
              Enter the details of the property you want to manage.
            </p>
          </div>
        </div>
      </div>

      <form className="property-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="form-section-heading">
            <div className="section-icon">
              <Building2 size={20} />
            </div>

            <div>
              <h2>Property information</h2>
              <p>Start with the basic details of your property.</p>
            </div>
          </div>

          <div className="form-fields">
            <Input
              label="Property name"
              name="property_name"
              id="property_name"
              placeholder="e.g. Makuto Apartments"
              value={formData.property_name}
              onChange={handleChange}
              required
              error={errors.property_name}
            />

            <div className="form-field">
              <label htmlFor="description">
                Property description
                <span className="optional-label">Optional</span>
              </label>

              <textarea
                id="description"
                name="description"
                placeholder="Tell us a little about this property..."
                value={formData.description}
                onChange={handleChange}
                maxLength={2000}
                rows={5}
                className={errors.description ? "input-error" : ""}
              />

              {errors.description && (
                <span className="field-error">
                  {errors.description}
                </span>
              )}

              <span className="character-count">
                {formData.description.length}/2000 characters
              </span>
            </div>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-heading">
            <div className="section-icon">
              <MapPin size={20} />
            </div>

            <div>
              <h2>Location details</h2>
              <p>Where is this property located?</p>
            </div>
          </div>

          <div className="form-fields">
            <Input
              label="Physical address"
              name="address"
              id="address"
              placeholder="e.g. Along Kakamega-Webuye Road"
              value={formData.address}
              onChange={handleChange}
              required
              error={errors.address}
            />

            <div className="form-grid">
              <Input
                label="County"
                name="county"
                id="county"
                placeholder="e.g. Kakamega"
                value={formData.county}
                onChange={handleChange}
                error={errors.county}
              />

              <Input
                label="Town"
                name="town"
                id="town"
                placeholder="e.g. Kakamega Town"
                value={formData.town}
                onChange={handleChange}
                error={errors.town}
              />
            </div>
          </div>
        </section>

        {message && (
          <div className="form-message" role="alert">
            {message}
          </div>
        )}

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate("/properties")}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? "Saving property..." : "Save property"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddProperty;
