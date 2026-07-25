export function Skeleton({ className = '', style = {} }) {
  return <div className={`skeleton ${className}`} style={style} />;
}

export function BookCardSkeleton() {
  return (
    <div className="book-card" style={{ pointerEvents: 'none' }}>
      <div className="book-card-cover">
        <Skeleton style={{ width: '100%', height: '100%', minHeight: 280 }} />
      </div>
      <div className="book-card-body">
        <Skeleton style={{ height: 20, width: '90%', marginBottom: 8 }} />
        <Skeleton style={{ height: 16, width: '60%', marginBottom: 12 }} />
        <Skeleton style={{ height: 24, width: 70 }} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i}><Skeleton style={{ height: 20, width: '80%' }} /></td>
      ))}
    </tr>
  );
}
