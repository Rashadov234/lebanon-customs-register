import './PageHeader.css';

/** Back button, breadcrumb, title and introduction at the top of every page except home. */
export const PageHeader = ({ title, children }) => (
  <>
    <div className="page-nav">
      <a className="page-nav__back" href="#">
        ← Back
      </a>
      <a href="#">Lebanon customs</a>
      <span>›</span>
      <span>{title}</span>
    </div>
    <div className="page-title">
      <h2>{title}</h2>
      <p className="lede">{children}</p>
    </div>
  </>
);
