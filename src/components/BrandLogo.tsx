import Image from "next/image";
import styles from "./BrandLogo.module.css";

// The pixel size of each file in public/logos.
const SIZES: Record<string, [number, number]> = {
  soueast: [1588, 104],
  isuzu: [1040, 176],
  foton: [998, 307],
  baic: [1017, 201],
  arcfox: [651, 105],
  mitsubishi: [484, 572],
  bridgestone: [482, 265],
  firestone: [484, 332],
  bosch: [483, 108],
};
// These have black lettering, so dark backgrounds get a copy with white lettering.
const ON_DARK = new Set(["arcfox", "mitsubishi", "bridgestone", "bosch"]);

/** A partner's logo, sized so that wide word marks and tall emblems look equally big. */
export function BrandLogo({ id, name, light }: { id: string; name: string; /** the background stays white in dark mode */ light?: boolean }) {
  const [width, height] = SIZES[id];
  const dark = !light && ON_DARK.has(id);
  const image = (file: string, alt: string, className?: string) => (
    <Image src={`/logos/${file}.png`} alt={alt} width={width} height={height} sizes="220px" quality={90} data-brand={id} className={className} />
  );
  return (
    <span className={styles.logo}>
      {image(id, name, dark ? styles.onLight : undefined)}
      {dark ? image(`${id}-dark`, name, styles.onDark) : null}
    </span>
  );
}
