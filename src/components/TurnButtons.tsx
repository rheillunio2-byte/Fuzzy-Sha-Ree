import { RotateCcw, RotateCw } from 'lucide-react';

/** Keyboard and touch alternative to dragging a 3D view. */
export default function TurnButtons({ onTurn }: { onTurn: (radians: number) => void }) {
  return (
    <div className="turn">
      <button type="button" className="icon-btn" onClick={() => onTurn(-0.6)} aria-label="Turn left"><RotateCcw size={17} /></button>
      <button type="button" className="icon-btn" onClick={() => onTurn(0.6)} aria-label="Turn right"><RotateCw size={17} /></button>
    </div>
  );
}
