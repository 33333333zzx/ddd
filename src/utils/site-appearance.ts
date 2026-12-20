import appearance from "../data/appearance.json";
import { normalizeSiteFont } from "./content-fonts";

export const siteAppearance = { font: normalizeSiteFont(appearance.font) };
