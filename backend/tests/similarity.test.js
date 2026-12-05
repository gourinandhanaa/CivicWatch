const { similarity, isSameIssue } = require('../utils/similarity');

const base = {
  title: 'Leaking water pipe',
  description: 'There is a leaking pipe near Block A.',
  location: 'Block A, Street 2'
};

test('identical reports match', () => {
  expect(isSameIssue(base, { ...base })).toBe(true);
});

test('case, punctuation and spacing differences still match', () => {
  expect(
    isSameIssue(base, { ...base, title: ' leaking  WATER pipe!! ', location: 'block a street 2' })
  ).toBe(true);
});

test('reworded report with the same key words matches', () => {
  expect(
    isSameIssue(base, {
      title: 'Water pipe leaking',
      description: 'Leaking pipe near Block A',
      location: 'Block A Street 2'
    })
  ).toBe(true);
});

test('different problems do not match', () => {
  expect(
    isSameIssue(base, {
      title: 'Street light not working',
      description: 'Light in front of the park is off.',
      location: 'Green Park Avenue'
    })
  ).toBe(false);
});

test('similarity of empty text is 0', () => {
  expect(similarity('', 'abc def')).toBe(0);
});
