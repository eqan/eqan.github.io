/* Content for the Personal page. Edit these lists to add more. */
// Exercises done on more than one day, so a new weight is changed in one place.
var PEC_FLY = { name: 'Pec Fly', weight: '108 kg', rest: '2–3 min', sets: '3×12' };
var CHEST_PRESS = { name: 'Machine Assisted Chest Press', weight: '100 kg', rest: '3 min', sets: '3×12' };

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

  // Training week, Monday first. A day without a focus is a rest day.
  gym: [
    { day: 'Mon', focus: 'Chest + Back', exercises: [
      PEC_FLY,
      CHEST_PRESS,
      { name: 'Seated Row', weight: '77 kg', rest: '3 min', sets: '3×10' },
      { name: 'Lat Pulldown', weight: '77 kg', rest: '3 min', sets: '3×10' }
    ] },
    { day: 'Tue', focus: 'Shoulders + Wrists', exercises: [
      { name: 'Machine Shoulder Press', weight: '54 kg', rest: '3 min', sets: '3×10' },
      { name: 'Cable Lateral Raise', weight: '23 kg', rest: '3 min', sets: '3×10' },
      { name: 'Reverse Pec Deck', weight: '72 kg', rest: '2 min', sets: '3×8' },
      { name: 'Wrist Curls', weight: '16 kg', rest: '1 min', sets: '3×10' },
      { name: 'Reverse Wrist Curls', weight: '16 kg', rest: '1 min', sets: '3×10' }
    ] },
    { day: 'Wed', focus: 'Legs + Glutes', exercises: [
      { name: 'Hack Squat', weight: '35 × 2 kg', rest: '3–5 min', sets: '3×12' },
      { name: 'Smith Machine Squat', weight: '40 × 2 kg', rest: '3–5 min', sets: '3×12' },
      { name: 'Walking Lunges', weight: '18 × 2 kg', rest: '3 min', sets: '3×12 each leg' },
      { name: 'Machine Hip Abduction', weight: '77 kg', rest: '1–2 min', sets: '3×10' }
    ] },
    { day: 'Thu', exercises: [] },
    { day: 'Fri', focus: 'Chest + Neck', exercises: [
      PEC_FLY,
      CHEST_PRESS,
      { name: 'Neck Harness (weighted)', weight: '28 × 2 kg', rest: '1–2 min', sets: '3×10' }
    ] },
    { day: 'Sat', focus: 'Triceps + Biceps', exercises: [
      { name: 'Triceps Pressdown', weight: '73 kg', rest: '1–2 min', sets: '3×10' },
      { name: 'Overhead Cable Triceps (length 13)', weight: '59 kg', rest: '1–2 min', sets: '3×10' },
      { name: 'Face-Away Bayesian Curl', weight: '18 × 2 kg', rest: '1–2 min', sets: '3×10' },
      { name: 'Dumbbell Preacher Curl', weight: '16 × 2 kg', rest: '1–2 min', sets: '3×10' }
    ] },
    { day: 'Sun', exercises: [] }
  ],

  hobbies: [
    { title: 'Passionate about', items: [
      { icon: 'fa-trophy', label: 'Playing cricket' },
      { icon: 'fa-road', label: 'Marathon running' },
      { icon: 'fa-map-signs', label: 'Hiking' },
      { icon: 'fa-plane', label: 'Travelling' }
    ] },
    { title: 'Love doing', items: [
      { icon: 'fa-leaf', label: 'Gardening' },
      { icon: 'fa-heartbeat', label: 'Gym' },
      { icon: 'fa-microchip', label: 'Hardware tinkering' },
      { icon: 'fa-book', label: 'Reading books' },
      { icon: 'fa-pencil', label: 'Writing books & blogs' }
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
      { flag: '🇮🇳', name: 'India' },
      { flag: '🇳🇱', name: 'Netherlands' }
    ],
    next: null // e.g. { flag: '🇯🇵', name: 'Japan' }
  }
};
