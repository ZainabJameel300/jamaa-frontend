import { useEffect, useRef, useState } from "react";

export default function AdminDeleteDialog({ title, name, description, onDelete, onClose, onDeleted }) {
  const dialog = useRef(null);
  const cancelButton = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    cancelButton.current.focus();
    return () => element.close();
  }, []);

  async function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    setError("");
    try {
      await onDelete();
      onDeleted();
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        onDeleted();
        return;
      }
      setError("Couldn't complete the deletion. Try again.");
      setDeleting(false);
    }
  }

  function cancel(event) {
    event.preventDefault();
    if (!deleting) onClose();
  }

  return (
    <dialog
      ref={dialog}
      className="admin-delete-dialog"
      aria-labelledby="admin-delete-title"
      aria-describedby="admin-delete-description"
      onCancel={cancel}
    >
      <h3 id="admin-delete-title">{title}</h3>
      <p id="admin-delete-description">{description}</p>
      <p className="admin-delete-dialog__target">{name}</p>
      {error && <p className="admin-dashboard__error" role="alert">{error}</p>}
      <div className="admin-actions admin-delete-dialog__actions">
        <button className="admin-button" ref={cancelButton} type="button" disabled={deleting} onClick={onClose}>
          Cancel
        </button>
        <button className="admin-button admin-button--danger" type="button" disabled={deleting} onClick={confirmDelete}>
          {deleting ? "Deleting…" : title.replace(/\?$/, "")}
        </button>
      </div>
    </dialog>
  );
}
