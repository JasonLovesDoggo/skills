const CLICKS = ["click 1", "click 2", "click 1,000"]

export default ({ arrow, box, note, title }) => [
  title("Before: every click is checked against every rule"),
  CLICKS.map((click, row) => {
    const y = 110 + row * 90
    return [
      box(40, y, 250, 70, `"Log in" ${click}`),
      arrow([295, y + 35], [465, y + 35]),
      box(470, y, 260, 70, "12 rules"),
      arrow([735, y + 35], [905, y + 35]),
      box(910, y, 250, 70, "No match"),
    ]
  }),
  note(40, 410, "All 1,000 clicks saved exactly the same text.\nThe answer is the same every time: 12,000 checks for one answer.", 20),
]
