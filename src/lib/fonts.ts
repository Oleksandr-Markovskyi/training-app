import { Archivo, JetBrains_Mono } from "next/font/google";

/** Display + body font used across all screens (weights 400-900 per the OVERLOAD design). */
export const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

/** Monospace font used for all numeric/data display (weights, reps, dates, tonnage). */
export const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});
