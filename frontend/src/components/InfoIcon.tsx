import Tooltip from './Tooltip';
import type { TooltipKey } from '../lib/tooltips';
import { TOOLTIPS } from '../lib/tooltips';

interface InfoIconProps {
  tipKey: TooltipKey;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export default function InfoIcon({ tipKey, position = 'top' }: InfoIconProps) {
  return (
    <Tooltip content={TOOLTIPS[tipKey]} position={position} maxWidth={300}>
      <span
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-[10px] font-bold cursor-help select-none ml-1 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
        aria-label="Más información"
      >
        ?
      </span>
    </Tooltip>
  );
}
