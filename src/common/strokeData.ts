/**
 * Shape of one character's stroke-order data, as used by hanzi-writer.
 * Shared by the idiom game's writing stage and the writing games'
 * generated stroke data. The data comes from hanzi-writer-data, under
 * the Arphic Public License: see hanziStrokeData.LICENSE.txt here.
 *
 * src/common/ is kept by both the idiom game and the writing games
 * when they split into separate repos (see SPLIT-PLAN.md), so nothing
 * in it may import from either side.
 */
export interface WritingCharacterData {
  strokes: string[];
  medians: number[][][];
  radStrokes?: number[];
}
