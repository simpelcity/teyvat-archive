export type Element =
  | 'Pyro'
  | 'Hydro'
  | 'Anemo'
  | 'Electro'
  | 'Dendro'
  | 'Cryo'
  | 'Geo'

export type Elements = {
  name: Element | string
  amount: number
}[]

export interface Weapon {
  affix_level: number
  icon: string
  id: number
  level: number
  name: string
  rarity: number
  type: number
}

export interface BaseCharacter {
  id: number
  icon: string
  name: string
  element: Element
  fetter: number
  level: number
  rarity: 4 | 5
  actived_constellation_num: number
  image: string
  is_chosen: boolean
  side_icon: string
  weapon_type: number
  weapon: Weapon
}

export interface Constellations {
  id: number
  name: string
  icon: string
  effect: string
  is_actived: boolean
  pos: number
  is_enhanced: boolean
  enhanced_effect: string
  can_enhanced: boolean
}

export interface Relics {
  build_id: number
  id: number
  level: number
  main_property_type_id: number
  main_times: number | null
  main_value: string
  position: number
  rarity: number
  relic_id: number
  set_id: number
  main_property: {
    filter_name: string
    icon: string | null
    id: number
    name: string
  }
  relic: {
    icon: string
    id: number
    name: string
    pos_name: string
  }
  relic_set: {
    id: number
    name: string
    affixes: {
      activation_number: number
      effect: string
      id: number
      set_id: number
    }[]
  }
  substats: {
    build_relic_id: number
    id: number
    property_type_id: number
    times: number
    value: string
    property: {
      filter_name: string
      icon: string | null
      id: number
      name: string
    }
  }[]
}

export interface BuildSkills {
  build_id: number
  can_enhanced: boolean | null
  enhanced_desc: string | null
  id: number
  is_enhanced: boolean | null
  is_unlock: boolean | null
  level: number
  skill_id: number
  skill: Skills
}

export interface Skills {
  character_id: number
  description: string
  icon: string
  id: number
  name: string
  skill_type_id: number
  skill_type: {
    id: number
    name: string
  }
  affixes: {
    id: number
    name: string
    position: number
    skill_id: number
    value: string
  }[]
}

export interface Character {
  actived_constellation_num: number
  element: Element
  fetter: number
  icon: string
  id: number
  image: string
  is_chosen: boolean
  level: number
  name: string
  rarity: 4 | 5
  side_icon: string
  weapon: Weapon | null
  weapon_type: number
}
