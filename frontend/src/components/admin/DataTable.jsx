export default function DataTable({ columns, children, emptyMessage = 'No data' }) {
  return (
    <div className="admin-table-wrap">
      <table className="table table-hover mb-0">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {children || (
            <tr>
              <td colSpan={columns.length} className="text-center text-muted py-5">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
