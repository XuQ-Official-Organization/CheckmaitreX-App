
import {
  regionDefinitions,
  type PuzzleRegionDefinition,
} from "./regions"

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

type PuzzleRegionWithLevels = PuzzleRegion & {
  levelNamesByAreaNumber?: Record<number, string[]>
}

export type { PuzzleRegionDefinition }

export { regionDefinitions }

export const puzzleRegions: PuzzleRegionWithLevels[] =
  regionDefinitions.map((region, index) => ({
    ...region,
    id: `region-${String(index + 1).padStart(2, "0")}`,
  }))

const originalAreaIds = [
  "opening",
  "tactics",
  "middlegame",
  "endgame",
]

const originalAreaThemes = [
  "opening",
  "tactics",
  "middlegame",
  "endgame",
]

export const puzzleAreas: PuzzleArea[] = puzzleRegions.flatMap(
  (region, regionIndex) =>
    region.areas.map((name, areaIndex) => {
      const number = regionIndex * 20 + areaIndex + 1

      return {
        id:
          originalAreaIds[number - 1] ??
          `area-${String(number).padStart(3, "0")}`,
        number,
        name,
        regionId: region.id,
        regionName: region.name,
        theme: originalAreaThemes[number - 1] ?? "world",
        icon: "♟",
        levels:
          region.levelNamesByAreaNumber?.[number] ??
          Array.from(
            { length: 10 },
            (_, index) => `Level ${index + 1}`
          ),
      }
    })
)

export const getPuzzleAreaById = (
  areaId: string | undefined
) => puzzleAreas.find((area) => area.id === areaId)
