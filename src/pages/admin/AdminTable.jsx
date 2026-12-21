export default function AdminTable({ title, columns, rows, error, reload, emptyMessage, children }) {
  if (error) {
    return (
      <div className="admin-dashboard__notice">
        <p role="alert">{error}</p>
        <button className="admin-button" type="button" onClick={reload}>Try again</button>
      </div>
    );
  }

  if (!rows) {
    return <p className="admin-dashboard__notice" role="status">Loading {title.toLowerCase()}…</p>;
  }

  if (rows.length === 0) return <p className="admin-dashboard__notice" role="status">{emptyMessage}</p>;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table" aria-label={title}>
        <thead>
          <tr>{columns.map((label) => <th key={label} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
