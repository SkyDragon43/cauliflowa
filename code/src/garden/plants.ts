
const plants = {
    DAFFODIL: 'daffodil'
} as const
export type PlantType = typeof plants[keyof typeof plants];

export default plants