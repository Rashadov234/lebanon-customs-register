import { DATA_SOURCE, FIRST_YEAR, PARTIAL_YEAR } from '../lib/constants';
import './SiteStrip.css';

export const SiteStrip = () => (
  <div className="site-strip">
    <div className="container">
      <span>
        Lebanon customs, {FIRST_YEAR}–{PARTIAL_YEAR}
      </span>
      <span>
        Data: <a href={DATA_SOURCE.url}>Gherbal Initiative</a>
      </span>
    </div>
  </div>
);
