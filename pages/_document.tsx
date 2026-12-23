import { Html, Head, Main, NextScript } from "next/document";
import { PORTRAIT_AVIF, PORTRAIT_SIZES } from "../utils/portrait";

const FIRST_SCREEN_FONTS = [
  "montserrat-v31-latin-700.woff2",
  "montserrat-latin-600-normal.woff2",
  "caveat-latin-600-normal.woff2",
];

/**
 * Custom Document Component
 * Used to augment the application's <html> and <body> tags
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* The portrait is the largest thing on the first screen */}
        <link
          rel="preload"
          as="image"
          type="image/avif"
          href="/hero/jishnu-3d.avif"
          imageSrcSet={PORTRAIT_AVIF}
          imageSizes={PORTRAIT_SIZES}
          fetchPriority="high"
        />

        {/* Fonts on the first screen. Same URLs as in _fonts.scss */}
        {FIRST_SCREEN_FONTS.map((file) => (
          <link
            key={file}
            rel="preload"
            href={`/fonts/${file}`}
            as="font"
            type={`font/${file.split(".").pop()}`}
            crossOrigin="anonymous"
          />
        ))}

        {/* Browser bar colour on phones */}
        <meta name="theme-color" content="#9da284" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
