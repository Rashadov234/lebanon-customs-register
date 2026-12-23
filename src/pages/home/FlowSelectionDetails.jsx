import { useEffect, useRef, useState } from 'react';
import { CountryDetails } from '../../components/CountryDetails';
import { DetailHeader } from '../../components/DetailHeader';
import { GoodDetails } from '../../components/GoodDetails';
import { navigateTo, PAGES } from '../../hooks/useHashRoute';
import { scrollBehavior } from '../../hooks/useMediaQuery';
import { NODE_TYPES } from '../../lib/flow';
import { formatAmount } from '../../lib/format';
import { REGISTER_VIEWS, useExplorer } from '../../state/ExplorerContext';
import { GroupBreakdown } from './GroupBreakdown';
import './FlowSelectionDetails.css';

/** A card under the diagram that scrolls into view when it opens. */
function DetailsCard({ children }) {
  const cardRef = useRef(null);
  useEffect(() => {
    cardRef.current.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
  }, []);
  return (
    <div className="card flow-details" ref={cardRef}>
      {children}
    </div>
  );
}

/** A good at any HS level. Its own links go deeper inside the same card. */
function GoodCard({ hsCode, onClose }) {
  const [code, setCode] = useState(hsCode);
  return (
    <DetailsCard>
      <GoodDetails hsCode={code} isWide onSelectGood={setCode} onClose={onClose} />
    </DetailsCard>
  );
}

/** The smaller partners or goods grouped as "N others": they are listed one by one in the register. */
function OthersCard({ node, goodsLevel, onClose }) {
  const { filters, updateRegister } = useExplorer();
  const isPartners = node.type === NODE_TYPES.OTHER_COUNTRIES;

  function openRegister() {
    updateRegister({
      countryId: null,
      hsCode: null,
      view: isPartners ? REGISTER_VIEWS.PARTNERS : goodsLevel,
    });
    navigateTo(PAGES.REGISTER);
  }

  return (
    <DetailsCard>
      <DetailHeader
        title={`${node.label}, together`}
        amount={formatAmount(node.total, filters.metric)}
        onClose={onClose}
      />
      <p className="note flow-details__text">
        The diagram shows the ten largest {isPartners ? 'partners' : 'goods'} on their own and adds
        up the rest here. The register lists every one of them.
      </p>
      <div className="actions">
        <button type="button" className="pill" onClick={openRegister}>
          Open in the register
        </button>
      </div>
    </DetailsCard>
  );
}

/** Details of whatever was clicked in the flow diagram. Closing them clears the selection. */
export function FlowSelectionDetails({ node, goodsLevel, onClose }) {
  switch (node.type) {
    case NODE_TYPES.REGION:
    case NODE_TYPES.KIND:
      return <GroupBreakdown node={node} onClose={onClose} />;
    case NODE_TYPES.COUNTRY:
      return (
        <DetailsCard>
          <CountryDetails countryId={node.id} onClose={onClose} />
        </DetailsCard>
      );
    case NODE_TYPES.CHAPTER:
      return <GoodCard hsCode={node.id} onClose={onClose} />;
    default:
      return <OthersCard node={node} goodsLevel={goodsLevel} onClose={onClose} />;
  }
}
