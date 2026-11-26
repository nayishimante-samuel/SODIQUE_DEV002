export const sections = {
  GENERAL: 'General',
  TVET: 'TVET',
  SCIENCE: 'Science',
  PRIMARY: 'Primary',
  SECONDARY: 'Secondary',
  TTC: 'TTC'
};

const sectionField = {
  name: 'section', label: 'Education section', type: 'select',
  options: Object.entries(sections).map(([value, label]) => ({ value, label })),
  default: 'GENERAL', required: true
};

const publishedField = { name: 'isPublished', label: 'Published', type: 'checkbox', default: true, help: 'Published resources are visible to everyone on the public website.' };
const activeField = { name: 'isActive', label: 'Active', type: 'checkbox', default: true };
const sortField = { name: 'sortOrder', label: 'Sort order', type: 'number', default: 0, help: 'Lower numbers appear first.' };

const categoryField = { name: 'categoryId', label: 'Category', type: 'select', optionsSource: 'categories', placeholder: 'No category' };
const levelField = { name: 'educationLevelId', label: 'Education level', type: 'select', optionsSource: 'levels', placeholder: 'No level' };
const classField = { name: 'classId', label: 'Class / qualification', type: 'select', optionsSource: 'classes', placeholder: 'No class' };
const subjectField = { name: 'subjectId', label: 'Subject', type: 'select', optionsSource: 'subjects', placeholder: 'No subject' };
const tradeField = { name: 'tradeId', label: 'TVET trade', type: 'select', optionsSource: 'trades', placeholder: 'No trade' };
const courseField = { name: 'courseId', label: 'Course', type: 'select', optionsSource: 'courses', placeholder: 'No course' };

const coverField = { name: 'coverImage', label: 'Cover image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'cover', help: 'Upload JPG, PNG or WebP up to 5 MB, or paste an online image link. A placeholder is used when no cover is provided.' };
const fileField = {
  name: 'fileUrl', label: 'PDF document', type: 'file', accept: 'application/pdf', uploadKey: 'file',
  help: 'Upload a PDF up to 25 MB, or paste an online PDF link (Cloudinary, Dropbox, Google Drive, your website). Local uploads are used when both are provided.'
};
const paperFileField = { name: 'paperFileUrl', label: 'Examination PDF', type: 'file', accept: 'application/pdf', uploadKey: 'file', help: 'Upload a PDF up to 25 MB, or paste an online PDF link. Local uploads are used when both are provided.' };
const guideField = { name: 'markingGuideUrl', label: 'Marking guide (PDF)', type: 'file', accept: 'application/pdf', uploadKey: 'markingGuide', help: 'Optional marking guide. Upload a PDF or paste an online PDF link.' };

export const resourceAdminConfigs = {
  books: {
    title: 'Books', singular: 'Book', api: 'books',
    publicPath: '/resource/books',
    fields: [
      { name: 'title', label: 'Book title', type: 'text', required: true, col: 2 },
      { name: 'author', label: 'Author', type: 'text' },
      sectionField,
      { name: 'description', label: 'Description', type: 'textarea', required: true, col: 2 },
      categoryField, levelField, classField, subjectField,
      coverField, fileField,
      { name: 'pages', label: 'Pages', type: 'number' },
      { name: 'publishedYear', label: 'Publication year', type: 'number' },
      { name: 'isFeatured', label: 'Feature on homepage', type: 'checkbox' },
      publishedField
    ]
  },
  notes: {
    title: 'Notes', singular: 'Note', api: 'notes',
    publicPath: '/resource/notes',
    fields: [
      { name: 'title', label: 'Note title', type: 'text', required: true, col: 2 },
      sectionField, categoryField, levelField, classField, subjectField, tradeField, courseField,
      { name: 'description', label: 'Short description', type: 'textarea', required: true, col: 2 },
      { name: 'content', label: 'Readable note content', type: 'richtext', col: 2, help: 'Optional rich text shown on the public page for online reading. HTML is sanitized by the server.' },
      { name: 'coverImage', label: 'Cover image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'cover' },
      fileField,
      { name: 'academicYear', label: 'Academic year', type: 'text', placeholder: 'e.g. 2025–2026' },
      publishedField
    ]
  },
  'past-papers': {
    title: 'Past Papers', singular: 'Past Paper', api: 'past-papers',
    publicPath: '/resource/past-papers',
    fields: [
      { name: 'title', label: 'Paper title', type: 'text', required: true, col: 2 },
      sectionField, categoryField, levelField, classField, subjectField, tradeField, courseField,
      { name: 'examType', label: 'Examination type', type: 'select', options: ['National Examination', 'Mock Examination', 'School Examination', 'TVET Examination', 'TTC Examination'].map((value) => ({ value, label: value })), default: 'National Examination' },
      { name: 'year', label: 'Examination year', type: 'number', required: true, placeholder: '2025' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      { name: 'academicYear', label: 'Academic year', type: 'text', placeholder: 'e.g. 2025–2026' },
      paperFileField, guideField,
      publishedField
    ]
  },
  assessments: {
    title: 'Assessments', singular: 'Assessment', api: 'assessments',
    publicPath: '/resource/assessments',
    fields: [
      { name: 'title', label: 'Assessment title', type: 'text', required: true, col: 2 },
      { name: 'type', label: 'Assessment type', type: 'select', options: ['Exercise', 'Test', 'Assignment', 'Revision', 'Practical Assessment'].map((value) => ({ value, label: value })), default: 'Exercise' },
      sectionField, categoryField, levelField, classField, subjectField, tradeField, courseField,
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      fileField, guideField,
      { name: 'academicYear', label: 'Academic year', type: 'text' },
      publishedField
    ]
  },
  'teaching-resources': {
    title: 'Teaching Resources', singular: 'Teaching Resource', api: 'teaching-resources',
    publicPath: '/resource/teaching-resources',
    fields: [
      { name: 'title', label: 'Resource title', type: 'text', required: true, col: 2 },
      { name: 'type', label: 'Resource type', type: 'select', options: ['Lesson Plan', 'Scheme of Work', 'Teacher Guide', 'Curriculum Document', 'Teaching Practice', 'Assessment Tool'].map((value) => ({ value, label: value })), default: 'Lesson Plan' },
      sectionField, categoryField, levelField, classField, subjectField, tradeField, courseField,
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      fileField,
      { name: 'academicYear', label: 'Academic year', type: 'text' },
      publishedField
    ]
  },
  announcements: {
    title: 'Announcements', singular: 'Announcement', api: 'announcements',
    publicPath: '/announcements',
    fields: [
      { name: 'title', label: 'Announcement title', type: 'text', required: true, col: 2 },
      { name: 'excerpt', label: 'Short summary', type: 'textarea', col: 2 },
      { name: 'content', label: 'Announcement content', type: 'richtext', required: true, col: 2, help: 'HTML is sanitized by the server before publication.' },
      categoryField,
      { name: 'imageUrl', label: 'Announcement image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'image' },
      { name: 'sourceName', label: 'Source name', type: 'text' },
      { name: 'sourceUrl', label: 'Source link', type: 'url', placeholder: 'https://…' },
      { name: 'publishedAt', label: 'Publication date/time', type: 'datetime-local' },
      { name: 'isPinned', label: 'Pin to top', type: 'checkbox' },
      publishedField
    ]
  },
  services: {
    title: 'Services', singular: 'Service', api: 'services',
    publicPath: '/services', noSlugLink: true,
    fields: [
      { name: 'title', label: 'Service title', type: 'text', required: true, col: 2 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, col: 2 },
      { name: 'icon', label: 'Icon', type: 'select', options: ['BookOpen', 'GraduationCap', 'Users', 'Wrench', 'ClipboardCheck', 'FileStack', 'Presentation', 'Landmark', 'Globe2', 'Mail', 'Sparkles'].map((value) => ({ value, label: value })), default: 'Sparkles' },
      { name: 'contactEmail', label: 'Contact email', type: 'email' },
      { name: 'contactPhone', label: 'Contact phone', type: 'text' },
      { name: 'linkUrl', label: 'External link', type: 'url' },
      sortField, publishedField
    ]
  },
  categories: {
    title: 'Categories', singular: 'Category', api: 'categories', typeName: 'Taxonomy',
    fields: [
      { name: 'name', label: 'Category name', type: 'text', required: true, col: 2 },
      { name: 'type', label: 'Category type', type: 'select', options: ['GENERAL', 'SECTION', 'BOOK', 'NOTE', 'PAST_PAPER', 'ASSESSMENT', 'TEACHING_RESOURCE', 'ANNOUNCEMENT'].map((value) => ({ value, label: value })), default: 'GENERAL' },
      { name: 'icon', label: 'Icon name', type: 'text', placeholder: 'e.g. BookOpen' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  'education-levels': {
    title: 'Education Levels', singular: 'Education Level', api: 'education-levels', typeName: 'Taxonomy',
    fields: [
      { name: 'name', label: 'Level name', type: 'text', required: true, col: 2 },
      { name: 'code', label: 'Code', type: 'text', placeholder: 'e.g. PRIMARY' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  classes: {
    title: 'Classes & Qualifications', singular: 'Class', api: 'classes', typeName: 'Taxonomy',
    fields: [
      { name: 'name', label: 'Class name', type: 'text', required: true, col: 2 },
      { name: 'educationLevelId', label: 'Education level', type: 'select', optionsSource: 'levels', placeholder: 'No level' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  subjects: {
    title: 'Subjects', singular: 'Subject', api: 'subjects', typeName: 'Taxonomy',
    fields: [
      { name: 'name', label: 'Subject name', type: 'text', required: true, col: 2 },
      { name: 'code', label: 'Subject code', type: 'text' },
      { name: 'educationLevelId', label: 'Education level', type: 'select', optionsSource: 'levels', placeholder: 'All levels' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  trades: {
    title: 'TVET Trades', singular: 'Trade', api: 'trades', typeName: 'TVET',
    fields: [
      { name: 'name', label: 'Trade name', type: 'text', required: true, col: 2 },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      { name: 'icon', label: 'Icon name', type: 'text', placeholder: 'e.g. Wrench' },
      { name: 'imageUrl', label: 'Trade image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'image' },
      sortField, activeField
    ]
  },
  courses: {
    title: 'Courses', singular: 'Course', api: 'courses', typeName: 'TVET / TTC',
    fields: [
      { name: 'name', label: 'Course name', type: 'text', required: true, col: 2 },
      { name: 'code', label: 'Course code', type: 'text' },
      { name: 'tradeId', label: 'TVET trade', type: 'select', optionsSource: 'trades', placeholder: 'Not a TVET course' },
      { name: 'ttcProgramId', label: 'TTC programme', type: 'select', optionsSource: 'ttcPrograms', placeholder: 'Not a TTC course' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  modules: {
    title: 'Modules', singular: 'Module', api: 'modules', typeName: 'TVET / TTC',
    fields: [
      { name: 'title', label: 'Module title', type: 'text', required: true, col: 2 },
      { name: 'courseId', label: 'Course', type: 'select', optionsSource: 'courses', placeholder: 'No course' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      { name: 'fileUrl', label: 'Module guide (PDF)', type: 'file', accept: 'application/pdf', uploadKey: 'file' },
      sortField, activeField
    ]
  },
  'ttc-institutions': {
    title: 'TTC Institutions', singular: 'TTC Institution', api: 'ttc-institutions', typeName: 'TTC',
    fields: [
      { name: 'name', label: 'Institution name', type: 'text', required: true, col: 2 },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      { name: 'website', label: 'Website', type: 'url' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'imageUrl', label: 'Institution image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'image' },
      activeField
    ]
  },
  'ttc-programs': {
    title: 'TTC Programmes', singular: 'TTC Programme', api: 'ttc-programs', typeName: 'TTC',
    fields: [
      { name: 'name', label: 'Programme name', type: 'text', required: true, col: 2 },
      { name: 'institutionId', label: 'TTC Institution', type: 'select', optionsSource: 'ttcInstitutions', placeholder: 'All institutions' },
      { name: 'description', label: 'Description', type: 'textarea', col: 2 },
      sortField, activeField
    ]
  },
  'content-images': {
    title: 'Content Images', singular: 'Content Image', api: 'content-images', typeName: 'Website',
    fields: [
      { name: 'title', label: 'Image title', type: 'text', required: true, col: 2 },
      { name: 'imageUrl', label: 'Image', type: 'file', accept: 'image/jpeg,image/png,image/webp', uploadKey: 'image', required: true },
      { name: 'altText', label: 'Alternative text', type: 'text', col: 2 },
      sectionField,
      publishedField
    ]
  }
};

export const adminNav = [
  { label: 'Overview', to: '/admin', icon: 'LayoutDashboard', end: true },
  {
    label: 'Library content',
    items: [
      { label: 'Books', to: '/admin/content/books', icon: 'BookOpen' },
      { label: 'Notes', to: '/admin/content/notes', icon: 'FileText' },
      { label: 'Past papers', to: '/admin/content/past-papers', icon: 'FileStack' },
      { label: 'Assessments', to: '/admin/content/assessments', icon: 'ClipboardCheck' },
      { label: 'Teaching resources', to: '/admin/content/teaching-resources', icon: 'Presentation' },
      { label: 'Announcements', to: '/admin/content/announcements', icon: 'Megaphone' },
      { label: 'Services', to: '/admin/content/services', icon: 'Sparkles' }
    ]
  },
  {
    label: 'TVET & TTC',
    items: [
      { label: 'Trades', to: '/admin/content/trades', icon: 'Wrench' },
      { label: 'Courses', to: '/admin/content/courses', icon: 'ListChecks' },
      { label: 'Modules', to: '/admin/content/modules', icon: 'Layers3' },
      { label: 'TTC institutions', to: '/admin/content/ttc-institutions', icon: 'Landmark' },
      { label: 'TTC programmes', to: '/admin/content/ttc-programs', icon: 'GraduationCap' }
    ]
  },
  {
    label: 'School structure',
    items: [
      { label: 'Education levels', to: '/admin/content/education-levels', icon: 'School' },
      { label: 'Classes', to: '/admin/content/classes', icon: 'Users' },
      { label: 'Subjects', to: '/admin/content/subjects', icon: 'BookMarked' },
      { label: 'Categories', to: '/admin/content/categories', icon: 'Tags' },
      { label: 'Content images', to: '/admin/content/content-images', icon: 'Images' }
    ]
  },
  {
    label: 'Community',
    items: [
      { label: 'Comments', to: '/admin/comments', icon: 'MessageSquare' },
      { label: 'Comment reports', to: '/admin/comment-reports', icon: 'Flag' },
      { label: 'Contact messages', to: '/admin/messages', icon: 'Mail' }
    ]
  },
  {
    label: 'Administration',
    items: [
      { label: 'Website settings', to: '/admin/settings', icon: 'Settings' },
      { label: 'Reports & analytics', to: '/admin/reports', icon: 'BarChart3' }
    ]
  }
];

export const allFieldsForConfig = (config) => config?.fields || [];
