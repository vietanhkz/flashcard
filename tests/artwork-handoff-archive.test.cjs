'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

function readZipEntries(buffer) {
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  assert.notEqual(eocd, -1, 'valid ZIP end record');
  const count = buffer.readUInt16LE(eocd + 10);
  let cursor = buffer.readUInt32LE(eocd + 16);
  const entries = [];
  for (let i = 0; i < count; i++) {
    assert.equal(buffer.readUInt32LE(cursor), 0x02014b50);
    const method = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const nameLength = buffer.readUInt16LE(cursor + 28);
    const extraLength = buffer.readUInt16LE(cursor + 30);
    const commentLength = buffer.readUInt16LE(cursor + 32);
    const localOffset = buffer.readUInt32LE(cursor + 42);
    const name = buffer.toString('utf8', cursor + 46, cursor + 46 + nameLength);
    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = buffer.subarray(dataOffset, dataOffset + compressedSize);
    const data = method === 0 ? compressed : method === 8 ? zlib.inflateRawSync(compressed) : null;
    entries.push({ name, data });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

test('uploaded handoff is reference-only, not a production batch', () => {
  const archivePath = path.join(__dirname, '..', 'ReMind_4.0_artwork_handoff.zip');
  assert.ok(fs.existsSync(archivePath), 'handoff ZIP exists on artwork branch');
  const entries = readZipEntries(fs.readFileSync(archivePath));
  assert.deepEqual(entries.map(x => x.name).sort(), ['README.md', 'references/arena/slime-dung-nham-concept.png']);
  const readme = entries.find(x => x.name === 'README.md');
  assert.ok(readme && readme.data, 'README is readable');
  assert.match(readme.data.toString('utf8'), /concept|reference/i);
  assert.equal(entries.filter(x => /\.(psd|kra|ora|spine|skel)$/i.test(x.name)).length, 0, 'no layered or rigged source files');
  assert.equal(entries.filter(x => /\.(png|webp)$/i.test(x.name)).length, 1, 'one concept image is not the 35-object runtime set');
});
