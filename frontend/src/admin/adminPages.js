export const adminPageTitles = {
  '/admin': ['Dashboard', 'Welcome back, Nayishimante Samuel!'],
  '/admin/manage/books': ['Books Management', 'Create, organise and publish books in the NesaHub library.'],
  '/admin/manage/notes': ['Notes Management', 'Review and publish study notes for every education level.'],
  '/admin/manage/past-papers': ['Past Papers', 'Organise examination papers and marking guides.'],
  '/admin/manage/announcements': ['Announcements', 'Share library news, notices and scheduled updates.'],
  '/admin/manage/tvet': ['TVET Management', 'Manage trades, courses and practical TVET resources.'],
  '/admin/manage/science': ['Science Management', 'Manage science subjects and practical learning materials.'],
  '/admin/manage/primary': ['Primary Management', 'Manage primary school learning resources by class.'],
  '/admin/manage/secondary': ['Secondary Management', 'Manage secondary school books, notes and revision materials.'],
  '/admin/manage/ttc': ['TTC Management', 'Manage teacher training institutions, programmes and resources.'],
  '/admin/manage/assessments': ['Assessments', 'Upload exercises, tests and revision assessments.'],
  '/admin/manage/teaching-resources': ['Teaching Resources', 'Publish lesson plans, guides and curriculum documents.'],
  '/admin/manage/comments': ['Comments', 'Moderate community comments and reported content.'],
  '/admin/manage/likes-analytics': ['Likes Analytics', 'Understand which resources learners appreciate most.'],
  '/admin/manage/download-analytics': ['Download Analytics', 'Track downloads and resource demand.'],
  '/admin/manage/watch-time-analytics': ['Watch Time Analytics', 'Review reading and video engagement over time.'],
  '/admin/manage/visitor-analytics': ['Visitor Analytics', 'Monitor audience growth and traffic sources.'],
  '/admin/manage/categories': ['Categories', 'Organise categories and taxonomy across the library.'],
  '/admin/manage/website-settings': ['Website Settings', 'Manage identity, contact details, homepage sections and SEO.'],
  '/admin/advertising': ['Advertising Management', 'Oversee monetisation, placements and campaign performance.'],
  '/admin/advertising/adsense': ['Google AdSense', 'Connect and monitor an approved Google AdSense account.'],
  '/admin/advertising/placements': ['Ad Placements', 'Preview and control every advertising position.'],
  '/admin/advertising/direct': ['Direct Advertisers', 'Manage campaigns from schools, companies and institutions.'],
  '/admin/advertising/sponsored': ['Sponsored Content', 'Review clearly labelled sponsored educational content.'],
  '/admin/advertising/sponsorships': ['Sponsorship Management', 'Manage partners, packages and sponsorship agreements.'],
  '/admin/advertising/revenue': ['Revenue Analytics', 'Review advertising revenue and downloadable reports.'],
  '/admin/advertising/settings': ['Advertising Settings', 'Control privacy, frequency and display rules.'],
  '/admin/manage/profile': ['Admin Profile', 'Manage the administrator account and password.']
};

export const premiumAdminNav = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/admin', icon: 'LayoutDashboard', end: true }
    ]
  },
  {
    label: 'Content management',
    items: [
      { label: 'Books Management', to: '/admin/manage/books', icon: 'BookOpen' },
      { label: 'Notes Management', to: '/admin/manage/notes', icon: 'FileText' },
      { label: 'Past Papers', to: '/admin/manage/past-papers', icon: 'FileStack' },
      { label: 'Announcements', to: '/admin/manage/announcements', icon: 'Megaphone' },
      { label: 'TVET Management', to: '/admin/manage/tvet', icon: 'Wrench' },
      { label: 'Science Management', to: '/admin/manage/science', icon: 'FlaskConical' },
      { label: 'Primary Management', to: '/admin/manage/primary', icon: 'GraduationCap' },
      { label: 'Secondary Management', to: '/admin/manage/secondary', icon: 'School' },
      { label: 'TTC Management', to: '/admin/manage/ttc', icon: 'Presentation' },
      { label: 'Assessments', to: '/admin/manage/assessments', icon: 'ClipboardCheck' },
      { label: 'Teaching Resources', to: '/admin/manage/teaching-resources', icon: 'Layers3' }
    ]
  },
  {
    label: 'Community & insights',
    items: [
      { label: 'Comments', to: '/admin/manage/comments', icon: 'MessageSquare' },
      { label: 'Likes Analytics', to: '/admin/manage/likes-analytics', icon: 'Heart' },
      { label: 'Download Analytics', to: '/admin/manage/download-analytics', icon: 'Download' },
      { label: 'Watch Time Analytics', to: '/admin/manage/watch-time-analytics', icon: 'PlayCircle' },
      { label: 'Visitor Analytics', to: '/admin/manage/visitor-analytics', icon: 'Eye' }
    ]
  },
  {
    label: 'Website',
    items: [
      { label: 'Categories', to: '/admin/manage/categories', icon: 'Tags' },
      { label: 'Website Settings', to: '/admin/manage/website-settings', icon: 'Settings' }
    ]
  },
  {
    label: 'Monetisation',
    items: [
      { label: 'Advertising Management', to: '/admin/advertising', icon: 'Megaphone' },
      { label: 'Google AdSense', to: '/admin/advertising/adsense', icon: 'Globe2' },
      { label: 'Sponsorship Management', to: '/admin/advertising/sponsorships', icon: 'BadgeDollarSign' },
      { label: 'Revenue Analytics', to: '/admin/advertising/revenue', icon: 'PieChart' }
    ]
  },
  {
    label: 'Account',
    items: [
      { label: 'Admin Profile', to: '/admin/manage/profile', icon: 'UserRound' }
    ]
  }
];

export const premiumAdminLogout = { label: 'Logout', icon: 'LogOut' };
