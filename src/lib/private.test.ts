import { describe, expect, it } from 'vitest';
import { blanks, hideNames, showNames } from './private';
const names = { Student: 'Riya Sharma', Teacher: 'Dr. Anita Singh', School: 'Green Valley School', Class: '10 B' };
describe('names stay on the phone', () => {
  it('hides full and partial names in any case', () => {
    expect(hideNames('RIYA was late. Riya  Sharma’s copy is missing. - Dr. Anita Singh, Green Valley School', names))
      .toBe('[Student] was late. [Student]’s copy is missing. - [Teacher], [School]');
  });
  it('leaves longer words and existing placeholders alone', () => {
    expect(hideNames('Riyaz met [Student]', names)).toBe('Riyaz met [Student]');
    expect(hideNames('[Student] and student', { Student: 'Student' })).toBe('[Student] and [Student]');
  });
  it('handles non-English names and regex characters', () => {
    expect(hideNames('रिया आज अनुपस्थित', { Student: 'रिया' })).toBe('[Student] आज अनुपस्थित');
    expect(hideNames('A(B) School called', { School: 'A(B) School' })).toBe('[School] called');
  });
  it('does not touch text when no names are set', () => expect(hideNames('Hello', {})).toBe('Hello'));
  it('puts names back and keeps ones it does not know', () => {
    expect(showNames('Dear Parent of [Student], [Class]\n[Designation]', names)).toBe('Dear Parent of Riya Sharma, 10 B\n[Designation]');
  });
  it('finds each blank once', () => expect(blanks('On [date] at [time], [date]')).toEqual(['[date]', '[time]']));
});
