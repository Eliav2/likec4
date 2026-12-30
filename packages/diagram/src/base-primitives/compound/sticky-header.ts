// SPDX-License-Identifier: MIT
//
// Copyright (c) 2023-2026 Denis Davydkov
// Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
//
import type { BBox } from '@likec4/core/types'
import { clamp } from 'remeda'

export const HEADER_HEIGHT = 36
/** Enough for both buttons */
const MIN_WIDTH = 64

export type StickyHeader = {
  x: number
  y: number
  width: number
  /**
   * Size relative to the header at its own place
   */
  scale: number
  /**
   * Whether the header left its place at the top of the compound, and covers the content
   */
  isOverContent: boolean
}

/**
 * Height of the compound header below the `top` line.
 *
 * The header shrinks while its own place goes above the line, so it does not jump from one size to another.
 *
 * @param zoom - stuck headers do not grow with the zoom, several of them would cover the diagram
 */
export function headerHeight(compoundY: number, top: number, zoom: number): number {
  return clamp(compoundY + HEADER_HEIGHT - top, { min: HEADER_HEIGHT / Math.max(zoom, 1), max: HEADER_HEIGHT })
}

/**
 * Place of the compound header, when a part of the compound is out of the view.
 * The header follows the viewport, but never leaves the compound.
 *
 * All values are in flow coordinates.
 *
 * @param top - headers do not go above this line
 * @returns `null` when the header is visible at its own place, or the compound is not visible at all
 */
export function stickyHeader(compound: BBox, viewport: BBox, top: number, zoom: number): StickyHeader | null {
  const right = compound.x + compound.width,
    bottom = compound.y + compound.height,
    viewportRight = viewport.x + viewport.width,
    viewportBottom = viewport.y + viewport.height
  if (
    compound.x >= viewportRight || right <= viewport.x
    || compound.y >= viewportBottom || bottom <= viewport.y
  ) {
    return null
  }
  if (compound.x >= viewport.x && right <= viewportRight && compound.y >= top) {
    return null
  }
  const height = headerHeight(compound.y, top, zoom)
  const scale = height / HEADER_HEIGHT
  const minWidth = Math.min(MIN_WIDTH * scale, compound.width)
  const x = clamp(viewport.x, { min: compound.x, max: right - minWidth })
  const y = clamp(top, { min: compound.y, max: Math.max(compound.y, bottom - height) })
  return {
    x,
    y,
    width: clamp(viewportRight, { min: x + minWidth, max: right }) - x,
    scale,
    isOverContent: y > compound.y,
  }
}
