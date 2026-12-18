import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Disc3,
  Loader2,
  Music2,
  Radio,
  RefreshCw,
} from "lucide-react";

import { getAdminResource } from "../../data/adminResources";
import AdminResourceForm from "../../components/admin/AdminResourceForm";
import AdminResourceList from "../../components/admin/AdminResourceList";

const headerIcons = {
  disc: Disc3,
  music: Music2,
  radio: Radio,
};

const errorMessage = (error, fallback) =>
  typeof error?.response?.data === "string"
    ? error.response.data
    : error?.response?.data?.message || fallback;

const AdminResourcePage = ({ resourceKey }) => {
  const config = getAdminResource(resourceKey);
  const HeaderIcon = headerIcons[config.icon] || Music2;

  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loadError, setLoadError] = useState("");

  const loadItems = useCallback(() => {
    setLoading(true);
    config.api
      .getAll()
      .then((response) => {
        setItems(config.extract(response));
        setLoadError("");
      })
      .catch(() => {
        setLoadError(`Couldn't load ${config.title.toLowerCase()}.`);
      })
      .finally(() => setLoading(false));
  }, [config]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleSubmit = async (form, files) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("request", JSON.stringify(config.payload(form)));
      Object.entries(files || {}).forEach(([key, file]) => {
        if (file) formData.append(key, file);
      });

      if (editing) {
        await config.api.update(editing[config.idKey], formData);
        toast.success(`${config.singular} updated successfully.`);
      } else {
        await config.api.create(formData);
        toast.success(`${config.singular} created successfully.`);
      }

      setEditing(null);
      setFormKey((key) => key + 1);
      loadItems();
    } catch (error) {
      toast.error(errorMessage(error, `Could not save ${config.singular}.`));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormKey((key) => key + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditing(null);
    setFormKey((key) => key + 1);
  };

  const handleDelete = async (item) => {
    const id = item[config.idKey];
    if (!window.confirm(`Delete "${item[config.titleKey]}"?`)) return;

    setDeletingId(id);
    try {
      await config.api.remove(id);
      setItems((prev) => prev.filter((entry) => entry[config.idKey] !== id));
      if (editing?.[config.idKey] === id) handleCancelEdit();
      toast.success(`${config.singular} deleted.`);
    } catch (error) {
      toast.error(errorMessage(error, `Could not delete ${config.singular}.`));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <h1 className="flex items-center gap-3">
            <HeaderIcon size={28} className="text-[#7ee2a8]" />
            {config.title}
          </h1>
          <p>{config.description}</p>
        </div>
        <button className="topbar-pill muted" onClick={loadItems} disabled={loading}>
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="admin-stat-row">
        <div className="admin-stat-card">
          <span>Total {config.title.toLowerCase()}</span>
          <strong>{items.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Current action</span>
          <strong>{editing ? "Updating" : "Creating"}</strong>
        </div>
      </div>

      {loadError && (
        <div className="admin-error-banner">{loadError}</div>
      )}

      <div className="admin-grid">
        <div className="admin-card">
          <AdminResourceForm
            key={`${config.key}-${formKey}`}
            config={config}
            initialValues={editing ? config.toForm(editing) : config.emptyForm()}
            editing={Boolean(editing)}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
          />
        </div>

        <div className="admin-card">
          <div className="admin-form-head">
            <h2>Current {config.title.toLowerCase()}</h2>
            <p className="admin-card-sub">
              Edit details or remove items from the catalog.
            </p>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-[#9aa3a0]">
              <Loader2 size={16} className="animate-spin" />
              Loading {config.title.toLowerCase()}...
            </div>
          ) : (
            <AdminResourceList
              config={config}
              items={items}
              editingId={editing?.[config.idKey]}
              deletingId={deletingId}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default AdminResourcePage;
