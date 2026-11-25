/* eslint-disable no-console */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const categories = [
  { name: 'Books', slug: 'books', type: 'BOOK', icon: 'BookOpen', sortOrder: 1 },
  { name: 'Notes', slug: 'notes', type: 'NOTE', icon: 'NotebookPen', sortOrder: 2 },
  { name: 'Past Papers', slug: 'past-papers', type: 'PAST_PAPER', icon: 'FileStack', sortOrder: 3 },
  { name: 'Assessments', slug: 'assessments', type: 'ASSESSMENT', icon: 'ClipboardCheck', sortOrder: 4 },
  { name: 'Teaching Resources', slug: 'teaching-resources', type: 'TEACHING_RESOURCE', icon: 'Presentation', sortOrder: 5 },
  { name: 'Announcements', slug: 'announcements', type: 'ANNOUNCEMENT', icon: 'Megaphone', sortOrder: 6 },
  { name: 'TVET', slug: 'tvet', type: 'SECTION', icon: 'Wrench', sortOrder: 7 },
  { name: 'Science', slug: 'science', type: 'SECTION', icon: 'FlaskConical', sortOrder: 8 },
  { name: 'Primary', slug: 'primary', type: 'SECTION', icon: 'Pencil', sortOrder: 9 },
  { name: 'Secondary', slug: 'secondary', type: 'SECTION', icon: 'GraduationCap', sortOrder: 10 },
  { name: 'TTC', slug: 'ttc', type: 'SECTION', icon: 'School', sortOrder: 11 }
];

const levels = [
  { name: 'Primary', slug: 'primary', code: 'PRIMARY', description: 'Primary education resources from P1 to P6.', sortOrder: 1 },
  { name: 'Secondary', slug: 'secondary', code: 'SECONDARY', description: 'Secondary education resources from S1 to S6.', sortOrder: 2 },
  { name: 'TVET', slug: 'tvet', code: 'TVET', description: 'Technical and vocational education and training.', sortOrder: 3 },
  { name: 'TTC', slug: 'ttc', code: 'TTC', description: 'Teacher Training College resources and programmes.', sortOrder: 4 }
];

const classes = [
  ...['P1', 'P2', 'P3', 'P4', 'P5', 'P6'].map((name, index) => ({
    name, slug: name.toLowerCase(), educationLevelSlug: 'primary', sortOrder: index + 1
  })),
  ...['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map((name, index) => ({
    name, slug: name.toLowerCase(), educationLevelSlug: 'secondary', sortOrder: index + 1
  })),
  ...['TVET Level 3', 'TVET Level 4', 'TVET Level 5'].map((name, index) => ({
    name, slug: `tvet-level-${index + 3}`, educationLevelSlug: 'tvet', sortOrder: index + 1
  })),
  ...['TTC Year 1', 'TTC Year 2', 'TTC Year 3'].map((name, index) => ({
    name, slug: `ttc-year-${index + 1}`, educationLevelSlug: 'ttc', sortOrder: index + 1
  }))
];

const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
  'English', 'Kinyarwanda', 'French', 'Geography', 'History',
  'Entrepreneurship', 'ICT', 'Literature', 'Religious Education',
  'Physical Education', 'Technical Drawing', 'Accounting'
].map((name, index) => ({
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  sortOrder: index + 1
}));

const trades = [
  'Software Development', 'Networking', 'Electrical Technology', 'Construction',
  'Automotive Technology', 'Hospitality', 'Agriculture', 'Welding', 'Plumbing',
  'Masonry', 'Tailoring', 'Culinary Arts'
].map((name, index) => ({
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  description: `${name} learning resources, modules, practical guides and assessments.`,
  sortOrder: index + 1
}));

const ttcPrograms = [
  'Teacher Training Programs', 'Professional Studies', 'Educational Psychology',
  'Curriculum Studies', 'Teaching Methods', 'Subject Specializations',
  'Lesson Planning', 'Teaching Practice', 'Assessment and Evaluation'
].map((name, index) => ({
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  description: `${name} resources for teacher trainees and tutors.`,
  sortOrder: index + 1
}));

const defaultSettings = {
  siteName: 'SAMUEL EDUCATION HUB',
  tagline: 'Your Knowledge, Your Future, Your Success.',
  founder: 'Nayishimante Samuel',
  phone: '0781092387',
  location: 'Kigali, Rwanda',
  contactEmail: 'nayishimantesodique@gmail.com',
  about: 'SAMUEL EDUCATION HUB is a Rwanda-focused digital educational library created to give every student, teacher and institution free access to trustworthy learning materials. From primary lessons to TVET practical guides and teacher training resources, the library brings knowledge into one clean, easy-to-use space.',
  mission: 'To make quality educational resources freely accessible to every learner and teacher in Rwanda.',
  vision: 'A Rwanda where every learner can discover the right knowledge, build skills and create a successful future.',
  facebook: '',
  twitter: '',
  instagram: '',
  youtube: '',
  linkedin: '',
  seoTitle: 'NesaHub | SAMUEL EDUCATION HUB',
  seoDescription: 'Free educational books, notes, TVET and TTC resources, past papers, assessments and teaching materials for students and teachers in Rwanda.',
  projectName: 'NesaHub',
  portfolioUrl: 'https://nayishimantesamuel.vercel.app',
  adRpm: '0',
  adsenseClient: '',
  adsenseSlot: '',
  monetizationNote: 'Revenue figures are estimates based on page views. Actual payments require an approved advertising or monetization account.',
  relatedContent: JSON.stringify([
    'Featured Books',
    'Latest Notes',
    'TVET Notes',
    'Science Notes',
    'Primary Notes',
    'Secondary Notes',
    'TTC Resources',
    'Past Papers',
    'Assessments',
    'Teaching Resources'
  ])
};

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || '';
  const adminName = process.env.ADMIN_NAME || 'Nayishimante Samuel';

  if (!adminEmail || !initialPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD must be set before seeding.');
  }
  if (initialPassword.length < 10) {
    throw new Error('ADMIN_INITIAL_PASSWORD must contain at least 10 characters.');
  }

  const existingAdmin = await prisma.admin.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(initialPassword, 12);
    await prisma.admin.create({
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
        mustChangePassword: true
      }
    });
    console.log('Initial administrator created. The temporary password is not logged.');
  } else {
    console.log('Administrator already exists; password was not changed.');
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, type: category.type, icon: category.icon, sortOrder: category.sortOrder },
      create: category
    });
  }

  for (const level of levels) {
    await prisma.educationLevel.upsert({
      where: { slug: level.slug },
      update: { name: level.name, code: level.code, description: level.description, sortOrder: level.sortOrder },
      create: level
    });
  }

  for (const item of classes) {
    const level = await prisma.educationLevel.findUnique({ where: { slug: item.educationLevelSlug } });
    await prisma.class.upsert({
      where: { slug: item.slug },
      update: { name: item.name, educationLevelId: level?.id || null, sortOrder: item.sortOrder },
      create: { name: item.name, slug: item.slug, educationLevelId: level?.id || null, sortOrder: item.sortOrder }
    });
  }

  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { slug: subject.slug },
      update: { name: subject.name, sortOrder: subject.sortOrder },
      create: subject
    });
  }

  for (const trade of trades) {
    await prisma.trade.upsert({
      where: { slug: trade.slug },
      update: { name: trade.name, description: trade.description, sortOrder: trade.sortOrder },
      create: trade
    });
  }

  for (const program of ttcPrograms) {
    await prisma.tTCProgram.upsert({
      where: { slug: program.slug },
      update: { name: program.name, description: program.description, sortOrder: program.sortOrder },
      create: program
    });
  }

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.websiteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value }
    });
  }

  console.log('Taxonomies, classes, subjects, trades, TTC programme areas and site settings are ready.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
