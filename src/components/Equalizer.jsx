import './Equalizer.css';

export default function Equalizer({ playing = false, bars = 4, className = '' }) {
  return (
    <span
      className={`eq ${playing ? 'eq--playing' : ''} ${className}`}
      role="img"
      aria-label={playing ? 'Now playing' : 'Paused'}
      aria-hidden={!playing}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className="eq__bar" />
      ))}
    </span>
  );
}
