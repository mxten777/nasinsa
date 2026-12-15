import { OFFICIAL_MEMBERS } from './officialContent'

const [representative, ...staff] = OFFICIAL_MEMBERS

export const TEAM_REP = {
  name: representative.name,
  title: representative.title,
  badge: representative.title,
  initial: representative.name[0],
  career: representative.careers,
  specialties: representative.areas,
  desc: representative.summary,
}

export const TEAM_STAFF = staff.map((member) => ({
  name: member.name,
  title: member.title,
  specialties: member.areas,
  desc: member.summary,
}))
