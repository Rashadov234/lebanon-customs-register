import './CloseButton.css';
import { t } from '../i18n';

export const CloseButton = ({ label = t('common.close'), onClick }) => (
  <button type="button" className="close-button" aria-label={label} onClick={onClick}>
    <svg width="16" height="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 2l12 12M14 2L2 14" />
    </svg>
  </button>
);
