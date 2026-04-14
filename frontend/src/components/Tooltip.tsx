import { useState, useRef, useEffect } from 'react';

interface TooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  maxWidth?: number;
}

export default function Tooltip({
  content,
  children,
  position = 'top',
  maxWidth = 280,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const show = () => setVisible(true);
  const hide = () => setVisible(false);

  useEffect(() => {
    if (!visible || !triggerRef.current || !tooltipRef.current) return;
    const t = triggerRef.current.getBoundingClientRect();
    const tip = tooltipRef.current.getBoundingClientRect();
    const scroll = { x: window.scrollX, y: window.scrollY };
    let top = 0, left = 0;

    switch (position) {
      case 'top':
        top = t.top + scroll.y - tip.height - 8;
        left = t.left + scroll.x + t.width / 2 - tip.width / 2;
        break;
      case 'bottom':
        top = t.bottom + scroll.y + 8;
        left = t.left + scroll.x + t.width / 2 - tip.width / 2;
        break;
      case 'left':
        top = t.top + scroll.y + t.height / 2 - tip.height / 2;
        left = t.left + scroll.x - tip.width - 8;
        break;
      case 'right':
        top = t.top + scroll.y + t.height / 2 - tip.height / 2;
        left = t.right + scroll.x + 8;
        break;
    }

    // Keep inside viewport
    left = Math.max(8, Math.min(left, window.innerWidth - tip.width - 8));
    setCoords({ top, left });
  }, [visible, position]);

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline-flex items-center"
      >
        {children}
      </span>

      {visible && (
        <div
          ref={tooltipRef}
          role="tooltip"
          style={{ top: coords.top, left: coords.left, maxWidth, position: 'fixed', zIndex: 9999 }}
          className="px-3 py-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs rounded-lg shadow-xl pointer-events-none leading-relaxed"
        >
          {content}
          {/* Arrow */}
          <span
            className={`absolute w-2 h-2 bg-gray-900 dark:bg-gray-100 rotate-45 ${
              position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
              position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
              position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
              'left-[-4px] top-1/2 -translate-y-1/2'
            }`}
          />
        </div>
      )}
    </>
  );
}
