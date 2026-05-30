interface Props {
  label: string;
  current: number;
  target: number;
  color: string;
  unit?: string;
}

export default function PFCBar({ label, current, target, color, unit = 'g' }: Props) {
  const percentage = Math.min((current / target) * 100, 100);
  const remaining = target - current;
  const isOver = remaining < 0;

  return (
    <div className="mb-3">
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        <span className="text-xs text-gray-400">
          <span className={`font-bold text-sm ${isOver ? 'text-red-500' : 'text-gray-700'}`}>
            {Math.round(current)}
          </span>
          {' / '}
          {target}
          {unit}
        </span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            backgroundColor: isOver ? '#ef4444' : color,
          }}
        />
      </div>
      <div className="text-right mt-0.5">
        <span className={`text-xs ${isOver ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
          {isOver ? `${Math.abs(Math.round(remaining))}${unit}オーバー` : `残り ${Math.round(remaining)}${unit}`}
        </span>
      </div>
    </div>
  );
}
