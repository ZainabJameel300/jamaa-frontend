import Skeleton from "../../components/Skeleton";

export default function AdminTable({ title, columns, rows, error, reload, emptyMessage, children }) {
  if (error) {
    return (
      <div className="admin-dashboard__notice">
        <p role="alert">{error}</p>
        <button className="admin-button" type="button" onClick={reload}>Try again</button>
      </div>
    );
  }

  if (rows?.length === 0) return <p className="admin-dashboard__notice" role="status">{emptyMessage}</p>;

  return (
    <div className="admin-table-wrap">
      {!rows && <span className="skeleton-loading-label" role="status">Loading {title.toLowerCase()}.</span>}
      <table className="admin-table" aria-label={title} aria-busy={!rows}>
        <thead>
          <tr>{columns.map((label) => <th key={label} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows ? children : [1, 2, 3].map((row) => (
            <tr key={row} aria-hidden="true">
              {columns.map((label) => (
                <td key={label}><Skeleton width="76%" height={18} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
