const APIFeatures = require('../utils/apiFeatures');

// Minimal stand-in for a Mongoose query that records what was passed to find()
const fakeQuery = () => ({
  calls: [],
  find(arg) {
    this.calls.push(arg);
    return this;
  }
});

const filterFor = (qs) => {
  const q = fakeQuery();
  new APIFeatures(q, qs).filter();
  return q.calls[0];
};

test('exact match on whitelisted field', () => {
  expect(filterFor({ status: 'Pending' })).toEqual({ status: 'Pending' });
});

test('comparison operators are supported and converted', () => {
  expect(filterFor({ severity: { gte: '3' } })).toEqual({ severity: { $gte: 3 } });
});

test('unknown fields and operators are dropped (no NoSQL injection)', () => {
  expect(
    filterFor({ password: 'x', status: { $ne: 'a' }, severity: { where: '1' } })
  ).toEqual({});
});

test('keyword search escapes regex characters', () => {
  const q = fakeQuery();
  new APIFeatures(q, { keyword: '.*' }).search();
  expect(q.calls[0].$or[0].title.$regex).toBe('\\.\\*');
});
