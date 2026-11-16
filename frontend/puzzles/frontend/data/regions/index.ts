
import {
  regionName as region01Name,
  areaNames as region01Areas,
  levelNamesByAreaNumber as region01Levels,
} from "./region-01/areas"

import {
  regionName as region02Name,
  areaNames as region02Areas,
} from "./region-02/areas"

import {
  regionName as region03Name,
  areaNames as region03Areas,
} from "./region-03/areas"

import {
  regionName as region04Name,
  areaNames as region04Areas,
} from "./region-04/areas"

import {
  regionName as region05Name,
  areaNames as region05Areas,
} from "./region-05/areas"

import {
  regionName as region06Name,
  areaNames as region06Areas,
} from "./region-06/areas"

import {
  regionName as region07Name,
  areaNames as region07Areas,
} from "./region-07/areas"

import {
  regionName as region08Name,
  areaNames as region08Areas,
} from "./region-08/areas"

import {
  regionName as region09Name,
  areaNames as region09Areas,
} from "./region-09/areas"

import {
  regionName as region10Name,
  areaNames as region10Areas,
} from "./region-10/areas"

import {
  regionName as region11Name,
  areaNames as region11Areas,
} from "./region-11/areas"

import {
  regionName as region12Name,
  areaNames as region12Areas,
} from "./region-12/areas"

import {
  regionName as region13Name,
  areaNames as region13Areas,
} from "./region-13/areas"

import {
  regionName as region14Name,
  areaNames as region14Areas,
} from "./region-14/areas"

import {
  regionName as region15Name,
  areaNames as region15Areas,
} from "./region-15/areas"

import {
  regionName as region16Name,
  areaNames as region16Areas,
} from "./region-16/areas"

import {
  regionName as region17Name,
  areaNames as region17Areas,
} from "./region-17/areas"

import {
  regionName as region18Name,
  areaNames as region18Areas,
} from "./region-18/areas"

import {
  regionName as region19Name,
  areaNames as region19Areas,
} from "./region-19/areas"

import {
  regionName as region20Name,
  areaNames as region20Areas,
} from "./region-20/areas"

import {
  regionName as region21Name,
  areaNames as region21Areas,
} from "./region-21/areas"

import {
  regionName as region22Name,
  areaNames as region22Areas,
} from "./region-22/areas"

import {
  regionName as region23Name,
  areaNames as region23Areas,
} from "./region-23/areas"

import {
  regionName as region24Name,
  areaNames as region24Areas,
} from "./region-24/areas"

import {
  regionName as region25Name,
  areaNames as region25Areas,
} from "./region-25/areas"

export type PuzzleRegionDefinition = {
  name: string
  areas: string[]
  levelNamesByAreaNumber?: Record<number, string[]>
}

export const regionDefinitions: PuzzleRegionDefinition[] = [
  {
    name: region01Name,
    areas: region01Areas,
    levelNamesByAreaNumber: region01Levels,
  },
  { name: region02Name, areas: region02Areas },
  { name: region03Name, areas: region03Areas },
  { name: region04Name, areas: region04Areas },
  { name: region05Name, areas: region05Areas },
  { name: region06Name, areas: region06Areas },
  { name: region07Name, areas: region07Areas },
  { name: region08Name, areas: region08Areas },
  { name: region09Name, areas: region09Areas },
  { name: region10Name, areas: region10Areas },
  { name: region11Name, areas: region11Areas },
  { name: region12Name, areas: region12Areas },
  { name: region13Name, areas: region13Areas },
  { name: region14Name, areas: region14Areas },
  { name: region15Name, areas: region15Areas },
  { name: region16Name, areas: region16Areas },
  { name: region17Name, areas: region17Areas },
  { name: region18Name, areas: region18Areas },
  { name: region19Name, areas: region19Areas },
  { name: region20Name, areas: region20Areas },
  { name: region21Name, areas: region21Areas },
  { name: region22Name, areas: region22Areas },
  { name: region23Name, areas: region23Areas },
  { name: region24Name, areas: region24Areas },
  { name: region25Name, areas: region25Areas },
]
