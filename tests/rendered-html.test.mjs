import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
test('Las rutas de cliente no exponen secretos de servidor',async()=>{const manifest=await readFile('dist/server/vinext-server.json','utf8');assert.ok(manifest);const {readdir}=await import('node:fs/promises');for(const f of await readdir('dist/client/assets'))if(f.endsWith('.js')){const s=await readFile('dist/client/assets/'+f,'utf8');assert.ok(!s.includes('CEO_PASSWORD_HASH'),f);assert.ok(!s.includes('pending_totp'),f);assert.ok(!s.includes('pbkdf2-sha256$100000$'),f);}});
