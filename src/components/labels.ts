import type { EmojiCategory } from "./emojiData";

/**
 * Every text the components write themselves, for LocaleProvider. Labels with values in them are functions, so a
 * translation can put the words in any order and pick its own plurals. Values arrive formatted when they are strings.
 * Imports only types, so the self-check runs as is: node src/components/labels.check.mjs
 */
export type Labels = {
  /* Shared */
  all: string;
  attach: string;
  back: string;
  cancel: string;
  close: string;
  copied: string;
  copy: string;
  /** "3 of 12": steps, tasks, slides, results and playback times. */
  countOf: (current: number | string, total: number | string) => string;
  dismiss: string;
  done: string;
  edit: string;
  loading: string;
  message: string;
  next: string;
  noResults: string;
  notifications: string;
  previous: string;
  progress: string;
  remove: string;
  reset: string;
  retry: string;
  save: string;
  size: string;
  today: string;
  value: string;
  view: string;
  yesterday: string;

  /* Actions, menus and layout */
  moreActions: string;
  confirm: string;
  /** Above ConfirmDialog's field, with the word to type. */
  typeToConfirm: (word: string) => string;
  contextMenu: string;
  openNavigation: string;
  /** Names the main nav landmark of Navbar and SideNav. */
  mainNavigation: string;
  expandNavigation: string;
  collapseNavigation: string;
  resize: string;
  resizePane: (pane: string) => string;
  minimize: string;
  maximize: string;
  newTab: string;
  closeTab: (tab: string) => string;
  /** After a document tab's name when it has unsaved changes. */
  unsaved: string;
  breadcrumbs: string;
  showMore: (count: number) => string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  page: (page: number) => string;
  pageOf: (page: number, count: number) => string;
  stepOf: (step: number, total: number) => string;
  commandPalette: string;
  commandPlaceholder: string;
  searchCommands: string;
  commands: string;
  skip: string;
  expandColumn: (title?: string) => string;
  collapseColumn: string;
  reorder: (item: string) => string;
  moveUp: (item: string) => string;
  moveDown: (item: string) => string;
  /** Announced after an item of a SortableList, DocumentTabs or AttachmentList moves. */
  movedTo: (item: string, position: number, total: number) => string;

  /* People and status */
  presence: (presence: "online" | "away" | "busy" | "offline") => string;
  /** The "+3" of an AvatarGroup. */
  moreCount: (count: number) => string;
  activity: string;
  markAllRead: string;
  markRead: string;
  markUnread: string;
  filterNotifications: string;
  /** NotificationCenter's filter. */
  unreadFilter: string;
  /** The dot on one notification. */
  unread: string;
  titleWithUnread: (title: string, count: number) => string;
  noNotifications: string;
  noNotificationsHint: string;
  noUnread: string;
  noUnreadHint: string;
  dismissAll: string;
  popular: string;
  currentPlan: string;
  /** Before a feature the plan lacks. */
  notIncluded: string;
  inviteByEmail: string;
  inviteHint: string;
  emailPlaceholder: string;
  addEmail: (email: string) => string;
  invalidEmails: (emails: string) => string;
  takenEmails: (emails: string) => string;
  newMemberRole: string;
  sendInvite: string;
  members: string;
  you: string;
  roleFor: (name: string) => string;
  actionsFor: (name: string) => string;
  /** `team` is undefined when MemberList has no teamName. */
  removeFromTeam: (team?: string) => string;
  removeMember: (name: string) => string;
  removeMemberHint: (team?: string) => string;
  pendingInvites: string;
  invitedAs: (role: string) => string;
  invitePending: string;
  resend: string;
  resendInvite: (email: string) => string;
  revoke: string;
  revokeInvite: (email: string) => string;

  /* Fields */
  loadingOptions: string;
  createOption: (query: string) => string;
  mixed: string;
  increase: string;
  decrease: string;
  /** The + button of a NumberInput with an itemLabel. step arrives formatted: "1", "0,5". */
  addStep: (item: string, step: string) => string;
  removeStep: (item: string, step: string) => string;
  quantityOf: (item: string) => string;
  /** The button of an empty QuantityStepper. */
  add: string;
  /** Announced when a QuantityStepper goes to or from 0. */
  quantityIs: (item: string, quantity: number) => string;
  sliderMinimum: (name: string) => string;
  sliderMaximum: (name: string) => string;
  showPassword: string;
  passwordStrength: (strength: 1 | 2 | 3) => string;
  passwordStrengthPrefix: string;
  capsLock: string;
  verificationCode: string;
  searchCountries: string;
  chooseCountry: string;
  noCountry: string;
  /** The country button: the name, in the locale, and the dial code. */
  countryButton: (country: string, dialCode: string) => string;
  colorPicker: string;
  channelValue: (channel: string) => string;
  rating: string;
  ratingValue: (value: number, max: number) => string;
  helpful: string;
  notHelpful: string;
  feedback: string;
  /** The search field's placeholder in FilterBar; its accessible name is the same without the "…". */
  search: string;
  filter: string;
  allFiltersUsed: string;
  removeFilter: (field: string) => string;
  filterCount: (count: number) => string;
  anyValue: string;
  selectedCount: (count: number) => string;
  clearAll: string;
  dropToAttach: string;
  dropFiles: string;
  dropHint: string;
  /** AvatarInput's and EmojiInput's default name, which the next four receive. */
  photo: string;
  icon: string;
  uploadPicture: (name: string) => string;
  changePicture: (name: string) => string;
  choosePicture: (name: string) => string;
  cropPicture: (name: string) => string;
  cropFailed: string;
  cropImage: string;
  cropImageFailed: string;
  cropHelp: string;
  /** Added to cropHelp when the frame can be resized. */
  cropResizeHelp: string;
  zoom: string;
  zoomedTo: (zoom: string) => string;
  rotate: string;
  rotatedTo: (degrees: number) => string;
  searchEmoji: string;
  emojiResults: string;
  frequentEmoji: string;
  noEmoji: string;
  /** EmojiPicker's set, whose words name and find each emoji. Left out, it is the built-in English one. */
  emojiCategories?: EmojiCategory[];
  addReaction: string;
  moreEmoji: string;

  /* Dates and times */
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousYears: string;
  nextYears: string;
  months: string;
  years: string;
  chooseMonth: (month: string) => string;
  chooseYear: (year: string) => string;
  times: string;
  chooseTime: string;
  pickDate: string;
  pickDateTime: string;
  pickDates: string;
  /** The button of a date field you can type in. */
  openCalendar: string;
  /** The two ends of a range you can type in, after its label: "Menu dates, Start date". */
  startDate: string;
  endDate: string;
  /** What to type, shown in the locale's order: "dd/mm/yyyy hh:mm". */
  dayPlaceholder: string;
  monthPlaceholder: string;
  yearPlaceholder: string;
  timePlaceholder: string;
  /** Why a typed date was rejected. */
  dateUnreadable: (example: string) => string;
  timeMissing: (example: string) => string;
  dateTooEarly: (min: string) => string;
  dateTooLate: (max: string) => string;
  /** When isDateDisabled gives no reason. */
  dateUnavailable: string;
  /** On the end edited last when the start is after the end. */
  startAfterEnd: string;
  endBeforeStart: string;
  presets: string;
  /** The ranges of dateRangePresets, besides today. */
  last7Days: string;
  last30Days: string;
  thisMonth: string;
  lastMonth: string;
  thisYear: string;
  /** RelativeTime's compact form: "5m". `now` is anything under a minute. */
  compactTime: (value: number, unit: "now" | "minute" | "hour" | "day" | "week" | "month" | "year") => string;
  viewDay: string;
  viewWeek: string;
  view3Weeks: string;
  viewMonth: string;
  previousView: (view: "month" | "week" | "day") => string;
  nextView: (view: "month" | "week" | "day") => string;
  /** The heading of EventCalendar's all-day row. */
  allDayRow: string;
  /** After an event's name or a date. */
  allDay: string;
  untitledEvent: string;
  eventCount: (count: number) => string;
  moreEvents: (count: string) => string;
  moreEventsOn: (count: number, day: string) => string;
  /** Announces a selected range of days or times. */
  rangeSelected: (range: string) => string;
  timeline: string;
  timelineItem: string;
  previousDates: string;
  nextDates: string;
  itemCount: (count: number) => string;
  milestone: string;
  itemDone: string;
  percentComplete: (percent: string) => string;
  /** `by` is a length of time ("2 days"); undefined when it is late without a due date. */
  late: (by?: string) => string;
  /** The same on the bar itself, where `by` is short ("2d"). */
  lateShort: (by?: string) => string;
  after: (items: string[]) => string;
  dependentsMoved: (count: number) => string;

  /* Tables */
  selectAllRows: string;
  selectRow: string;
  sorted: string;
  columnOptions: string;
  sortAscending: string;
  sortDescending: string;
  rename: string;
  hideColumn: string;
  showHidden: (count: number) => string;

  /* Charts. Summaries are what a screen reader hears for the plot. */
  barChart: string;
  stackedBarChart: string;
  lineChart: string;
  areaChart: string;
  stackedAreaChart: string;
  pieChart: string;
  donutChart: string;
  funnelChart: string;
  scatterChart: string;
  heatmap: string;
  gauge: string;
  noData: string;
  range: (from: string, to: string) => string;
  trend: (direction: "up" | "down" | "flat", values: { from: string; to: string; low: string; high: string }) => string;
  singleValue: (value: string) => string;
  /** StatTile's arrow, before the amount. */
  delta: (direction: "up" | "down" | "flat") => string;
  highlighted: (category: string, label?: string) => string;
  annotationLine: (at: string, label?: string) => string;
  annotationBand: (from: string, to: string, label?: string) => string;
  funnelStep: string;
  ofFirstStep: string;
  fromPreviousStep: string;
  shareOf: (step: string) => string;
  changeFrom: (step: string) => string;
  series: string;
  point: string;
  noPoints: string;
  pointCount: (count: number) => string;
  trendLine: (direction: "up" | "down" | "flat") => string;
  heatmapRow: (row: number) => string;
  heatmapColumn: (column: number) => string;
  heatmapSummary: (values: { from: string; to: string; total: string; highest?: { value: string; label: string } }) => string;
  heatmapEmpty: string;
  /** Heads the cell column of the hidden table. */
  heatmapCell: string;
  less: string;
  more: string;
  heatmapTable: (from?: string, to?: string) => string;
  average: string;
  /** After a percentage in HeatmapTable's tooltip: of 1240 = 670 people. `unit` is the sizeHeader. */
  shareOfSize: (size: string, count: string, unit?: string) => string;

  /* Media */
  audio: string;
  video: string;
  play: string;
  pause: string;
  restart: string;
  seek: string;
  mute: string;
  unmute: string;
  volume: string;
  captions: string;
  playbackSpeed: (rate: number) => string;
  pictureInPicture: string;
  fullScreen: string;
  exitFullScreen: string;
  buffering: string;
  download: string;
  waveform: string;
  marquee: string;
  comparisonPosition: string;
  imageViewer: string;
  previousImage: string;
  nextImage: string;
  carousel: string;
  /** What a screen reader calls the element: "Photos, carousel". */
  carouselRole: string;
  /** The same for each slide. */
  slide: string;
  previousSlide: string;
  nextSlide: string;
  goToSlide: (slide: number) => string;
  /** `last` is above `first` when several slides show at once. */
  slidesShown: (first: number, last: number, total: number) => string;
  startSlideshow: string;
  stopSlideshow: string;
  attachments: string;
  removeAttachment: string;
  retryFile: (file: string) => string;
  uploadingFile: (file: string) => string;
  /** In an attachment's tooltip; percent is undefined while the amount is unknown. */
  uploading: (percent?: number) => string;

  /* Conversation */
  messagePlaceholder: string;
  editMessage: string;
  typing: string;
  send: string;
  composerTools: string;
  dictate: string;
  citation: (title: string) => string;
  citationCount: (count: number) => string;
  copyCode: string;
  /** Names a Markdown checkbox without text. */
  task: string;
  planning: string;
  mailFrom: string;
  mailTo: string;
  mailCc: string;
  mailBcc: string;
  mailSubject: string;
  addCc: string;
  addBcc: string;
  insertVariable: string;
  yes: string;
  no: string;
  other: string;
  continue: string;
  sendAnswers: string;
  reviewAnswers: string;
  reviewAnswersHint: string;
  review: string;
  skipped: string;
  yourAnswer: string;
  answerPlaceholder: string;

  /* TokenEditor */
  tokens: string;
  tokenGroup: (group: "Typography" | "Color" | "Effects" | "Spacing" | "Sizing" | "Borders" | "Motion" | "Other") => string;
  derivedTokens: string;
  derivedToken: (token: string) => string;
  tokenColor: (token: string) => string;
  toggleTheme: string;
};

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const labelled = (text: string, label?: string) => (label ? `${text}: ${label}` : text);
const compactUnits = { minute: "m", hour: "h", day: "d", week: "w", month: "mo", year: "y" };

/** What components say without a LocaleProvider. */
export const englishLabels: Labels = {
  all: "All",
  attach: "Attach",
  back: "Back",
  cancel: "Cancel",
  close: "Close",
  copied: "Copied",
  copy: "Copy",
  countOf: (current, total) => `${current} of ${total}`,
  dismiss: "Dismiss",
  done: "Done",
  edit: "Edit",
  loading: "Loading",
  message: "Message",
  next: "Next",
  noResults: "No results",
  notifications: "Notifications",
  previous: "Previous",
  progress: "Progress",
  remove: "Remove",
  reset: "Reset",
  retry: "Retry",
  save: "Save",
  size: "Size",
  today: "Today",
  value: "Value",
  view: "View",
  yesterday: "Yesterday",

  moreActions: "More",
  confirm: "Confirm",
  typeToConfirm: (word) => `Type ${word} to confirm`,
  contextMenu: "Context menu",
  openNavigation: "Open navigation",
  mainNavigation: "Main",
  expandNavigation: "Expand navigation",
  collapseNavigation: "Collapse navigation",
  resize: "Resize",
  resizePane: (pane) => `Resize ${pane}`,
  minimize: "Minimize",
  maximize: "Maximize",
  newTab: "New tab",
  closeTab: (tab) => `Close ${tab}`,
  unsaved: "unsaved",
  breadcrumbs: "Breadcrumb",
  showMore: (count) => `Show ${count} more`,
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (page) => `Page ${page}`,
  pageOf: (page, count) => `Page ${page} of ${count}`,
  stepOf: (step, total) => `Step ${step} of ${total}`,
  commandPalette: "Command palette",
  commandPlaceholder: "Type a command or search…",
  searchCommands: "Search commands",
  commands: "Commands",
  skip: "Skip",
  expandColumn: (title) => `Expand ${title ?? "column"}`,
  collapseColumn: "Collapse column",
  reorder: (item) => `Reorder ${item}`,
  moveUp: (item) => `Move ${item} up`,
  moveDown: (item) => `Move ${item} down`,
  movedTo: (item, position, total) => `Moved ${item} to position ${position} of ${total}`,

  presence: (presence) => presence,
  moreCount: (count) => `${count} more`,
  activity: "Activity",
  markAllRead: "Mark all as read",
  markRead: "Mark as read",
  markUnread: "Mark as unread",
  filterNotifications: "Filter notifications",
  unreadFilter: "Unread",
  unread: "Unread",
  titleWithUnread: (title, count) => `${title}, ${count} unread`,
  noNotifications: "No notifications yet",
  noNotificationsHint: "Mentions, replies and invites will show up here.",
  noUnread: "No unread notifications",
  noUnreadHint: "You're all caught up.",
  dismissAll: "Dismiss all",
  popular: "Popular",
  currentPlan: "Current plan",
  notIncluded: "Not included:",
  inviteByEmail: "Invite by email",
  inviteHint: "Press Enter after each address.",
  emailPlaceholder: "name@company.com",
  addEmail: (email) => `Add ${email}`,
  invalidEmails: (emails) => `Not a valid email: ${emails}`,
  takenEmails: (emails) => `Already a member or invited: ${emails}`,
  newMemberRole: "Role for new members",
  sendInvite: "Send invite",
  members: "Members",
  you: "You",
  roleFor: (name) => `Role for ${name}`,
  actionsFor: (name) => `Actions for ${name}`,
  removeFromTeam: (team = "the workspace") => `Remove from ${team}`,
  removeMember: (name) => `Remove ${name}?`,
  removeMemberHint: (team = "the workspace") => `They lose access to ${team} right away. You can invite them again later.`,
  pendingInvites: "Pending invites",
  invitedAs: (role) => `Invited as ${role}`,
  invitePending: "Pending",
  resend: "Resend",
  resendInvite: (email) => `Resend invite to ${email}`,
  revoke: "Revoke",
  revokeInvite: (email) => `Revoke invite to ${email}`,

  loadingOptions: "Loading…",
  createOption: (query) => `Create “${query}”`,
  mixed: "Mixed",
  increase: "Increase",
  decrease: "Decrease",
  addStep: (item, step) => `Add ${step === "1" ? "one" : step} ${item}`,
  removeStep: (item, step) => `Remove ${step === "1" ? "one" : step} ${item}`,
  quantityOf: (item) => `Quantity of ${item}`,
  add: "Add",
  quantityIs: (item, quantity) => `${item}: ${quantity}`,
  sliderMinimum: (name) => `${name} minimum`,
  sliderMaximum: (name) => `${name} maximum`,
  showPassword: "Show password",
  passwordStrength: (strength) => ["Weak", "Fair", "Strong"][strength - 1],
  passwordStrengthPrefix: "Password strength:",
  capsLock: "Caps Lock is on",
  verificationCode: "Verification code",
  searchCountries: "Search countries",
  chooseCountry: "Choose a country",
  noCountry: "No country found",
  countryButton: (country, dialCode) => `Country: ${country}, ${dialCode}`,
  colorPicker: "Color picker",
  channelValue: (channel) => `${channel} value`,
  rating: "Rating",
  ratingValue: (value, max) => `${value} out of ${max}`,
  helpful: "Helpful",
  notHelpful: "Not helpful",
  feedback: "Feedback",
  search: "Search…",
  filter: "Filter",
  allFiltersUsed: "All filters are in use",
  removeFilter: (field) => `Remove ${field} filter`,
  filterCount: (count) => plural(count, "filter"),
  anyValue: "any",
  selectedCount: (count) => `${count} selected`,
  clearAll: "Clear all",
  dropToAttach: "Drop to attach",
  dropFiles: "Drop files here",
  dropHint: "or click to browse",
  photo: "Photo",
  icon: "Icon",
  uploadPicture: (name) => `Upload ${name.toLowerCase()}`,
  changePicture: (name) => `Change ${name.toLowerCase()}`,
  choosePicture: (name) => `Choose ${name.toLowerCase()}`,
  cropPicture: (name) => `Crop ${name.toLowerCase()}`,
  cropFailed: "The image could not be cropped. Try another one.",
  cropImage: "Crop image",
  cropImageFailed: "This image can’t be shown. Try a JPEG, PNG or WebP.",
  cropHelp: "Arrow keys move the image, plus and minus zoom.",
  cropResizeHelp: "Shift with the arrow keys resizes the frame.",
  zoom: "Zoom",
  zoomedTo: (zoom) => `Zoom ${zoom}`,
  rotate: "Rotate 90°",
  rotatedTo: (degrees) => `Rotated to ${degrees}°`,
  searchEmoji: "Search emoji",
  emojiResults: "Results",
  frequentEmoji: "Frequently used",
  noEmoji: "No emoji found",
  addReaction: "Add reaction",
  moreEmoji: "More emojis",

  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  previousYears: "Previous years",
  nextYears: "Next years",
  months: "Months",
  years: "Years",
  chooseMonth: (month) => `${month}, choose a month`,
  chooseYear: (year) => `${year}, choose a year`,
  times: "Times",
  chooseTime: "Choose time",
  pickDate: "Pick a date",
  pickDateTime: "Pick a date and time",
  pickDates: "Pick dates",
  openCalendar: "Open calendar",
  startDate: "Start date",
  endDate: "End date",
  dayPlaceholder: "dd",
  monthPlaceholder: "mm",
  yearPlaceholder: "yyyy",
  timePlaceholder: "hh:mm",
  dateUnreadable: (example) => `Enter a date like ${example}`,
  timeMissing: (example) => `Add a time, like ${example}`,
  dateTooEarly: (min) => `Choose ${min} or later`,
  dateTooLate: (max) => `Choose ${max} or earlier`,
  dateUnavailable: "This date is not available",
  startAfterEnd: "The start can't be after the end",
  endBeforeStart: "The end can't be before the start",
  presets: "Presets",
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
  thisYear: "This year",
  compactTime: (value, unit) => (unit === "now" ? "now" : `${value}${compactUnits[unit]}`),
  viewDay: "Day",
  viewWeek: "Week",
  view3Weeks: "3 weeks",
  viewMonth: "Month",
  previousView: (view) => `Previous ${view}`,
  nextView: (view) => `Next ${view}`,
  allDayRow: "All day",
  allDay: "all day",
  untitledEvent: "(No title)",
  eventCount: (count) => plural(count, "event"),
  moreEvents: (count) => `+${count} more`,
  moreEventsOn: (count, day) => `+${count} more on ${day}`,
  rangeSelected: (range) => `${range} selected`,
  timeline: "Timeline",
  timelineItem: "Item",
  previousDates: "Previous dates",
  nextDates: "Next dates",
  itemCount: (count) => plural(count, "item"),
  milestone: "milestone",
  itemDone: "done",
  percentComplete: (percent) => `${percent}% complete`,
  late: (by) => (by ? `${by} late` : "late"),
  lateShort: (by) => (by ? `${by} late` : "Late"),
  after: (items) => `after ${items.join(" and ")}`,
  dependentsMoved: (count) => `${plural(count, "dependent item")} moved`,

  selectAllRows: "Select all rows",
  selectRow: "Select row",
  sorted: "Sorted",
  columnOptions: "Column options",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  rename: "Rename",
  hideColumn: "Hide column",
  showHidden: (count) => `Show ${count} hidden`,

  barChart: "Bar chart",
  stackedBarChart: "Stacked bar chart",
  lineChart: "Line chart",
  areaChart: "Area chart",
  stackedAreaChart: "Stacked area chart",
  pieChart: "Pie chart",
  donutChart: "Donut chart",
  funnelChart: "Funnel chart",
  scatterChart: "Scatter chart",
  heatmap: "Heatmap",
  gauge: "Gauge",
  noData: "No data",
  range: (from, to) => `${from} to ${to}`,
  trend: (direction, { from, to, low, high }) => `${{ up: "Up", down: "Down", flat: "Flat" }[direction]} from ${from} to ${to}, low ${low}, high ${high}`,
  singleValue: (value) => `Value ${value}`,
  delta: (direction) => ({ up: "Up", down: "Down", flat: "No change," })[direction],
  highlighted: (category, label) => labelled(`Highlighted ${category}`, label),
  annotationLine: (at, label) => labelled(`Line at ${at}`, label),
  annotationBand: (from, to, label) => labelled(`Band from ${from} to ${to}`, label),
  funnelStep: "Step",
  ofFirstStep: "Of first step",
  fromPreviousStep: "From previous step",
  shareOf: (step) => `of ${step}`,
  changeFrom: (step) => `from ${step}`,
  series: "Series",
  point: "Point",
  noPoints: "no points",
  pointCount: (count) => plural(count, "point"),
  trendLine: (direction) => `trend ${direction}`,
  heatmapRow: (row) => `Row ${row}`,
  heatmapColumn: (column) => `column ${column}`,
  heatmapSummary: ({ from, to, total, highest }) => `Heatmap, ${from} to ${to}. Total ${total}${highest ? `, highest ${highest.value} on ${highest.label}` : ""}.`,
  heatmapEmpty: "Heatmap with no data.",
  heatmapCell: "label",
  less: "Less",
  more: "More",
  heatmapTable: (from, to) => (from !== undefined ? `Heatmap table, ${from} to ${to}` : "Heatmap table"),
  average: "Average",
  shareOfSize: (size, count, unit) => `of ${size} = ${count}${unit ? ` ${unit.toLowerCase()}` : ""}`,

  audio: "Audio",
  video: "Video",
  play: "Play",
  pause: "Pause",
  restart: "Restart",
  seek: "Seek",
  mute: "Mute",
  unmute: "Unmute",
  volume: "Volume",
  captions: "Captions",
  playbackSpeed: (rate) => `Playback speed ${rate}×`,
  pictureInPicture: "Picture in picture",
  fullScreen: "Full screen",
  exitFullScreen: "Exit full screen",
  buffering: "Buffering",
  download: "Download",
  waveform: "Waveform",
  marquee: "Marquee",
  comparisonPosition: "Comparison position",
  imageViewer: "Image viewer",
  previousImage: "Previous image",
  nextImage: "Next image",
  carousel: "Carousel",
  carouselRole: "carousel",
  slide: "slide",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  goToSlide: (slide) => `Go to slide ${slide}`,
  slidesShown: (first, last, total) => (last > first ? `Slides ${first} to ${last} of ${total}` : `Slide ${first} of ${total}`),
  startSlideshow: "Start automatic slide show",
  stopSlideshow: "Stop automatic slide show",
  attachments: "Attachments",
  removeAttachment: "Remove attachment",
  retryFile: (file) => `Retry ${file}`,
  uploadingFile: (file) => `Uploading ${file}`,
  uploading: (percent) => (percent === undefined ? "uploading" : `uploading ${percent}%`),

  messagePlaceholder: "Message…",
  editMessage: "Edit message",
  typing: "Typing",
  send: "Send",
  composerTools: "Composer tools",
  dictate: "Dictate",
  citation: (title) => `Citation: ${title}`,
  citationCount: (count) => plural(count, "citation"),
  copyCode: "Copy code",
  task: "Task",
  planning: "Planning",
  mailFrom: "From:",
  mailTo: "To:",
  mailCc: "Cc:",
  mailBcc: "Bcc:",
  mailSubject: "Subject:",
  addCc: "Cc",
  addBcc: "Bcc",
  insertVariable: "Insert variable",
  yes: "Yes",
  no: "No",
  other: "Other",
  continue: "Continue",
  sendAnswers: "Send answers",
  reviewAnswers: "Review your answers",
  reviewAnswersHint: "Edit anything before sending.",
  review: "Review",
  skipped: "Skipped",
  yourAnswer: "Your answer",
  answerPlaceholder: "Type your answer",

  tokens: "Tokens",
  tokenGroup: (group) => group,
  derivedTokens: "Derived",
  derivedToken: (token) => `${token} (derived)`,
  tokenColor: (token) => `${token} color`,
  toggleTheme: "Toggle theme",
};
