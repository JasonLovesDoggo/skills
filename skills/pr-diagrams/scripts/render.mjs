#!/usr/bin/env node
// Usage: node render.mjs <diagram.mjs>...   Writes <diagram>.png and <diagram>.excalidraw next to each.
import { spawn } from "node:child_process"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import * as shapes from "./shapes.mjs"

const CHROME_BY_PLATFORM = {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  win32: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
}
const CHROME = process.env.CHROME_PATH ?? CHROME_BY_PLATFORM[process.platform] ?? "google-chrome"
const EXCALIDRAW = "https://esm.sh/@excalidraw/excalidraw@0.18.0"
const TIMEOUT_MS = 60_000

const PAGE = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fff}svg{display:block}</style>
<script>window.EXCALIDRAW_ASSET_PATH="${EXCALIDRAW}/dist/prod/"</script>`

async function draw(moduleUrl, skeleton) {
  const { convertToExcalidrawElements, exportToSvg, serializeAsJSON } = await import(moduleUrl)
  const elements = convertToExcalidrawElements(skeleton, { regenerateIds: false })
  const appState = { exportBackground: true, viewBackgroundColor: "#ffffff", exportPadding: 24 }
  const svg = await exportToSvg({ elements, appState, files: null })
  document.body.replaceChildren(svg)
  const fonts = [...document.fonts]
  await Promise.all(fonts.map((font) => font.load()))
  if (fonts.length === 0) throw new Error("Excalidraw's font did not load, so the text would be blank")
  const { width, height } = svg.getBoundingClientRect()
  return { width, height, scene: serializeAsJSON(elements, appState, {}, "local") }
}

async function openChrome(profile) {
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"])
  const endpoint = await new Promise((resolve, reject) => {
    chrome.once("error", reject)
    chrome.once("exit", () => reject(new Error("Chrome closed before it was ready")))
    chrome.stderr.on("data", (chunk) => {
      const match = /ws:\/\/[^/]+/.exec(String(chunk))
      if (match) resolve(match[0].replace("ws:", "http:"))
    })
  })
  const targets = await (await fetch(`${endpoint}/json`)).json()
  const socket = new WebSocket(targets.find(({ type }) => type === "page").webSocketDebuggerUrl)
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }))
  const waiting = new Map()
  socket.addEventListener("message", ({ data }) => {
    const { id, result, error } = JSON.parse(data)
    const call = waiting.get(id)
    if (!call) return
    waiting.delete(id)
    if (error) call.reject(new Error(error.message))
    else call.resolve(result)
  })
  let lastId = 0
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId
      waiting.set(id, { resolve, reject })
      setTimeout(() => reject(new Error(`${method} took over ${TIMEOUT_MS / 1000}s`)), TIMEOUT_MS).unref()
      socket.send(JSON.stringify({ id, method, params }))
    })
  return { chrome, socket, send }
}

const files = process.argv.slice(2)
if (files.length === 0) {
  console.error("Usage: node render.mjs <diagram.mjs>...")
  process.exit(1)
}

const profile = await mkdtemp(path.join(tmpdir(), "pr-diagrams-"))
const { chrome, socket, send } = await openChrome(profile)
try {
  const { frameTree } = await send("Page.getFrameTree")
  for (const file of files) {
    const { default: diagram } = await import(pathToFileURL(path.resolve(file)))
    await send("Page.setDocumentContent", { frameId: frameTree.frame.id, html: PAGE })
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression: `(${draw})(${JSON.stringify(`${EXCALIDRAW}?bundle-deps`)}, ${JSON.stringify(diagram(shapes).flat(Infinity))})`,
      awaitPromise: true,
      returnByValue: true,
    })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    const { width, height, scene } = result.value
    const { data } = await send("Page.captureScreenshot", {
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 2 },
    })
    const base = file.replace(/\.m?js$/, "")
    await writeFile(`${base}.png`, Buffer.from(data, "base64"))
    await writeFile(`${base}.excalidraw`, scene)
    console.log(path.resolve(`${base}.png`))
  }
} finally {
  socket.close()
  const closed = new Promise((resolve) => chrome.once("exit", resolve))
  chrome.kill()
  await closed
  await rm(profile, { recursive: true, force: true, maxRetries: 5 })
}
