import React from "react";
import { Disc3, Music2, PencilLine, Radio, Trash2 } from "lucide-react";

const fallbackIcons = {
  disc: Disc3,
  music: Music2,
  radio: Radio,
};

const AdminResourceList = ({
  config,
  items,
  editingId,
  deletingId,
  onEdit,
  onDelete,
}) => {
  const FallbackIcon = fallbackIcons[config.icon] || Music2;

  if (!items.length) {
    return (
      <p className="text-sm text-[#9aa3a0]">
        No {config.title.toLowerCase()} yet.
      </p>
    );
  }

  return (
    <div className="admin-list">
      {items.map((item) => {
        const id = item[config.idKey];
        return (
          <div
            className={`admin-list-item ${editingId === id ? "editing" : ""}`}
            key={id}
          >
            {item[config.imageKey] ? (
              <img
                className="admin-list-thumb"
                src={item[config.imageKey]}
                alt=""
              />
            ) : (
              <div className="admin-list-thumb fallback">
                <FallbackIcon size={20} />
              </div>
            )}

            <div className="admin-list-meta">
              <p className="admin-list-title">
                {item[config.titleKey] || `Untitled ${config.singular}`}
              </p>
              <p className="admin-list-sub">{config.subtitle(item)}</p>
            </div>

            <button
              className="admin-edit-btn"
              onClick={() => onEdit(item)}
              title={`Edit ${config.singular}`}
            >
              <PencilLine size={14} />
              <span>Edit</span>
            </button>
            <button
              className="admin-delete-btn"
              onClick={() => onDelete(item)}
              disabled={deletingId === id}
              title={`Delete ${config.singular}`}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default AdminResourceList;
