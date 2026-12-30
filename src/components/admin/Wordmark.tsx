import Image from "next/image";

/** The company's logo, in the colour that suits where it sits. */
export function Wordmark({ size = "sm", onDark }: { size?: "sm" | "lg"; onDark?: boolean }) {
  const props = { alt: "Afri Ventures", width: 186, height: 44, className: `wordmark ${size === "lg" ? "lg" : ""}`, priority: true };
  return onDark ? (
    <Image src="/brand/logo-on-dark.png" {...props} />
  ) : (
    <span className="wordmarks">
      <Image src="/brand/logo.png" {...props} className={`${props.className} onLight`} />
      <Image src="/brand/logo-on-dark.png" {...props} className={`${props.className} onDark`} />
    </span>
  );
}
