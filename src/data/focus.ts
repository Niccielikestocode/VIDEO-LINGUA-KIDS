import type { Scene } from "./lessons";
// Percent positions in the lesson illustration. One vocabulary cue per sentence.
type Cue = [string, string, number, number];
export const focusWords: Record<Scene, (Cue | null)[]> = {
  jungle: [
    null,
    ["tiger", "tigre", 21, 19],
    ["stripes", "rayas", 14, 57],
    ["ears", "orejas", 87, 25],
    ["bird", "pájaro", 65, 9],
    null,
  ],
  ocean: [
    null,
    ["turtle", "tortuga", 31, 20],
    ["fish", "peces", 81, 26],
    ["starfish", "estrella de mar", 60, 59],
    ["ocean floor", "fondo del océano", 77, 63],
    null,
  ],
  colors: [
    null,
    ["balloon", "globo", 70, 18],
    ["grass", "pasto", 53, 55],
    ["clouds", "nubes", 43, 31],
    ["rainbow", "arcoíris", 36, 16],
    null,
  ],
  food: [
    null,
    ["basket", "canasta", 28, 54],
    ["apples", "manzanas", 29, 20],
    ["bananas", "bananos", 55, 19],
    ["milk", "leche", 74, 25],
    null,
  ],
};
