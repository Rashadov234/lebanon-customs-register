import { useCustomsData } from '../../state/CustomsDataContext';
import { FilterBar } from './FilterBar';
import { GoodsSection } from './GoodsSection';
import { HomeHero } from './HomeHero';
import { MapSection } from './MapSection';
import { PartnersSection } from './PartnersSection';
import { SectionLinks } from './SectionLinks';
import { TimelineSection } from './TimelineSection';

export function HomePage() {
  const { isReady } = useCustomsData();
  return (
    <main className="page-view">
      <HomeHero />
      <SectionLinks />
      {isReady && (
        <>
          <FilterBar />
          <div className="container">
            <PartnersSection />
            <MapSection />
            <TimelineSection />
            <GoodsSection />
          </div>
        </>
      )}
    </main>
  );
}
