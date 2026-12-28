// node --test api/
import test from 'node:test';
import assert from 'node:assert/strict';
import { validar } from './worker.js';
const ok = { nombre: ' Ana ', whatsapp: '+506 8888 8888', correo: 'ana@example.com', pais: 'Costa Rica', modalidad: 'online', experiencia: 'desde cero' };
test('accepts a beginner and trims', () => assert.deepEqual(validar(ok), { ...ok, nombre: 'Ana', tecnicas: '' }));
test('experience requires a technique', () => {
  assert.equal(validar({ ...ok, experiencia: 'con experiencia' }), null);
  assert.equal(validar({ ...ok, experiencia: 'con experiencia', tecnicas: 'Microblading' }).tecnicas, 'Microblading');
});
test('rejects bad input', () => {
  for (const malo of [null, {}, { ...ok, nombre: ' ' }, { ...ok, nombre: 7 }, { ...ok, whatsapp: '1234' }, { ...ok, correo: 'ana' }, { ...ok, modalidad: 'x' }, { ...ok, pais: 'a'.repeat(61) }])
    assert.equal(validar(malo), null);
});
