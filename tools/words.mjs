// Prints the words and example sentences as JSON, for the audio generator.
import { curriculum } from "../curriculum.js";

const items = curriculum.map((word) => ({ id: word.id, hangul: word.hangul, example: word.example?.ko ?? null }));
console.log(JSON.stringify(items));
