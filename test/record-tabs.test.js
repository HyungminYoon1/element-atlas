import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyPractice, recordAnswer, practiceAfterAnswer } from '../dist/src/model.js';

test('only this answer is added to the latest record, including after reset or import', () => {
  const quiz = {elements: [6]};
  const first = recordAnswer(emptyPractice(), quiz, false);
  const next = practiceAfterAnswer(JSON.stringify(first), quiz, true);
  assert.equal(next.answered, 2);
  assert.deepEqual(next.entries, [{z: 6, errors: 1, reviews: 1}]);
  assert.equal(practiceAfterAnswer(null, quiz, true).answered, 1);
  assert.throws(() => practiceAfterAnswer('bad record', quiz, true));
});
