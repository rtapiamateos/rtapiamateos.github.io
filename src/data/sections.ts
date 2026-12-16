import type { L } from '../i18n/LanguageContext'

export type SectionId = 'about' | 'projects' | 'experience' | 'skills' | 'certifications' | 'contact'

export type SectionMeta = {
  id: SectionId
  exe: string
  label: L
  /** Color del visor LED del casco 3D y acentos de la sección */
  color: string
  short: string
}

export const sections: SectionMeta[] = [
  { id: 'about', exe: 'ABOUT_ME.EXE', short: 'ABOUT', label: { es: 'Sobre mí', en: 'About me' }, color: '#F5C542' },
  { id: 'projects', exe: 'PROJECTS_97', short: 'PRJ', label: { es: 'Proyectos', en: 'Projects' }, color: '#FF2A2A' },
  { id: 'experience', exe: 'EXPERIENCE_LOG', short: 'EXP', label: { es: 'Experiencia', en: 'Experience' }, color: '#00D2FF' },
  { id: 'skills', exe: 'SKILLS_RACK', short: 'SKL', label: { es: 'Habilidades', en: 'Skills' }, color: '#00FF66' },
  { id: 'certifications', exe: 'CERTIFICATIONS_CD', short: 'CERT', label: { es: 'Formación', en: 'Education' }, color: '#E2E8F0' },
  { id: 'contact', exe: 'CONTACT.DAT', short: 'MAIL', label: { es: 'Contacto', en: 'Contact' }, color: '#F5C542' },
]

export const sectionById = (id: SectionId) => sections.find((s) => s.id === id)!
