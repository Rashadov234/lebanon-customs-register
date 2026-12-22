import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import './Tooltip.css';

const TooltipContext = createContext(null);

const EDGE_MARGIN = 8;

/** Keeps the tooltip beside the pointer and inside the window. */
function positionFor({ x, y }, { offsetWidth, offsetHeight }) {
  const rightmost = window.innerWidth - offsetWidth - EDGE_MARGIN;
  const fitsBelow = y + offsetHeight + 24 <= window.innerHeight;
  return {
    left: Math.min(rightmost, Math.max(EDGE_MARGIN, x + 14)),
    top: fitsBelow ? y + 16 : y - offsetHeight - 10,
  };
}

export function TooltipProvider({ children }) {
  const [content, setContent] = useState(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const tooltipRef = useRef(null);

  const hide = useCallback(() => setIsVisible(false), []);
  const show = useCallback((nextContent, event) => {
    setContent(nextContent);
    setPointer({ x: event.clientX, y: event.clientY });
    setIsVisible(true);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('pointerdown', hide);
    return () => {
      window.removeEventListener('scroll', hide);
      window.removeEventListener('pointerdown', hide);
    };
  }, [hide]);

  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    const { left, top } = positionFor(pointer, tooltip);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }, [pointer, content]);

  const value = useMemo(() => ({ show, hide }), [show, hide]);
  return (
    <TooltipContext value={value}>
      {children}
      <div
        ref={tooltipRef}
        className={`tooltip ${isVisible ? 'tooltip--visible' : ''}`}
        role="status"
      >
        {content}
      </div>
    </TooltipContext>
  );
}

/** Usage: const tooltip = useTooltip(); <button {...tooltip('China: $30.6B')}> */
export function useTooltip() {
  const { show, hide } = useContext(TooltipContext);
  return useCallback(
    (content) => ({
      onPointerMove: (event) => show(content, event),
      onPointerLeave: hide,
    }),
    [show, hide],
  );
}
