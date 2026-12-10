// Bundled voice library: audio/<id>.mp3 for words and audio/<id>-ex.mp3 for example sentences.
// audio/manifest.json lists which files exist, so missing files never cause failed requests.
let available = { words: new Set(), examples: new Set() };
let player = null;

export function parseManifest(data) {
  const list = (value) => new Set(Array.isArray(value) ? value.filter((id) => typeof id === "string") : []);
  return { words: list(data?.words), examples: list(data?.examples) };
}

export async function loadManifest(url = "./audio/manifest.json") {
  try {
    const response = await fetch(url, { cache: "no-cache" });
    if (response.ok) available = parseManifest(await response.json());
  } catch { /* no library installed: the browser voice is used instead */ }
  return available;
}

export const audioUrl = (id, kind = "word") => `./audio/${id}${kind === "example" ? "-ex" : ""}.mp3`;
export const hasWordAudio = (id) => available.words.has(id);
export const hasExampleAudio = (id) => available.examples.has(id);

export function stopAudio() {
  if (player) { player.pause(); player = null; }
}

export async function playAudio(url) {
  stopAudio();
  try {
    player = new Audio(url);
    await player.play();
    return true;
  } catch {
    player = null;
    return false;
  }
}
