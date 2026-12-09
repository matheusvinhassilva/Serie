// Fotos dos exercícios: início e fim do movimento, em public/exercicios/<id>-0.jpg e <id>-1.jpg (400 px, JPEG).
// Vêm do Free Exercise DB (github.com/yuhonas/free-exercise-db), em domínio público (Unlicense).
// O valor é o exercício de lá usado em cada um daqui. A foto mostra o movimento; o aparelho pode ser de outra marca.

export const FOTOS: Record<string, string> = {
  esteira: "Walking_Treadmill",
  "bike-vertical": "Bicycling_Stationary",
  "bike-spinning": "Bicycling_Stationary",
  "bike-horizontal": "Recumbent_Bike",
  "supino-reto": "Barbell_Bench_Press_-_Medium_Grip",
  "supino-inclinado": "Barbell_Incline_Bench_Press_-_Medium_Grip",
  "supino-halteres": "Dumbbell_Bench_Press",
  "supino-inclinado-halteres": "Incline_Dumbbell_Press",
  voador: "Butterfly",
  "crucifixo-cross": "Cable_Crossover",
  "puxada-frente": "Wide-Grip_Lat_Pulldown",
  "remada-baixa": "Seated_Cable_Rows",
  "remada-unilateral": "One-Arm_Dumbbell_Row",
  "remada-curvada": "Bent_Over_Barbell_Row",
  "pulldown-cross": "Straight-Arm_Pulldown",
  terra: "Barbell_Deadlift",
  "desenvolvimento-maquina": "Machine_Shoulder_Military_Press",
  "desenvolvimento-halteres": "Dumbbell_Shoulder_Press",
  "elevacao-lateral": "Side_Lateral_Raise",
  "elevacao-lateral-cross": "Cable_Seated_Lateral_Raise",
  "crucifixo-inverso": "Reverse_Machine_Flyes",
  "face-pull": "Face_Pull",
  "rosca-scott": "Machine_Bicep_Curl",
  "rosca-alternada": "Dumbbell_Alternate_Bicep_Curl",
  "rosca-martelo": "Hammer_Curls",
  "rosca-cross": "Standing_Biceps_Cable_Curl",
  "rosca-barra": "Barbell_Curl",
  "triceps-pulley": "Triceps_Pushdown",
  "triceps-frances": "Dumbbell_One-Arm_Triceps_Extension",
  "triceps-testa": "Lying_Dumbbell_Tricep_Extension",
  "supino-fechado": "Close-Grip_Barbell_Bench_Press",
  "agachamento-livre": "Barbell_Squat",
  "agachamento-maquina": "Hack_Squat",
  "leg-press": "Leg_Press",
  extensora: "Leg_Extensions",
  bulgaro: "Split_Squat_with_Dumbbells",
  afundo: "Dumbbell_Lunges",
  "mesa-flexora": "Lying_Leg_Curls",
  "cadeira-flexora": "Seated_Leg_Curl",
  stiff: "Stiff-Legged_Dumbbell_Deadlift",
  "elevacao-pelvica": "Barbell_Hip_Thrust",
  abdutora: "Thigh_Abductor",
  adutora: "Thigh_Adductor",
  "panturrilha-leg": "Calf_Press_On_The_Leg_Press_Machine",
  "panturrilha-halter": "Standing_Dumbbell_Calf_Raise",
  "abdominal-maquina": "Ab_Crunch_Machine",
  "abdominal-cross": "Cable_Crunch",
};

/** As duas fotos (início e fim) do exercício, ou null se ele não tem foto. */
export function fotosDoExercicio(id: string): [string, string] | null {
  if (!FOTOS[id]) return null;
  return [`./exercicios/${id}-0.jpg`, `./exercicios/${id}-1.jpg`];
}
