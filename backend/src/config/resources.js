const publicResources = {
  books: {
    key: 'books',
    model: 'book',
    label: 'Books',
    singular: 'Book',
    searchFields: ['title', 'author', 'description'],
    relations: ['category', 'educationLevel', 'class', 'subject'],
    dateField: 'createdAt',
    yearField: 'publishedYear',
    downloadField: 'downloadCount'
  },
  notes: {
    key: 'notes',
    model: 'note',
    label: 'Notes',
    singular: 'Note',
    searchFields: ['title', 'description', 'content'],
    relations: ['category', 'educationLevel', 'class', 'subject', 'trade', 'course'],
    dateField: 'createdAt',
    yearField: 'academicYear',
    downloadField: 'downloadCount'
  },
  'past-papers': {
    key: 'past-papers',
    model: 'pastPaper',
    label: 'Past Papers',
    singular: 'Past Paper',
    searchFields: ['title', 'description', 'examType', 'academicYear'],
    relations: ['category', 'educationLevel', 'class', 'subject', 'trade', 'course'],
    dateField: 'createdAt',
    yearField: 'year',
    downloadField: 'downloadCount'
  },
  assessments: {
    key: 'assessments',
    model: 'assessment',
    label: 'Assessments',
    singular: 'Assessment',
    searchFields: ['title', 'description', 'type', 'academicYear'],
    relations: ['category', 'educationLevel', 'class', 'subject', 'trade', 'course'],
    dateField: 'createdAt',
    yearField: 'academicYear',
    downloadField: 'downloadCount'
  },
  'teaching-resources': {
    key: 'teaching-resources',
    model: 'teachingResource',
    label: 'Teaching Resources',
    singular: 'Teaching Resource',
    searchFields: ['title', 'description', 'type', 'academicYear'],
    relations: ['category', 'educationLevel', 'class', 'subject', 'trade', 'course'],
    dateField: 'createdAt',
    yearField: 'academicYear',
    downloadField: 'downloadCount'
  },
  announcements: {
    key: 'announcements',
    model: 'announcement',
    label: 'Announcements',
    singular: 'Announcement',
    searchFields: ['title', 'excerpt', 'content'],
    relations: ['category'],
    dateField: 'publishedAt',
    downloadField: null
  },
  services: {
    key: 'services',
    model: 'service',
    label: 'Services',
    singular: 'Service',
    searchFields: ['title', 'description'],
    relations: [],
    dateField: 'sortOrder',
    downloadField: null
  }
};

const downloadResources = new Set(['books', 'notes', 'past-papers', 'assessments', 'teaching-resources']);

const relationIncludes = {
  category: { select: { id: true, name: true, slug: true, type: true } },
  educationLevel: { select: { id: true, name: true, slug: true } },
  class: { select: { id: true, name: true, slug: true } },
  subject: { select: { id: true, name: true, slug: true } },
  trade: { select: { id: true, name: true, slug: true } },
  course: { select: { id: true, name: true, slug: true } },
  institution: { select: { id: true, name: true, slug: true } },
  ttcProgram: { select: { id: true, name: true, slug: true } }
};

const adminResources = {
  books: {
    ...publicResources.books,
    allowedFields: ['title', 'slug', 'author', 'description', 'categoryId', 'educationLevelId', 'classId', 'subjectId', 'section', 'coverImage', 'fileUrl', 'pages', 'publishedYear', 'isFeatured', 'isPublished'],
    required: ['title', 'description'],
    intFields: ['pages', 'publishedYear'],
    boolFields: ['isFeatured', 'isPublished'],
    uploads: { cover: 'coverImage', file: 'fileUrl' }
  },
  notes: {
    ...publicResources.notes,
    allowedFields: ['title', 'slug', 'description', 'content', 'categoryId', 'educationLevelId', 'classId', 'subjectId', 'tradeId', 'courseId', 'section', 'coverImage', 'fileUrl', 'academicYear', 'isPublished'],
    required: ['title', 'description'],
    boolFields: ['isPublished'],
    richFields: ['content'],
    uploads: { cover: 'coverImage', file: 'fileUrl' }
  },
  'past-papers': {
    ...publicResources['past-papers'],
    allowedFields: ['title', 'slug', 'description', 'categoryId', 'educationLevelId', 'classId', 'subjectId', 'tradeId', 'courseId', 'section', 'examType', 'year', 'academicYear', 'paperFileUrl', 'markingGuideUrl', 'isPublished'],
    required: ['title', 'year'],
    intFields: ['year'],
    boolFields: ['isPublished'],
    uploads: { file: 'paperFileUrl', markingGuide: 'markingGuideUrl' }
  },
  assessments: {
    ...publicResources.assessments,
    allowedFields: ['title', 'slug', 'description', 'type', 'categoryId', 'educationLevelId', 'classId', 'subjectId', 'tradeId', 'courseId', 'section', 'fileUrl', 'markingGuideUrl', 'academicYear', 'isPublished'],
    required: ['title'],
    boolFields: ['isPublished'],
    uploads: { file: 'fileUrl', markingGuide: 'markingGuideUrl' }
  },
  'teaching-resources': {
    ...publicResources['teaching-resources'],
    allowedFields: ['title', 'slug', 'description', 'type', 'categoryId', 'educationLevelId', 'classId', 'subjectId', 'tradeId', 'courseId', 'section', 'fileUrl', 'academicYear', 'isPublished'],
    required: ['title'],
    boolFields: ['isPublished'],
    uploads: { file: 'fileUrl' }
  },
  announcements: {
    ...publicResources.announcements,
    allowedFields: ['title', 'slug', 'excerpt', 'content', 'categoryId', 'imageUrl', 'sourceUrl', 'sourceName', 'publishedAt', 'isPublished', 'isPinned'],
    required: ['title', 'content'],
    boolFields: ['isPublished', 'isPinned'],
    dateFields: ['publishedAt'],
    richFields: ['content'],
    uploads: { image: 'imageUrl' }
  },
  services: {
    ...publicResources.services,
    allowedFields: ['title', 'slug', 'description', 'icon', 'contactEmail', 'contactPhone', 'linkUrl', 'sortOrder', 'isPublished'],
    required: ['title', 'description'],
    intFields: ['sortOrder'],
    boolFields: ['isPublished'],
    emailFields: ['contactEmail'],
    urlFields: ['linkUrl']
  },
  categories: {
    model: 'category',
    label: 'Categories',
    singular: 'Category',
    searchFields: ['name', 'description'],
    relations: [],
    dateField: 'createdAt',
    allowedFields: ['name', 'slug', 'description', 'type', 'icon', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  'education-levels': {
    model: 'educationLevel',
    label: 'Education Levels',
    singular: 'Education Level',
    searchFields: ['name', 'description', 'code'],
    relations: [],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'code', 'description', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  classes: {
    model: 'class',
    label: 'Classes',
    singular: 'Class',
    searchFields: ['name', 'description'],
    relations: ['educationLevel'],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'description', 'educationLevelId', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  subjects: {
    model: 'subject',
    label: 'Subjects',
    singular: 'Subject',
    searchFields: ['name', 'description', 'code'],
    relations: ['educationLevel'],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'code', 'description', 'educationLevelId', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  trades: {
    model: 'trade',
    label: 'TVET Trades',
    singular: 'Trade',
    searchFields: ['name', 'description'],
    relations: [],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'description', 'icon', 'imageUrl', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive'],
    uploads: { image: 'imageUrl' }
  },
  courses: {
    model: 'course',
    label: 'Courses',
    singular: 'Course',
    searchFields: ['name', 'description', 'code'],
    relations: ['trade', 'ttcProgram'],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'code', 'description', 'tradeId', 'ttcProgramId', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  modules: {
    model: 'module',
    label: 'Modules',
    singular: 'Module',
    searchFields: ['title', 'description'],
    relations: ['course'],
    dateField: 'sortOrder',
    allowedFields: ['title', 'slug', 'description', 'fileUrl', 'courseId', 'sortOrder', 'isActive'],
    required: ['title'],
    intFields: ['sortOrder'],
    boolFields: ['isActive'],
    uploads: { file: 'fileUrl' }
  },
  'ttc-institutions': {
    model: 'tTCInstitution',
    label: 'TTC Institutions',
    singular: 'TTC Institution',
    searchFields: ['name', 'location', 'description'],
    relations: [],
    dateField: 'name',
    allowedFields: ['name', 'slug', 'location', 'description', 'imageUrl', 'website', 'email', 'phone', 'isActive'],
    required: ['name'],
    boolFields: ['isActive'],
    emailFields: ['email'],
    urlFields: ['website'],
    uploads: { image: 'imageUrl' }
  },
  'ttc-programs': {
    model: 'tTCProgram',
    label: 'TTC Programmes',
    singular: 'TTC Programme',
    searchFields: ['name', 'description'],
    relations: ['institution'],
    dateField: 'sortOrder',
    allowedFields: ['name', 'slug', 'description', 'institutionId', 'sortOrder', 'isActive'],
    required: ['name'],
    intFields: ['sortOrder'],
    boolFields: ['isActive']
  },
  'content-images': {
    model: 'contentImage',
    label: 'Content Images',
    singular: 'Content Image',
    searchFields: ['title', 'altText'],
    relations: [],
    dateField: 'createdAt',
    allowedFields: ['title', 'imageUrl', 'altText', 'section', 'isPublished'],
    required: ['title', 'imageUrl'],
    boolFields: ['isPublished'],
    uploads: { image: 'imageUrl' }
  }
};

const urlFields = new Set([
  'fileUrl', 'coverImage', 'imageUrl', 'paperFileUrl', 'markingGuideUrl',
  'sourceUrl', 'linkUrl', 'website'
]);

const emailFields = new Set(['contactEmail', 'email']);

module.exports = {
  publicResources,
  adminResources,
  relationIncludes,
  downloadResources,
  urlFields,
  emailFields
};
