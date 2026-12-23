import './PageHeader.css';

/** Back button, breadcrumb, title and introduction at the top of every page except home. */
export const PageHeader = ({ title, children }) => (
  <>
    <nav className="page-nav" aria-label="Breadcrumb">
      <a className="page-nav__back" href="#">
        <span aria-hidden="true">←</span> Back
      </a>
      <ol>
        <li>
          <a href="#">Lebanon customs</a>
        </li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
    <div className="page-title">
      <h2>{title}</h2>
      <p className="lede">{children}</p>
    </div>
  </>
);
