import { useCustomsData } from '../state/CustomsDataContext';
import './Flag.css';

/**
 * A flag cut from the sprite in public/img/flags.webp. `index` is its position in the sprite.
 * Places without a flag have index -1 and get a grey box.
 */
export function Flag({ index, width = 24 }) {
  const { flagSprite } = useCustomsData();
  const height = width * 0.75;
  if (index < 0) return <span className="flag flag--missing" style={{ width, height }} />;

  const column = index % flagSprite.columns;
  const row = Math.floor(index / flagSprite.columns);
  return (
    <span
      className="flag"
      style={{
        width,
        height,
        backgroundImage: `url(${import.meta.env.BASE_URL}img/flags.webp)`,
        backgroundSize: `${flagSprite.columns * width}px ${flagSprite.rows * height}px`,
        backgroundPosition: `-${column * width}px -${row * height}px`,
      }}
    />
  );
}
