import React, { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, PencilLine, UploadCloud, X } from "lucide-react";

const AdminResourceForm = ({
  config,
  initialValues,
  editing,
  submitting,
  onSubmit,
  onCancel,
}) => {
  const [form, setForm] = useState(initialValues);
  const [files, setFiles] = useState({});

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();

    const missingText = config.fields.find(
      (field) => field.required && !String(form[field.name] || "").trim()
    );
    if (missingText) {
      toast.error(`${missingText.label} is required.`);
      return;
    }

    const missingFile = config.files.find(
      (file) => file.requiredOnCreate && !editing && !files[file.name]
    );
    if (missingFile) {
      toast.error(`${missingFile.label} is required.`);
      return;
    }

    onSubmit(form, files);
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="admin-form-head">
        <h2>
          {editing ? (
            <PencilLine size={20} className="inline mr-2" />
          ) : (
            <UploadCloud size={20} className="inline mr-2" />
          )}
          {editing ? `Edit ${config.singular}` : `New ${config.singular}`}
        </h2>
        <p className="admin-card-sub">{config.description}</p>
        {editing && (
          <button type="button" className="admin-cancel-btn" onClick={onCancel}>
            <X size={14} /> Cancel edit
          </button>
        )}
      </div>

      {config.fields.map((field) => (
        <div className="admin-field" key={field.name}>
          <label htmlFor={`${config.key}-${field.name}`}>
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {field.type === "textarea" ? (
            <textarea
              id={`${config.key}-${field.name}`}
              className="admin-textarea"
              placeholder={field.placeholder}
              value={form[field.name] || ""}
              onChange={(event) => setField(field.name, event.target.value)}
            />
          ) : (
            <input
              id={`${config.key}-${field.name}`}
              type={field.type || "text"}
              className={`admin-input ${field.type === "color" ? "h-12 p-1" : ""}`}
              placeholder={field.placeholder}
              value={form[field.name] || ""}
              onChange={(event) => setField(field.name, event.target.value)}
            />
          )}
          {field.help && <p className="admin-help">{field.help}</p>}
        </div>
      ))}

      {config.files.map((file) => (
        <div className="admin-field" key={file.name}>
          <label htmlFor={`${config.key}-${file.name}`}>
            {file.label}
            {file.requiredOnCreate && !editing ? " *" : ""}
            {editing ? " (optional)" : ""}
          </label>
          <input
            id={`${config.key}-${file.name}`}
            type="file"
            accept={file.accept}
            className="admin-file"
            onChange={(event) =>
              setFiles((prev) => ({
                ...prev,
                [file.name]: event.target.files?.[0] || null,
              }))
            }
          />
          {file.help && <p className="admin-help">{file.help}</p>}
        </div>
      ))}

      <button className="admin-submit" disabled={submitting}>
        {submitting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : editing ? (
          <PencilLine size={16} />
        ) : (
          <UploadCloud size={16} />
        )}
        {submitting
          ? "Saving..."
          : editing
            ? `Save ${config.singular}`
            : `Create ${config.singular}`}
      </button>
    </form>
  );
};

export default AdminResourceForm;
