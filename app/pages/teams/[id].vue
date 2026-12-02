<script setup lang="ts">
import type { Team } from '~/types/team'
import type { Element } from '~/types/character'
import { getElementColors, getElementIcons, getTeamBonus } from '~/constants/elements'
import { Star, MoveLeft, Check, Ban, Diamond } from '@lucide/vue'
import Rarity6 from '~/assets/images/rarity_bg/rarity_6.png'

const route = useRoute()
const supabase = useSupabaseClient()

const slug = decodeURIComponent(String(route.params.id)).toLowerCase()
let name: string

if (slug.match(/-/g)) {
  name = slug
} else {
  name = String(route.params.id).replace(/_/g, ' ')
}

const { data: team } = await useAsyncData(`team-${route.params.id}`, async () => {
  const { data, error } = await supabase
    .from('teams')
    .select('id, name, members:team_members(position, character:characters(*))')
    .ilike('name', name)
    .order('position', { referencedTable: 'team_members' })
    .maybeSingle()

  if (error) throw error
  return data as Team | null
})

if (!team.value) {
  throw createError({ statusCode: 404, statusMessage: 'Team not found', fatal: true })
}

useHead({ title: team.value.name })

const teamBonus = getTeamBonus(team.value)

const elementSlots: { element: Element; cx: number; cy: number }[] = [
  { element: 'Pyro', cx: 300, cy: 125 },
  { element: 'Anemo', cx: 440, cy: 195 },
  { element: 'Electro', cx: 470, cy: 350 },
  { element: 'Dendro', cx: 380, cy: 460 },
  { element: 'Cryo', cx: 220, cy: 460 },
  { element: 'Geo', cx: 130, cy: 350 },
  { element: 'Hydro', cx: 160, cy: 195 },
]

const teamElements = new Set(team.value.members.map(m => m.character.element))

const isMobile = ref(false)

onMounted(() => {
  const mq = window.matchMedia('(max-width: 768px)')
  isMobile.value = mq.matches
  const update = (e: MediaQueryListEvent) => (isMobile.value = e.matches)
  mq.addEventListener('change', update)
  onBeforeUnmount(() => mq.removeEventListener('change', update))
})
</script>

<template>
  <main v-if="team">
    <BContainer class="p-3 py-md-4">
      <NuxtLink
        to="/teams"
        class="nuxt-link btn btn-outline-secondary mb-4 d-flex align-items-center gap-1"
      >
        <MoveLeft />
        <span class="back-btn-text">Back to Teams</span>
      </NuxtLink>

      <div class="border-bottom mb-4 text-center">
        <h1>{{ team.name }}</h1>
      </div>

      <section class="mb-4 text-center" aria-labelledby="members-heading">
        <h2 id="members-heading">Members</h2>

        <BRow cols="2" cols-md="4" class="g-3">
          <BCol v-for="member in team.members" :key="member.character.id">
            <BCard no-body class="h-100">
              <div class="d-flex align-items-center justify-content-center gap-1 py-1">
                <span class="member-name">{{ member.character.name.toLowerCase() === 'traveler' ? `${member.character.element} Traveler` : member.character.name }}</span>
                <img
                  :src="getElementIcons(member.character.element as Element).img"
                  width="25"
                  height="25"
                />
              </div>

              <img
                :src="member.character.image"
                :alt="`${member.character.name.toLowerCase() === 'traveler' ? `${member.character.element} Traveler` : member.character.name} icon`"
                :style="{
                  aspectRatio: '8 / 9',
                  background: `${member.character.name !== 'Manekina' ? `linear-gradient(to bottom,
                    color-mix(in srgb, ${getElementColors(member.character.element as Element).color} 55%, #1c1c28),
                    color-mix(in srgb, ${getElementColors(member.character.element as Element).color} 25%, #1c1c28))` : `url(${Rarity6}) no-repeat center / cover`}`
                }"
                class="object-fit-cover"
              />

              <div class="d-flex flex-column align-items-center py-1">
                <span>Position: {{ member.position }}</span>
              </div>
            </BCard>
          </BCol>
        </BRow>
      </section>

      <section aria-labelledby="bonus-heading">
        <h2 id="bonus-heading" class="text-center">Team Bonus</h2>

        <BRow>
          <BCol cols="12" md="4" class="elements-circle">
            <div class="h-100">
              <svg class="rings"  viewBox="0 0 600 600" role="img" :aria-label="`Team elements: ${[...teamElements].join(', ')}`">
                <defs>
                  <!-- paints the icon's shape in one flat colour -->
                  <filter id="element-off">
                    <feFlood flood-color="#908878" />
                    <feComposite in2="SourceAlpha" operator="in" />
                  </filter>

                  <filter id="element-on" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#ffffff" flood-opacity="1" />
                  </filter>

                  <g id="element-arcs" stroke="rgba(142,137,125,0.3)" stroke-width="5" fill="none">
                    <path d="M245 155 A 5 1 30 1 1 295 180" />
                    <path d="M305 180 A 5 1 -30 1 1 355 155" />
                  </g>
                </defs>

                <!-- outer solid circles -->
                <circle
                  cx="300"
                  cy="300"
                  r="250"
                  fill="none"
                  stroke="rgba(142, 137, 125, 0.5)"
                  stroke-width="2"
                />
                <circle
                  cx="300"
                  cy="300"
                  r="245"
                  fill="none"
                  stroke="rgba(142, 137, 125, 0.5)"
                  stroke-width="2"
                />

                <!-- seperator lines between elements -->
                <!-- Dendro / Cryo -->
                <path
                  d="M300 535 L300 420"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Cryo / Geo -->
                <path
                  d="M120 450 L205 380"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Geo / Hydro -->
                <path
                  d="M70 260 L180 280"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Hydro / Pyro -->
                <path
                  d="M195 90 L240 185"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Pyro / Anemo -->
                <path
                  d="M405 90 L360 185"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Anemo / Electro -->
                <path
                  d="M530 260 L420 280"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />
                <!-- Electro / Dendro -->
                <path
                  d="M480 450 L395 380"
                  stroke="rgba(142,137,125,0.3)"
                  stroke-width="1"
                  fill="none"
                />

                <!-- circle between elements -->
                <circle cx="300" cy="300" r="180" fill="none" stroke="rgba(142,137,125,1)" stroke-width="8" />
                <!-- lower thin circle between elements -->
                <circle cx="300" cy="300" r="155" fill="none" stroke="rgba(142,137,125,0.3)" stroke-width="1" />

                <!-- inner circles -->
                <!-- inner solid circle -->
                <circle
                  cx="300"
                  cy="300"
                  r="205"
                  fill="none"
                  stroke="rgba(142, 137, 125, 0.3)"
                  stroke-width="2"
                />
                <!-- inner dashed circle -->
                <circle
                  cx="300"
                  cy="300"
                  r="200"
                  fill="none"
                  stroke="rgba(142, 137, 125, 0.5)"
                  stroke-width="2"
                  stroke-dasharray="2 3"
                />

                <!-- ring around element -->
                <defs>
                  <path id="pyro-ring" d="M -50 0 A 50 50 0 1 1 50 0" />
                </defs>
                <defs>
                  <path id="anemo-ring" d="M -30 -41 A 50 50 0 1 1 30 41" />
                </defs>
                <defs>
                  <path id="electro-ring" d="M -17 48 A 45 45 0 1 0 13 -49" />
                </defs>
                <defs>
                  <path id="dendro-ring" d="M -46 20 A 50 50 0 1 0 40 -30" />
                </defs>
                <defs>
                  <path id="cryo-ring" d="M 46 20 A 50 50 0 1 1 -40 -30" />
                </defs>
                <defs>
                  <path id="geo-ring" d="M 16 48 A 50 50 0 1 1 -13 -49" />
                </defs>
                <defs>
                  <path id="hydro-ring" d="M -30 41 A 50 50 0 1 1 30 -41" />
                </defs>

                <g fill="none" stroke="rgba(142,137,125,1)" stroke-width="4">
                  <use href="#pyro-ring" transform="translate(300 125)" />
                  <use href="#anemo-ring" transform="translate(440 195)" />
                  <use href="#electro-ring" transform="translate(470 350)" />
                  <use href="#dendro-ring" transform="translate(380 460)" />
                  <use href="#cryo-ring" transform="translate(220 460)" />
                  <use href="#geo-ring" transform="translate(130 350)" />
                  <use href="#hydro-ring" transform="translate(160 195)" />
                </g>
                
                <g v-for="slot in elementSlots" :key="slot.element">
                  <circle :cx="slot.cx" :cy="slot.cy" r="45" fill="none" stroke="#171923" stroke-width="7" />
                  <circle :id="`${slot.element.toLowerCase()}-bg-filler`" :cx="slot.cx" :cy="slot.cy" r="40" fill="#171923" />
                  <circle
                    :id="`${slot.element.toLowerCase()}-icon`"
                    :cx="slot.cx"
                    :cy="slot.cy"
                    r="40"
                    :fill="teamElements.has(slot.element) ? getElementColors(slot.element).bg2 : '#495368'"
                    :stroke="teamElements.has(slot.element) ? getElementColors(slot.element).color : '#908878'"
                    stroke-width="4"
                    :style="teamElements.has(slot.element)
                      ? { filter: `drop-shadow(0 0 8px ${getElementColors(slot.element).color})` }
                      : undefined"
                  />
                  <image
                    :href="getElementIcons(slot.element).icon"
                    :x="slot.cx - 32.5"
                    :y="slot.cy - 32.5"
                    width="65"
                    height="65"
                    :filter="teamElements.has(slot.element) ? undefined : 'url(#element-off)'"
                  />
                </g>

                <use
                  v-for="slot in elementSlots"
                  :key="`arcs-${slot.element}`"
                  href="#element-arcs"
                  :transform="`rotate(${Math.atan2(slot.cx - 300, 300 - slot.cy) * 180 / Math.PI} 300 300)`"
                />
              </svg>
            </div>
          </BCol>
          <BCol cols="12" md="8" class="team-bonus-table">
            <div class="d-flex flex-column ms-md-5">
              <div v-for="bonus in teamBonus">
                <div :class="`d-flex justify-content-between fs-5 py-1 px-3 rounded-1 bg-dark-subtle${bonus.active ? '' : ' opacity-25'}`">
                  <div v-if="bonus.element !== null" class="d-flex align-items-center column-gap-1">
                    <span
                      class="d-inline-flex border border-2 rounded-circle"
                      :style="{
                        background: teamElements.has(bonus.element) ? getElementColors(bonus.element as Element).bg2 : '#495368',
                        borderColor: `${teamElements.has(bonus.element) ? getElementColors(bonus.element as Element).color : '#908878'} !important`,
                      }"
                    >
                      <img
                        :src="getElementIcons(bonus.element as Element).icon"
                        alt=""
                        width="21"
                        height="21"
                        :style="{ filter: teamElements.has(bonus.element) ? undefined : 'url(#element-off)' }"
                      />
                    </span>
                    <span
                      class="d-inline-flex border border-2 rounded-circle"
                      :style="{
                        background: teamElements.has(bonus.element) ? getElementColors(bonus.element as Element).bg2 : '#495368',
                        borderColor: `${teamElements.has(bonus.element) ? getElementColors(bonus.element as Element).color : '#908878'} !important`,
                      }"
                    >
                      <img
                        :src="getElementIcons(bonus.element as Element).icon"
                        alt=""
                        width="21"
                        height="21"
                        :style="{ filter: teamElements.has(bonus.element) ? undefined : 'url(#element-off)' }"
                      />
                    </span>
                  </div>
                  <span v-else :class="`text-primary`">Any 4 Unique Elements</span>

                  <span v-if="bonus.active" class="bonus-status">Activated <Check class="text-success" :size="isMobile ? 25 : 30" /></span>
                  <span v-else><Ban class="mirror text-secondary" /></span>
                </div>

                <div class="p-3">
                  <h5 :class="`fs-6 ${bonus.active ? 'text-primary' : 'text-secondary opacity-50'}`"><Diamond class="" :fill="bonus.active ? '#d3bc8e' : 'transparent'" :size="10" /> {{ bonus.name }}</h5>

                  <p :class="`small ${bonus.active ? '' : 'text-secondary opacity-50'}`">{{ bonus.description }}</p>
                </div>
              </div>
            </div>
          </BCol>
        </BRow>
      </section>
    </BContainer>
  </main>
</template>