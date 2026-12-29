import type { StaticImageData } from 'next/image'
import learningImage from '@/public/images/case-migration.webp'
import priceImage from '@/public/images/case-identity.webp'
import surveyImage from '@/public/images/case-automation.webp'
import statusImage from '@/public/images/case-status.webp'

const REPO = 'https://github.com/iiinvo/iiinvo.github.io'
const caseStudyUrl = (slug: string) => `${REPO}/blob/main/projects/${slug}.md`

export const profile = {
  name: 'Mark Vincent Dinson',
  initials: 'MVD',
  role: 'Software Developer and AI Specialist',
  email: 'mvddinson04@gmail.com',
  location: 'Tanza, Cavite, Philippines',
  resume: '/Mark-Vincent-Dinson-Resume.pdf',
  github: 'https://github.com/iiinvo',
  sampleCode: `${REPO}/tree/main/examples/csv-loader`,
}

/** Ids name the 3D models in system-scene.tsx. */
export type SkillId = 'compute' | 'edge' | 'identity' | 'observe' | 'automate' | 'data'

export interface Skill {
  id: SkillId
  title: string
  items: string[]
}

/** In order around the 3D ring, so stepping through them turns the model one way. */
export const skills: Skill[] = [
  {
    id: 'compute',
    title: 'Languages',
    items: ['PHP 8', 'Python 3.12', 'SQL and PL/SQL', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    id: 'edge',
    title: 'Web',
    items: ['Server-rendered PHP', 'JSON APIs', 'Role-based access', 'Approval workflows'],
  },
  {
    id: 'identity',
    title: 'Integration',
    items: ['LDAP and Active Directory', 'SFTP', 'HTTP sources', 'Apache', 'Git'],
  },
  {
    id: 'observe',
    title: 'Documents',
    items: ['Word and Excel generation', 'Server-side charts', 'OCR import'],
  },
  {
    id: 'automate',
    title: 'Data',
    items: [
      'ETL design',
      'CSV and Excel parsing',
      'Validation',
      'Scheduled loads',
      'Failure prediction',
    ],
  },
  {
    id: 'data',
    title: 'Databases',
    items: ['Oracle', 'PostgreSQL', 'MySQL', 'SQLite'],
  },
]

export interface Project {
  title: string
  role: string
  stack: string[]
  image: StaticImageData
  imageAlt: string
  steps: string[]
  problem: string
  standout: string
  url: string
  linkLabel: string
}

export const projects: Project[] = [
  {
    title: 'Survey and Insight Tracking System',
    role: 'Built end to end',
    stack: ['PHP 8', 'Oracle', 'LDAP'],
    image: surveyImage,
    imageAlt: 'Model of cream cards moving along blue tracks into three sorted stacks.',
    steps: [
      'Creator builds a survey',
      'System issues a 6-character code',
      'Respondent answers, no account needed',
      'Assigned signers approve, if required',
      'Live charts, Word and Excel export',
    ],
    problem:
      'Surveys ran in whatever tool was at hand. Results came back as spreadsheets, and analysis meant counting rows.',
    standout:
      'Word and Excel files are written and read without any external library. Questions can be imported from a document, or from a picture through OCR. It also runs barcode check-in kiosks and customer-satisfaction scorecards.',
    url: caseStudyUrl('survey-system'),
    linkLabel: 'Read the survey system case study',
  },
  {
    title: 'Learning Management System',
    role: 'Main developer on a team project',
    stack: ['PHP 8.2', 'Oracle', 'JavaScript', 'Self-hosted LLM'],
    image: learningImage,
    imageAlt: 'Model of a blue track carrying an orange ball from start to finish.',
    steps: [
      'Instructor builds or imports a course',
      'Manager assigns it',
      'Employee follows a 30/60/90-day plan',
      'Quiz is graded',
      'Certificate and report',
    ],
    problem:
      'Training material and completion records lived in files. New hires had no single place to learn, and managers could not assign or track training.',
    standout:
      "Every request passes one front controller, and the application refuses to start if a route has no access level. PowerPoint and SCORM packages convert in a background worker. AI features run on the company's own server, so employee data stays inside the network.",
    url: caseStudyUrl('lms'),
    linkLabel: 'Read the LMS case study',
  },
  {
    title: 'Site Status Console',
    role: 'Main developer on a team project',
    stack: ['PHP', 'Oracle'],
    image: statusImage,
    imageAlt: 'Model of a signal mast with blue, cream and orange rings around it.',
    steps: [
      'Employee submits a report',
      'Manager sets severity and approves',
      'Owner posts updates',
      'Report is transferred if needed',
      'Resolved, with full history',
    ],
    problem:
      'Site issues moved between people by email. Nobody could say who was holding a report or whether it had been approved.',
    standout:
      'Each person sees a queue of what is waiting for them. The dashboard ranks open issues by severity and flags overdue updates. Department summaries go out by email on a schedule, with a lock that prevents duplicate sends.',
    url: caseStudyUrl('ssc'),
    linkLabel: 'Read the status console case study',
  },
  {
    title: 'Service Price List',
    role: 'Built end to end',
    stack: ['PHP', 'Oracle', 'LDAP'],
    image: priceImage,
    imageAlt: 'Model of a cream card passing through a dark arch inside an orange ring.',
    steps: [
      'Admin edits a price',
      'Change waits as pending',
      'Super admin reviews',
      'Approved change is applied',
      'Old and new values are logged',
    ],
    problem:
      'Anyone with access could edit prices directly. There was no record of changes, and no step between a typo and a quoted price.',
    standout:
      'Editable lists and columns are fixed in code, so a request can never name its own table. Changes run in transactions with row locks, and a record with a pending change cannot be edited twice.',
    url: caseStudyUrl('service-price-list'),
    linkLabel: 'Read the price list case study',
  },
]

export const otherSystems = [
  {
    id: 'dataprocess',
    title: 'DataProcess',
    role: 'Built end to end',
    stack: ['Python', 'Oracle'],
    description:
      'Scheduled pipelines that load SAP and factory reports into Oracle. A new feed is a configuration entry, not new code.',
    url: caseStudyUrl('dataprocess'),
  },
  {
    id: 'ems',
    title: 'Equipment Management System',
    role: 'Data engineering and modelling',
    stack: ['Python', 'SQL'],
    description: 'Predicts machine failure and maintenance needs from cleaned equipment logs.',
    url: caseStudyUrl('ems'),
  },
  {
    id: 'ifps',
    title: 'Factory Planning and Profitability',
    role: 'Module work and data engineering',
    stack: ['PHP 8', 'PL/SQL'],
    description:
      'Forecast, capacity, headcount, materials and revenue planning across two manufacturing sites.',
    url: caseStudyUrl('ifps'),
  },
  {
    id: 'apms',
    title: 'Performance Management System',
    role: 'Data collection and engineering',
    stack: ['PHP', 'Oracle'],
    description:
      'KPI frameworks, approval windows and job requirements used to evaluate employees for a position.',
    url: caseStudyUrl('apms'),
  },
  {
    id: 'site-builder',
    title: 'Site Builder',
    role: 'Feature work',
    stack: ['PHP 8.2', 'Oracle'],
    description:
      'Lets departments publish intranet sites without code, while IT keeps control of permissions.',
    url: caseStudyUrl('site-builder'),
  },
] as const

export const experience = [
  {
    period: 'Jan 2026 to Jan 2027',
    role: 'AI Specialist',
    place: 'Semiconductor manufacturing',
    note: 'Built and maintained internal web systems, and owned the data engineering that feeds them.',
  },
  {
    period: '2021 to 2022',
    role: 'Encoder',
    place: 'Burlington Industries Inc.',
    note: 'Entered product data into the company database for a sock manufacturer.',
  },
  {
    period: '2018 to present',
    role: 'Cavite State University',
    place: 'Indang, Cavite',
    note: '',
  },
]
