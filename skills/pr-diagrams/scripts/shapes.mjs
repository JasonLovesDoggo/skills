const INK = "#000000"
const LABEL_SIZE = 18
const shape = (type, x, y, width, height, text, fontSize) => ({
  type, x, y, width, height,
  strokeColor: INK, backgroundColor: "transparent", strokeWidth: 2,
  ...(type === "rectangle" && { roundness: { type: 3 } }),
  label: { text, fontSize, strokeColor: INK },
})

export const box = (x, y, width, height, text) => shape("rectangle", x, y, width, height, text, 20)
export const question = (x, y, width, height, text) => shape("diamond", x, y, width, height, text, LABEL_SIZE)
export const note = (x, y, text, fontSize = LABEL_SIZE) => ({ type: "text", x, y, text, fontSize, strokeColor: INK })
export const title = (text) => note(40, 20, text, 28)

/** The label sits beside the line. Excalidraw's own arrow labels sit on it and touch it. */
export function arrow([x1, y1], [x2, y2], label) {
  const line = { type: "arrow", x: x1, y: y1, points: [[0, 0], [x2 - x1, y2 - y1]], strokeColor: INK, strokeWidth: 2 }
  if (!label) return line
  const isVertical = Math.abs(y2 - y1) > Math.abs(x2 - x1)
  const middle = [(x1 + x2) / 2, (y1 + y2) / 2]
  const at = isVertical ? [middle[0] + 14, middle[1] - 12] : [middle[0] - label.length * 4.4, middle[1] - 32]
  return [line, note(...at, label)]
}
