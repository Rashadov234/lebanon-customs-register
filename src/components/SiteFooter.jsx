import './SiteFooter.css';

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="container note">
      <p>
        All figures come from the{' '}
        <a href="https://elgherbal.org/en/customs">Gherbal Initiative customs register</a>. 2026 is a
        partial year. Through 2015 the source is Gherbal&apos;s database at HS4 level. From 2016 it is
        the detailed customs tables, which leave re-exports out, so exports before and after 2016 are
        not strictly comparable. Weights, HS6 and HS8 lines, and goods by country start in 2016.
      </p>
      <p>
        For 2011–2015 the goods tables add up to $681M less in imports than the yearly totals; both
        are shown as published. The register also counts a few lines that are not countries, such as
        ship stores and free zones. Flags: flag-icons (MIT).
      </p>
    </div>
  </footer>
);
