const plants = {
  DAFFODIL: 'daffodil',
  CARROT: 'carrot',
  TOMATO: 'tomato',
  IRIS: 'iris',
  ROSE: 'rose',
} as const;
export type PlantType = (typeof plants)[keyof typeof plants];

export default plants;
