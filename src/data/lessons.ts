export type Scene = "jungle" | "colors" | "ocean" | "food";
export type Line = [string, string];
export type Question = { q: string; es: string; options: string[]; answer: number };
export interface Lesson {
  id: string;
  label: string;
  scene?: Scene;
  videoId?: string;
  prompt: string;
  subs: Line[];
  questions: Question[];
  phrases: string[];
}

function story(
  id: Scene,
  label: string,
  prompt: string,
  subs: Line[],
  questions: Question[],
): Lesson {
  return {
    id,
    scene: id,
    label,
    prompt,
    subs,
    questions,
    phrases: subs.slice(1, 5).map(([en]) => en),
  };
}
function ask(q: string, es: string, options: string[], answer: number): Question {
  return { q, es, options, answer };
}
export const stories = [
  story(
    "jungle",
    "Animales de la selva",
    "Describe en inglés uno de los animales de la selva.",
    [
      ["Welcome to the jungle!", "¡Bienvenido a la selva!"],
      ["Look at the little tiger.", "Mira al pequeño tigre."],
      ["He has black stripes.", "Tiene rayas negras."],
      ["The elephant has big ears.", "El elefante tiene orejas grandes."],
      ["A bird flies over the river.", "Un pájaro vuela sobre el río."],
      ["Can you spot all three animals?", "¿Puedes encontrar a los tres animales?"],
    ],
    [
      ask(
        "Who has black stripes?",
        "¿Quién tiene rayas negras?",
        ["The bird", "The tiger", "The elephant"],
        1,
      ),
      ask(
        "What does the elephant have?",
        "¿Qué tiene el elefante?",
        ["Big ears", "Wings", "Black stripes"],
        0,
      ),
      ask(
        "Where does the bird fly?",
        "¿Por dónde vuela el pájaro?",
        ["Under a tree", "Inside a cave", "Over the river"],
        2,
      ),
    ],
  ),
  story(
    "ocean",
    "Bajo el mar",
    "Describe en inglés lo que ves bajo el agua.",
    [
      ["Let's dive into the ocean!", "¡Vamos a explorar el océano!"],
      ["A green turtle swims by.", "Una tortuga verde pasa nadando."],
      ["Little fish swim together.", "Los pececitos nadan juntos."],
      ["Look for a starfish.", "Busca una estrella de mar."],
      ["It lives on the ocean floor.", "Vive en el fondo del océano."],
      ["Can you swim like a turtle?", "¿Puedes nadar como una tortuga?"],
    ],
    [
      ask(
        "What color is the turtle?",
        "¿De qué color es la tortuga?",
        ["Blue", "Purple", "Green"],
        2,
      ),
      ask(
        "Who swims together?",
        "¿Quiénes nadan juntos?",
        ["Little fish", "Birds", "Elephants"],
        0,
      ),
      ask(
        "Where does the starfish live?",
        "¿Dónde vive la estrella de mar?",
        ["In a tree", "On the ocean floor", "In a river"],
        1,
      ),
    ],
  ),
  story(
    "colors",
    "Un mundo de colores",
    "Escribe en inglés cuál es tu color favorito y dónde lo ves.",
    [
      ["Look up at the sky!", "¡Mira hacia el cielo!"],
      ["I see a red balloon.", "Veo un globo rojo."],
      ["The grass is green.", "El pasto es verde."],
      ["The clouds are white.", "Las nubes son blancas."],
      ["A rainbow has seven colors.", "Un arcoíris tiene siete colores."],
      ["What is your favorite color?", "¿Cuál es tu color favorito?"],
    ],
    [
      ask(
        "What color is the balloon I see?",
        "¿De qué color es el globo que veo?",
        ["Red", "Black", "Pink"],
        0,
      ),
      ask("What is green?", "¿Qué es verde?", ["The sky", "The grass", "The clouds"], 1),
      ask(
        "How many colors are in a rainbow?",
        "¿Cuántos colores tiene el arcoíris?",
        ["Six", "Three", "Seven"],
        2,
      ),
    ],
  ),
  story(
    "food",
    "Día de picnic",
    "Escribe en inglés qué llevarías a un picnic.",
    [
      ["Let's go on a picnic!", "¡Vamos de picnic!"],
      ["I packed a basket of fruit.", "Preparé una canasta de fruta."],
      ["The apples are red.", "Las manzanas son rojas."],
      ["The bananas are yellow.", "Los bananos son amarillos."],
      ["I like to drink milk.", "Me gusta tomar leche."],
      ["What would you like to eat?", "¿Qué te gustaría comer?"],
    ],
    [
      ask("What is in the basket?", "¿Qué hay en la canasta?", ["Books", "Fruit", "Flowers"], 1),
      ask(
        "Which fruit is yellow?",
        "¿Qué fruta es amarilla?",
        ["The apples", "The pears", "The bananas"],
        2,
      ),
      ask("What do I like to drink?", "¿Qué me gusta tomar?", ["Milk", "Tea", "Juice"], 0),
    ],
  ),
];
