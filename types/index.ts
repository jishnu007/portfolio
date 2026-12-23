/**
 * Common type definitions for the portfolio
 */

export interface Project {
  title: string;
  /** A few words shown in handwriting next to the title */
  summary: string;
  images: string[];
  /** Hides the black strip at the top of the screenshots */
  trimTop?: boolean;
  /** Keeps the middle of the cover in view instead of its left side */
  centerCover?: boolean;
  highlights: string[];
  tags: string[];
  /** Leave out to hide the "Visit site" button */
  link?: string;
}

export type ScrollDirection = "up" | "down";

export interface UseScrollDirectionOptions {
  initialDirection: ScrollDirection;
  thresholdPixels: number;
}
