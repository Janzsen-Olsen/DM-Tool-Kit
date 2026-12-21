/** A centred card for "loading" and "something went wrong" messages. */
interface StatusPanelProps {
  title: string;
  message?: string;
  details?: string[];
  tone?: 'neutral' | 'error';
}

export function StatusPanel({ title, message, details, tone = 'neutral' }: StatusPanelProps) {
  return (
    <section
      className={`status-panel status-panel--${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <h1 className="status-panel__title">{title}</h1>
      {message && <p className="status-panel__message">{message}</p>}
      {details && details.length > 0 && (
        <ul className="status-panel__details">
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
