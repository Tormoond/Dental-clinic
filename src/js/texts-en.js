const PHONE_EXAMPLE = 'for example 067 123 45 67';

export default {
  locale: 'en-GB',

  time: {
    today: 'today',
    tomorrow: 'tomorrow',
    onWeekday: ({ weekday }) => weekday,
    onDate: ({ weekday, dayMonth }) => `${weekday} ${dayMonth}`,
    dayAndHour: ({ day, hour }) => `${day} at ${hour}:00`,
    monthRange: (first, last) => `${first} and ${last}`,
    openUntil: hour => `Open until ${hour}:00`,
    opens: ({ day, hour }) => `Opens ${day} at ${hour}:00`,
    closed: 'Closed',
    callbackWithin: hours =>
      `within ${hours} ${hours === 1 ? 'hour' : 'hours'}`,
    callbackBy: ({ day, hour, isNear }) =>
      `by ${hour}:00 ${isNear ? '' : 'on '}${day}`,
    callbackLater: 'as soon as the clinic opens',
  },

  calendar: {
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    timeGroup: title => `Time, ${title.toLowerCase()}`,
    todayShort: 'Today',
    pickDay: 'Pick a day to see the times.',
    anyTimeOption: 'Any time that day',
    anyTime: 'any time',
    timesOnDay: (count, day) => `${count} times on ${day}`,
    soonest: when => `Soonest: ${when}`,
  },

  booking: {
    send: 'Send request',
    sendByEmail: 'Send by email',
    sending: 'Sending…',
    empty: 'Not chosen yet',
    chooseService: 'Choose a reason for the visit.',
    chooseDay: 'Choose a day.',
    chooseTime: 'Choose a time.',
    timePast: 'That time has passed. Choose another one.',
    timeSoon:
      'That time is now too soon for us to confirm. Choose a later one, or call us.',
    timeMoved: when =>
      `The earlier time has passed. The soonest is now ${when}.`,
    dayTaken: 'That day is no longer free. Choose another one.',
    urgentOpen: status =>
      `Need to be seen today? We’re ${status.toLowerCase()} and keep same-day visits for toothache. Call`,
    urgentSunday: 'On Sunday we handle emergencies by phone:',
    urgentClosed: callback =>
      `The clinic is closed now. Leave a request and we’ll call ${callback}.`,
    callback: callback => `We’ll call ${callback} to confirm.`,
    callbackByEmail: callback =>
      `Your email app opens with the message ready. Press Send there, and we’ll call ${callback}.`,
    nameError: 'Enter your name.',
    consentError: 'Tick the box so we’re allowed to call you.',
    chooseHour: 'Choose a time',
    book: 'Book a visit',
  },

  phone: {
    empty: 'Enter your phone number.',
    digits: `Use digits only, ${PHONE_EXAMPLE}.`,
    short: `This number is too short. Enter all of it, ${PHONE_EXAMPLE}.`,
    wrong: `Check the number, ${PHONE_EXAMPLE}. If it isn’t Ukrainian, start with +.`,
  },

  request: {
    reason: 'Reason',
    tooth: number => `(tooth ${number})`,
    time: 'Preferred time',
    name: 'Name',
    phone: 'Phone',
    comment: 'Comment',
    cut: '(cut here, please add the rest)',
    subject: ({ name, when }) => `Visit request: ${name}, ${when}`,
  },

  result: {
    readyTitle: 'Not sent yet',
    readyText:
      'You changed the request, so it needs a new email. Or call us and we’ll book it on the phone.',
    failedTitle: 'The request didn’t go through',
    failedText:
      'Your details are still here. Send them by email, or call us and we’ll book it on the phone.',
    mailedTitle: 'One step left',
    mailedText:
      'Press Send in the message that opened in your email app. Without that the request won’t reach us.',
    confirmedTitle: 'Thank you',
    confirmedText: (phone, callback) =>
      `Once your email arrives, we’ll call ${phone} ${callback} to confirm your visit.`,
    sentTitle: 'Request sent',
    sentText: (phone, callback) =>
      `We’ll call ${phone} ${callback} to confirm your visit.`,
    openEmailAgain: 'Open the email again',
    sendEmail: 'Send by email',
    another: 'Book another visit',
    edit: 'Change the request',
    copied: 'Copied. Paste it into an email or a message.',
    copyFailed:
      'Your browser didn’t allow copying. Select the text above instead.',
  },

  menu: { open: 'Open menu', close: 'Close menu' },

  video: { pause: 'Pause the video', play: 'Play the video' },

  compare: (before, after) => `${before}% before, ${after}% after`,
};
