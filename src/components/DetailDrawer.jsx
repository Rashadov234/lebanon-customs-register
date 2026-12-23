import { useEffect, useRef } from 'react';
import { useExplorer } from '../state/ExplorerContext';
import { CountryDetails } from './CountryDetails';
import { GoodDetails } from './GoodDetails';
import { PairDetails } from './PairDetails';
import './DetailDrawer.css';
import { t } from '../i18n';

function DrawerContents({ countryId, hsCode, onClose }) {
  const { openDetail } = useExplorer();
  if (countryId != null && hsCode) {
    return <PairDetails countryId={countryId} hsCode={hsCode} onClose={onClose} />;
  }
  if (countryId != null) {
    return <CountryDetails countryId={countryId} onClose={onClose} />;
  }
  return (
    <GoodDetails
      hsCode={hsCode}
      onSelectGood={(code) => openDetail({ hsCode: code })}
      onClose={onClose}
    />
  );
}

function Drawer({ countryId, hsCode, onClose }) {
  const panelRef = useRef(null);

  // While open: move focus into the panel, stop the page from scrolling, and close on Escape.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    panelRef.current.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const closeOnEscape = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  useEffect(() => {
    panelRef.current.scrollTop = 0;
  }, [countryId, hsCode]);

  const closeOnBackdrop = (event) => event.target === event.currentTarget && onClose();
  return (
    <div className="drawer" onClick={closeOnBackdrop}>
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-label={t('common.details')} tabIndex="-1">
        <DrawerContents countryId={countryId} hsCode={hsCode} onClose={onClose} />
      </aside>
    </div>
  );
}

/** The side panel. It opens whenever something calls openDetail(). */
export function DetailDrawer() {
  const { detail, closeDetail } = useExplorer();
  return detail && <Drawer {...detail} onClose={closeDetail} />;
}
