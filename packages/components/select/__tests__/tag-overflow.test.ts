import { describe, expect, it } from 'vitest'
import { calculateVisibleTagCount } from '../src/tag-overflow'

describe('Select tag overflow', () => {
  it.each([
    [[], 0],
    [[600], 1],
    [[600, 40, 50], 1],
    [[50, 600], 1],
  ] as const)('keeps the first long label for %j', (tagWidths, expected) => {
    expect(
      calculateVisibleTagCount({
        availableWidth: 120,
        tagWidths,
        overflowWidth: 32,
        reservedWidth: 28,
      }),
    ).toBe(expected)
  })

  it('reserves a counter for unmeasured selections', () => {
    expect(
      calculateVisibleTagCount({
        availableWidth: 120,
        tagWidths: [52, 52],
        overflowWidth: 32,
        totalCount: 3,
      }),
    ).toBe(1)
  })

  it('keeps every tag when they fit', () => {
    expect(
      calculateVisibleTagCount({
        availableWidth: 240,
        tagWidths: [60, 70, 50],
        overflowWidth: 36,
        reservedWidth: 30,
      }),
    ).toBe(3)
  })

  it('reserves room for the input and +N counter', () => {
    expect(
      calculateVisibleTagCount({
        availableWidth: 200,
        tagWidths: [72, 64, 58, 80],
        overflowWidth: 34,
        reservedWidth: 30,
      }),
    ).toBe(2)
  })

  it('recalculates the visible count as space grows', () => {
    const tagWidths = [72, 64, 58, 80]
    const compact = calculateVisibleTagCount({
      availableWidth: 200,
      tagWidths,
      overflowWidth: 34,
      reservedWidth: 30,
    })
    const wide = calculateVisibleTagCount({
      availableWidth: 330,
      tagWidths,
      overflowWidth: 34,
      reservedWidth: 30,
    })

    expect(compact).toBe(2)
    expect(wide).toBe(4)
  })

  it('treats maxVisible as an optional upper bound', () => {
    expect(
      calculateVisibleTagCount({
        availableWidth: 500,
        tagWidths: [60, 60, 60, 60],
        overflowWidth: 34,
        maxVisible: 2,
      }),
    ).toBe(2)
  })
})
