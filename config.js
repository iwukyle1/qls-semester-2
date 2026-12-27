/* =====================================================================
   Teacher settings. Edit, commit, and GitHub Pages updates in a minute or two.
   ===================================================================== */
window.QUIZ_CONFIG = {
  course: "Transitional Math QLS",
  teacher: "Mr. Stern",

  // The first day each quiz or project opens (year-month-day, on the student's computer). Before that day students see a
  // "not open yet" page, and the teacher reset code opens a preview. After that day it stays open for make-ups.
  opens: {
    jobs: "2027-02-01", shirts: "2027-02-18", quiz1: "2027-02-25", million: "2027-03-04", debt: "2027-03-12",
    remodel: "2027-03-15", quiz2: "2027-03-19", carnival: "2027-04-12", survey: "2027-05-06",
  },

  // School survey project: the anonymous Google Form, its results page, and its yes/no questions.
  // If you change a question on the form, change it here too (same wording, same order).
  survey: {
    form: "https://docs.google.com/forms/d/e/1FAIpQLSerAPSdcb0306XCuqcgcsX3xcLk6syt8AmHuwcj1qjKhlRzDQ/viewform",
    results: "https://docs.google.com/forms/d/1z0LSCqY1iEzKiPpoQIaX-L1iDS7lxj3ndpEDrv55g74/viewanalytics",
    questions: [
      "Do you have a paid job right now?",
      "Did you eat breakfast today?",
      "Are you on a school team or in a school club this year?",
      "Do you have a pet at home?",
      "Do you usually sleep at least 8 hours on school nights?",
      "Should school start later in the morning?",
      "Is your phone an iPhone?",
      "Do you usually spend more than 3 hours a day on your phone?",
    ],
  },

  // Projects: credit for getting an answer right on the 1st, 2nd and 3rd check. After 3 misses the answer is shown
  // and the student moves on with revealCredit. Written answers earn full points for meeting the word count.
  tryCredit: [1, 0.9, 0.8],
  revealCredit: 0.4,

  // Quizzes: partial credit on calculation questions whose answer is a rounded decimal (share of the question's points)
  partialClose: 0.5,          // an answer within partialClosePct of the right answer
  partialClosePct: 0.01,      // 0.01 = within 1%

  showKeyAfterSubmit: true,   // after submitting, show correct answers and worked solutions on screen
  printKey: false,            // also put the correct answers on the PDF

  // Quizzes only: leaving the quiz (new tab, new window, another app) is always counted and shown on the PDF.
  leavePenalty: 0,            // points taken off each time (0 = only record it; the final exam uses 2)
  maxLeavePenalty: 10,        // the most that can be taken off

  // The same teacher codes as the final exam. Only scrambled versions are stored here.
  resetPinHash: "c115c1cdd3fd6c74868c92047c9cc88299b8377903c6e1173dbc3f729434fa6e",
  accPinHash: "9af2623bad8b7da237d4f2101198b882f7fbfe32d75c1b88b0567dd613061a1f",
};
