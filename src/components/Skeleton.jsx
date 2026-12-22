import "../style/Skeleton.css";

export default function Skeleton({ className = "", width, height }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
