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
/** A partner's logo, sized so that wide word marks and tall emblems look equally big. */
export function BrandLogo({ id, name }: { id: string; name: string }) {
  const [width, height] = SIZES[id];
  return (
    <span className={styles.logo}>
      <Image src={`/logos/${id}.png`} alt={name} width={width} height={height} sizes="220px" quality={90} data-brand={id} />
    </span>
  );
}
