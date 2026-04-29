
const plants = {
    DAFFODIL: 'daffodil',
    CARROT: 'carrot',
    TOMATO: 'tomato'
} as const
export type PlantType = typeof plants[keyof typeof plants];

export default plants