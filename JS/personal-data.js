/* Content for the Personal page. Edit these lists to add more. */
const PERSONAL_DATA = {
  focus: {
    title: 'Robotics Engineering',
    summary: 'Learning robotics by building one: Sentinel-R, a simulation-first autonomous inspection robot, with a field guide that ties the theory to the ROS 2 build.',
    now: [
      { icon: 'fa-check-circle', label: 'Done', text: 'Nine-chapter interactive field guide' },
      { icon: 'fa-check-circle', label: 'Done', text: 'ROS 2 Jazzy and Gazebo Harmonic environment verified' },
      { icon: 'fa-arrow-right', label: 'Next', text: 'Robot packages and the first build checkpoint' }
    ],
    links: [
      { href: 'https://eqanahmad.com/Sentinel-R/', icon: 'fa-external-link', label: 'Field Guide' },
      { href: 'https://github.com/eqan/Sentinel-R', icon: 'fa-github', label: 'Source' }
    ]
  },

  // Add a title: { title, author, tag } ("tag" and "note" are optional)
  books: [
    { title: 'Never Split the Difference', author: 'Chris Voss with Tahl Raz' },
    { title: 'The Psychology of Money', author: 'Morgan Housel' }
  ],

  novels: [
    { title: 'Sherlock Holmes', author: 'Arthur Conan Doyle' },
    { title: 'Harry Potter', author: 'J.K. Rowling', tag: 'Series' },
    { title: 'Percy Jackson', author: 'Rick Riordan', tag: 'Series' },
    { title: 'Demon Road', author: 'Derek Landy' },
    { title: 'The Da Vinci Code', author: 'Dan Brown' },
    { title: 'Inferno', author: 'Dan Brown' }
  ],

  readingList: [
    { title: 'Steal the Show', author: 'Michael Port', tag: 'From speeches to job interviews' },
    { title: 'Thinking in Systems', author: 'Donella H. Meadows', tag: 'Edited by Diana Wright' },
    { title: 'How to Be a Power Connector', author: 'Judy Robinett', tag: 'The 5 + 50 + 100 Rule' }
  ],

  stepGoal: 10000,

  hobbies: [
    { title: 'Passionate about', items: [
      { emoji: '🏏', label: 'Playing cricket' },
      { emoji: '🏃', label: 'Marathon running' },
      { emoji: '🥾', label: 'Hiking' },
      { emoji: '🧳', label: 'Travelling' }
    ] },
    { title: 'Love doing', items: [
      { emoji: '🌱', label: 'Gardening' },
      { emoji: '🏋️', label: 'Gym' },
      { emoji: '🔧', label: 'Hardware tinkering' }
    ] }
  ],

  // status: 'Speak' or 'Learning'
  languages: [
    { name: 'English', hello: 'Hello', lang: 'en', status: 'Speak' },
    { name: 'Urdu', hello: 'سلام', lang: 'ur', status: 'Speak' },
    { name: 'Punjabi', hello: 'کی حال اے', lang: 'pa-Arab', status: 'Speak' },
    { name: 'French', hello: 'Bonjour', lang: 'fr', status: 'Learning' }
  ],

  countries: {
    explored: [
      { flag: '🇩🇪', name: 'Germany' },
      { flag: '🇫🇷', name: 'France' },
      { flag: '🇵🇰', name: 'Pakistan' },
      { flag: '🇲🇾', name: 'Malaysia' },
      { flag: '🇮🇳', name: 'India' }
    ],
    next: { flag: '🇳🇱', name: 'Netherlands' }
  }
};
