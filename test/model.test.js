import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS,DATASET } from '../dist/src/elements.js';
import { searchElements,position,electronCount,generateQuiz,parsePractice,emptyPractice,recordAnswer,QUESTION_TYPES } from '../dist/src/model.js';
test('table search prioritizes exact numbers, symbols and names before partial matches', () => {
  for (const element of ELEMENTS) {
    for (const term of [String(element.z), element.symbol, element.symbol.toLowerCase(), element.name, element.english, element.alias].filter(Boolean)) {
      assert.deepEqual(searchElements(term).map(match => match.z), [element.z], term);
    }
  }
  assert.deepEqual(searchElements(' 08 ').map(match => match.name), ['산소']);
  assert.deepEqual(searchElements('oxy').map(match => match.z), [8]);
  assert.deepEqual(searchElements('산소').map(match => match.z), [8]);
  assert.equal(searchElements('').length, 118);
  for (const term of ['0', '119', '없는 원소']) assert.deepEqual(searchElements(term), []);
});

test('118 elements have unique positions, complete electron counts and real nullable facts',()=>{assert.equal(ELEMENTS.length,118);const locations=new Set();for(const [i,e] of ELEMENTS.entries()){assert.equal(e.z,i+1);assert.equal(electronCount(e.configuration),e.z,`${e.symbol} electrons`);const p=position(e),key=`${p.row}:${p.column}`;assert(!locations.has(key));locations.add(key);assert(p.row>=1&&p.row<=10&&p.column>=1&&p.column<=18);assert(e.name&&e.symbol&&e.family);assert(e.mass===null||typeof e.mass==='string');}assert.equal(ELEMENTS[117].photos.length,0);assert.equal(ELEMENTS[117].mass,null);});
test('current CIAAW revisions are distinct from PubChem rounded isotope masses',()=>{assert.equal(ELEMENTS[39].mass,'91.222(3)');assert.equal(ELEMENTS[63].mass,'157.249(2)');assert.equal(ELEMENTS[70].mass,'174.96669(5)');assert(ELEMENTS[0].mass.startsWith('['));});
test('every seed and level produces four unambiguous options with stable answers',()=>{const types=new Set();for(let seed=0;seed<300;seed++)for(let level=1;level<=4;level++){const q=generateQuiz({seed,level,count:30});assert.deepEqual(q,generateQuiz({seed,level,count:30}));for(const x of q){assert.equal(new Set(x.options).size,4);assert(x.answer>=0&&x.answer<4);assert(x.explanation.length>20);assert(x.elements.every(z=>z>=1&&z<=118));types.add(x.type);}}assert.deepEqual([...types].sort(),QUESTION_TYPES.map(t=>t.id).sort());});
test('review questions target the requested elements including synthetic/f-block cases',()=>{for(const z of [1,26,57,92,118]){for(let level=1;level<=4;level++){const questions=generateQuiz({seed:100,level,review:[z]});assert(questions.length);assert(questions.every(q=>q.elements.includes(z)));}}});
test('quiz configuration bounds and unavailable category are explicit',()=>{assert.throws(()=>generateQuiz({seed:1,level:9}));assert.throws(()=>generateQuiz({seed:1,count:100}));assert.deepEqual(generateQuiz({seed:1,level:1,category:'electrons'}),[]);});
test('local records reject malformed, oversized, duplicated and misleading counters',()=>{for(const p of [null,'{','x'.repeat(40001),JSON.stringify({version:3}),JSON.stringify({...emptyPractice(),answered:1,correct:2}),JSON.stringify({...emptyPractice(),entries:[{z:1,errors:0,reviews:0},{z:1,errors:0,reviews:0}]}),JSON.stringify({...emptyPractice(),entries:[{z:119,errors:1,reviews:0}]})])assert.equal(parsePractice(p),null);const p=recordAnswer(emptyPractice(),{elements:[26,26]},false);assert.equal(p.entries.length,1);assert.equal(p.answered,1);assert.equal(p.correct,0);assert.deepEqual(parsePractice(JSON.stringify(p)),p);});
test('crystals are pure-element sourced cells, not invented atom positions',()=>{for(const e of ELEMENTS)for(const c of e.crystals){assert(new RegExp(`^-${e.symbol}\\d*-$`).test(c.formula.replace(/\s/g,'')));assert([c.a,c.b,c.c,c.alpha,c.beta,c.gamma].every(v=>v>0));assert(c.authors&&c.title&&c.url.startsWith('https://cod.psdi.ac.uk/'));assert(!/theoretical|errors|retracted/i.test(c.flags));}assert(DATASET.crystalCount>=70);});
