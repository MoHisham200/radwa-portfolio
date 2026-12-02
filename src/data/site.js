// General site content. Edit texts and links here, never in HTML.
// The copy is kept word for word. null means "not provided yet":
// leave it empty, and the site hides whatever depends on it.
export const site = {
  client: {
    firstName: 'Radwa',
    lastName: 'Salah',
    title: 'Social Media Specialist, Content Creator, and Team Leader',
  },

  edition: 'RADWA BROADCAST · SPECIAL EDITION · CREATIVE INDUSTRY REPORT · EPISODE 001',

  nav: [
    { label: 'Home', route: 'home' },
    { label: 'Work', route: 'work' },
    { label: 'Results', route: 'results' },
    { label: 'About', route: 'about' },
    { label: 'Contact', route: 'contact' },
  ],

  // Small on-screen broadcast labels.
  broadcast: {
    onAir: 'ON AIR',
    standBy: 'PLEASE STAND BY',
    rec: 'REC',
    channel: 'CH',
    photo: 'PHOTO',
    story: 'STORY',
    scene: 'SCENE',
    take: 'TAKE',
    cut: 'CUT',
    live: 'LIVE',
  },

  // Section names (see docs/theme-and-layout.md).
  sections: {
    onAirWith: 'ON AIR WITH RADWA',
    headlines: 'THE HEADLINES',
    archive: 'THE ARCHIVE',
    story: 'THE STORY',
    byline: 'THE BYLINE',
    footage: 'THE FOOTAGE',
    frontPages: 'THE FRONT PAGES',
    nextStory: 'NEXT STORY',
    moreStories: 'MORE STORIES',
    profile: 'THE PROFILE',
    numbers: 'THE NUMBERS',
    onSet: 'ON SET',
    letters: 'FIELD NOTES',
    callIn: 'CALL IN',
    signOff: 'END OF BROADCAST · SIGN OFF',
    backstory: 'THE BACKSTORY',
    comingUp: 'COMING UP NEXT',
    stayTuned: 'STAY TUNED',
    hotline: 'THE HOTLINE',
    notFound: 'TECHNICAL DIFFICULTIES',
  },

  // Contact page wording. Interface text written during the build (not Radwa's copy).
  callPage: {
    // Headline given by the owner; the line under it was written during the build.
    headline: 'LET\'S MAKE SOMETHING WORTH WATCHING.',
    intro: 'Get in touch about social media and content projects.',
    line: 'LINE',
    actions: { email: 'Write an email', whatsapp: 'Open WhatsApp', phone: 'Call now', linkedin: 'Open LinkedIn', instagram: 'Open Instagram' },
    copy: 'Copy email',
    copied: 'COPIED',
    copyDone: 'Email address copied.',
    copyBlocked: 'Copying is blocked here. The address is selected, so you can copy it by hand.',
    form: {
      title: 'LETTER TO THE NEWSROOM',
      name: 'Your name',
      email: 'Your email',
      message: 'Your message',
      send: 'Send message',
      sending: 'Sending…',
      note: 'All three fields are required.',
      nameError: 'Please add your name.',
      emailError: 'Please enter a valid email address.',
      messageError: 'Please write at least 10 characters.',
      sentTitle: 'MESSAGE SENT',
      sentText: 'Thank you. Your letter is on its way to the newsroom.',
      duplicateText: 'This letter was already sent a moment ago.',
      failTitle: 'THE LINE DROPPED',
      failText: 'Your message was not sent. Try again, or send it from your email app.',
      offlineTitle: 'ONE MORE STEP',
      offlineText: 'Direct sending is not switched on yet. Your email app can deliver this letter now.',
      mailButton: 'Open my email app',
      retry: 'Try again',
      back: 'Back to the letter',
      another: 'Write another',
    },
  },

  // Contact form service (Web3Forms). The access key is made to be public in page code.
  // While accessKey is null the form hands the message to the visitor's email app.
  form: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: null, // TODO: the key Web3Forms emails to radwasalaheldin028@gmail.com
    subject: 'New message from The Radwa Show',
  },
  // Social-style presentation: our own words for the actions. No counts, no invented comments.
  social: {
    actions: { applause: 'Applause', letters: 'Letters', rerun: 'Rerun', broadcast: 'Broadcast', clip: 'Clip' },
    actionsLabel: 'Post actions',
    writeLetter: 'Write a letter',
    linkCopied: 'Link copied',
    more: 'more',
    less: 'less',
    hashtags: ['#TheRadwaShow', '#RadwaBroadcast'],
    designs: 'designs',
    feed: 'THE FEED',
    stories: 'Stories',
    openStory: 'Open story',
    storyHint: 'Tap the sides to move. Hold to pause. Swipe down to close.',
    reels: 'REELS',
    sound: 'Sound',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    previous: 'Previous',
    next: 'Next',
    close: 'Close',
    allDesigns: 'All designs',
    sections: 'Jump to a section',
    highlights: { studio: 'Studio', onSet: 'On Set', teaching: 'Teaching' },
    openProfileProject: 'Open the story',
  },

  // Closing credits in the footer.
  credits: { starring: 'Starring' },

  // Interface labels (buttons, screen reader text).
  ui: {
    skipToContent: 'Skip to content',
    skipIntro: 'Skip intro',
    menu: 'Menu',
    homeLink: 'Radwa Broadcast home',
    rewind: 'REWIND',
    pauseMotion: 'Pause motion',
    resumeMotion: 'Resume motion',
    nextChannel: 'Next channel',
    flip: 'Flip',
    flipBack: 'Flip back',
    readReport: 'Read the full report',
    closeReport: 'Close the report',
    contactLines: 'Ways to get in touch',
    previousStories: 'Previous stories',
    nextStories: 'More stories to the right',
    play: 'Play',
    pause: 'Pause',
    reel: 'Reel',
    logoReel: 'Logo',
    video: 'Video',
    design: 'design',
    portraitOf: 'Portrait of',
    teamPhoto: 'Radwa and participants holding a certificate of completion',
    onSetPhoto: 'Behind the scenes on a set with cameras and a monitor',
    micPhoto: 'A vintage microphone in front of a red curtain',
    loadFrom: 'Play from',
    watchOn: 'Watch on',
    email: 'Email',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    linkedin: 'LinkedIn',
    instagram: 'Instagram',
    linktree: 'Linktree',
    tiktok: 'TikTok',
  },

  hero: {
    masthead: 'THE RADWA SHOW',
    headline: 'BREAKING NEWS: CREATIVITY HAS A NEW NAME.',
    subheadline: 'A story about ideas, storytelling, strategy, and the woman behind the scenes',
    // Words of the sentence above that get the ink circle (the text itself is never edited).
    mark: ['storytelling', 'woman'],
    // The two small lines above the headline, and the two buttons (owner's wording).
    kickers: ['RADWA BROADCAST · SPECIAL EDITION', 'CREATIVE INDUSTRY REPORT · EPISODE 001'],
    watch: 'KEEP WATCHING',
    viewWork: 'VIEW WORK',
  },

  ticker: ['CREATIVITY', 'STRATEGY', 'CONTENT', 'STORYTELLING'],

  // Project page: the two links are the owner's wording; the three credit labels are interface
  // text written during the build. The role is labelled with the section name THE BYLINE.
  projectPage: { back: 'BACK TO WORK', next: 'NEXT PROJECT', brand: 'Brand', dates: 'Dates', viewDesign: 'Design viewer', carouselLabel: 'CAROUSEL', carouselSlide: 'carousel slide' },

  // Home page wording given by the owner; 'frame' labels the counter on the story photo.
  homePage: {
    ticker: ['CONTENT STRATEGY', 'STORYTELLING', 'CREATIVE DIRECTION', 'TEAM LEADERSHIP', 'TREND RESEARCH'],
    selected: 'SELECTED WORK',
    viewAll: 'VIEW ALL WORK',
    frame: 'FRAME',
  },

  // Moving word ribbons: each page has its own. The Work page lists the stories from projects.js.
  ribbons: {
    roles: ['SOCIAL MEDIA SPECIALIST', 'CONTENT CREATOR', 'TEAM LEADER'],
    about: ['4 YEARS IN MARKETING', '1.5 YEARS AS TEAM LEAD', '24 YEARS YOUNG', 'TEACHING TURKISH PARTICIPANTS'],
    contact: ['ON THE LINE', 'LEAVE A MESSAGE', 'NOW TAKING CALLS'],
  },

  meet: {
    title: 'MEET RADWA.',
    headline: '24 YEARS. 4 YEARS OF EXPERIENCE. ENDLESS IDEAS.',
    intro:
      'A marketer by profession, a content creator by passion, and a creative mind that never stops exploring.',
    // The two lines above, cut into their own three phrases for the flip cards.
    cards: [
      { front: '4 YEARS OF EXPERIENCE.', back: 'A marketer by profession', icon: 'paper' },
      { front: '24 YEARS.', back: 'a content creator by passion', icon: 'camera' },
      { front: 'ENDLESS IDEAS.', back: 'a creative mind that never stops exploring.', icon: 'star' },
    ],
  },

  story: {
    title: 'THE STORY BEHIND THE IDEAS',
    paragraphs: [
      "I'm Radwa, a Social Media Specialist, Content Creator, and Team Leader with a passion for turning ideas into meaningful experiences.",
      "I love photography, creative thinking, and exploring new ways to tell stories. For me, creativity isn't just about making things look good; it's about making them feel right, communicate clearly, and leave an impact.",
    ],
  },

  teaser: {
    title: "AND THAT'S JUST THE HEADLINE.",
    text: "If you've made it this far, you're probably curious to see what's beyond the introduction. Good news: the best stories are yet to come.",
    cta: 'KEEP WATCHING. THE STORY CONTINUES →',
  },

  work: {
    title: "BEHIND EVERY BRAND, THERE'S A STORY.",
    paragraphs: [
      "A closer look at the projects, ideas, and creative journeys I've been part of.",
      "Every project has its own identity, challenges, and story. Here's a glimpse into some of the work I've helped bring to life.",
    ],
  },

  teaching: {
    title: 'CREATING, LEADING, AND NOW TEACHING TURKISH PARTICIPANTS',
    lead: 'Creativity becomes more meaningful when knowledge is shared.',
    paragraphs: [
      'I had the opportunity to train Turkish participants in marketing, delivering educational sessions designed to share my experience, simplify marketing concepts, and help them develop a better understanding of the field.',
      'It was an experience that allowed me to step beyond execution and take on the role of an educator, mentor, and knowledge sharer.',
    ],
    // Words of the first paragraph that get the ink circle (the text itself is never edited).
    mark: ['Turkish'],
  },

  letters: {
    title: 'Letters to the Editor',
    items: [
      {
        // Final decision: the sender stays anonymous.
        sender: 'A member of the Turkish team',
        text: 'Helloo radwaa how are youu I was wondering about you and your friends, how are you? Is everything going well? I also want to express my gratitude to you once again; thank you so much for everything you have done for me. I am especially grateful for the kindness you have always shown me. You are a wonderful person, as is your entire team. I have often told my family what a great person you are and how excellent your team members are. Radwa, I hope you live the life you desire, filled with goodness that matches the purity of your heart. You have always been kind to me and have been incredibly helpful in advancing my career.',
      },
    ],
  },

  contact: {
    title: 'Call In',
    email: 'radwasalaheldin028@gmail.com',
    // Show "display" on the page; "international" is for tel: links.
    phone: { display: '01068565235', international: '+201068565235' },
    whatsapp: 'https://wa.me/201068565235',
    instagram: null, // while null: show no Instagram icon or link for her at all
    // Not verified: the link ends with "-" and may be cut off.
    linkedin: 'https://www.linkedin.com/in/radwa-salah-',
  },
};
