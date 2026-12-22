export default ({ arrow, box, note, title }) => [
  title("After: the same text is checked once, then remembered"),
  box(40, 110, 250, 70, '"Log in" click 1'),
  box(40, 200, 250, 70, '"Log in" click 2'),
  box(40, 290, 250, 70, '"Log in" click 1,000'),
  arrow([295, 145], [465, 145], "new text"),
  box(470, 110, 260, 70, "12 rules"),
  arrow([735, 145], [905, 145], "remember"),
  box(910, 110, 250, 250, "Remembered\nanswer:\nno match"),
  arrow([295, 235], [905, 235], "seen before"),
  arrow([295, 325], [905, 325], "seen before"),
  note(40, 410, "12 checks instead of 12,000.\nEvery click and every person is still counted.", 20),
]
