import type { Picture } from "./types";

export const picture = (name: string, alt: string): Picture => ({ src: `/images/${name}.jpg`, alt });
