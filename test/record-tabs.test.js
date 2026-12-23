import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyPractice, recordAnswer, practiceAfterAnswer, parsePractice, reviewQueue } from '../dist/src/model.js';

test('only this answer is added to the latest record, including after reset or import', () => {
  const quiz = {elements: [6]};
  const first = recordAnswer(emptyPractice(), quiz, false);
  const next = practiceAfterAnswer(JSON.stringify(first), quiz, true);
  assert.equal(next.answered, 2);
  assert.deepEqual(next.entries, [{z: 6, errors: 1, reviews: 1}]);
  assert.equal(practiceAfterAnswer(null, quiz, true).answered, 1);
  assert.throws(() => practiceAfterAnswer('bad record', quiz, true));
});

test('a new mistake needs a later correct answer, including after export and at the counter cap', () => {
  const old = {version:1,answered:8,correct:5,entries:[{z:6,errors:1,reviews:5},{z:8,errors:2,reviews:0}]};
  assert.deepEqual(reviewQueue(old),[8]);
  const wrong=recordAnswer(old,{elements:[6,6]},false);
  assert.deepEqual(new Set(reviewQueue(parsePractice(JSON.stringify(wrong)))),new Set([6,8]));
  const next=practiceAfterAnswer(JSON.stringify(wrong),{elements:[6]},true);
  assert.deepEqual(reviewQueue(next),[8]);
  assert.deepEqual(next.entries[0],{z:6,errors:2,reviews:6});
  const capped={...old,entries:[{z:6,errors:10000,reviews:10000}]};
  assert.deepEqual(reviewQueue(recordAnswer(capped,{elements:[6]},false)),[6]);
  for (const due of [null, [6,6], [9], [0], ["6"], {}]) {
    assert.equal(parsePractice(JSON.stringify({...old,due})),null);
  }
});
