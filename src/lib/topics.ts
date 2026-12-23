export type Audience = 'Parents' | 'One parent' | 'Students' | 'Principal' | 'Staff';
export type Format = 'WhatsApp' | 'Notice' | 'Letter';
export type Tone = 'Formal' | 'Warm' | 'Firm';
export type FieldDef = { key: string; label: string; type?: 'date' | 'time'; hint?: string };
export type Topic = { id: string; title: string; group: 'Parents' | 'Students' | 'School'; audience: Audience; format: Format; tone: Tone; student?: boolean; fields: FieldDef[] };

const date = (label = 'Date', key = 'date'): FieldDef => ({ key, label, type: 'date' });
const time: FieldDef = { key: 'time', label: 'Time', type: 'time' };
const t = (id: string, title: string, group: Topic['group'], audience: Audience, format: Format, tone: Tone, fields: FieldDef[], student = false): Topic => ({ id, title, group, audience, format, tone, fields, student });

export const TOPICS: Topic[] = [
  t('ptm', 'Parent-teacher meeting', 'Parents', 'Parents', 'WhatsApp', 'Formal', [date(), time, { key: 'venue', label: 'Venue' }]),
  t('absent', 'Absence', 'Parents', 'One parent', 'WhatsApp', 'Formal', [date('Absent from', 'from'), date('Absent until', 'to')], true),
  t('homework', 'Homework not done', 'Parents', 'One parent', 'WhatsApp', 'Formal', [{ key: 'work', label: 'Which work', hint: 'Exercise 4.2, Quadratic Equations' }, date('Submit by', 'due')], true),
  t('marks', 'Low marks', 'Parents', 'One parent', 'WhatsApp', 'Warm', [{ key: 'test', label: 'Test', hint: 'Unit Test 2' }, { key: 'marks', label: 'Marks', hint: '11 out of 40' }, { key: 'weak', label: 'Topics to work on', hint: 'Trigonometry' }], true),
  t('praise', 'Good work', 'Parents', 'One parent', 'WhatsApp', 'Warm', [{ key: 'for', label: 'What for', hint: 'Full marks in the surprise test' }], true),
  t('conduct', 'Behaviour in class', 'Parents', 'One parent', 'WhatsApp', 'Formal', [{ key: 'what', label: 'What happened' }, date()], true),
  t('fees', 'Fee reminder', 'Parents', 'Parents', 'WhatsApp', 'Formal', [{ key: 'period', label: 'Fee for', hint: 'January to March' }, date('Last date', 'due')]),
  t('test', 'Test or exam', 'Students', 'Students', 'Notice', 'Formal', [{ key: 'test', label: 'Test', hint: 'Unit Test 3' }, date(), time, { key: 'syllabus', label: 'Syllabus', hint: 'Chapters 4 to 6' }]),
  t('copies', 'Submit copies', 'Students', 'Students', 'Notice', 'Firm', [{ key: 'what', label: 'What to submit', hint: 'Maths homework copy' }, date('Last date', 'due')]),
  t('extra', 'Extra class', 'Students', 'Students', 'Notice', 'Formal', [date(), time, { key: 'topic', label: 'Chapter or topic' }]),
  t('holiday', 'Holiday', 'Students', 'Parents', 'Notice', 'Formal', [date(), { key: 'reason', label: 'Reason' }, date('School reopens', 'reopen')]),
  t('leave', 'Leave application', 'School', 'Principal', 'Letter', 'Formal', [date('From', 'from'), date('To', 'to'), { key: 'reason', label: 'Reason' }]),
  t('request', 'Request to principal', 'School', 'Principal', 'Letter', 'Formal', [{ key: 'need', label: 'What you need' }, { key: 'why', label: 'Why' }]),
  t('staff', 'Message to colleagues', 'School', 'Staff', 'WhatsApp', 'Formal', [{ key: 'about', label: 'What about' }, date()]),
];
export const OTHER = t('other', 'Something else', 'School', 'Parents', 'WhatsApp', 'Formal', []);
export const topicById = (id: string | undefined) => TOPICS.find((x) => x.id === id) ?? OTHER;
