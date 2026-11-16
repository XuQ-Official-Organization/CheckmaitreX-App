
export type PuzzleArea = {
  id: string
  number: number
  name: string
  regionId: string
  regionName: string
  theme: string
  icon: string
  levels: string[]
}

export type PuzzleRegion = {
  id: string
  name: string
  areas: string[]
}

export type PuzzleRegionDefinition = {
  name: string
  areas: string[]
  levelNamesByAreaNumber?: Record<number, string[]>
}
