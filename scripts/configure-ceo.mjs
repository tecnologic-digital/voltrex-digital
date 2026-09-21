#!/usr/bin/env node
import {randomBytes,pbkdf2Sync} from 'node:crypto';
import {writeFileSync,existsSync} from 'node:fs';
// Solo instala el CEO inicial; nunca modifica una cuenta ya existente en D1.
if(existsSync('.dev.vars')){console.error('Ya existe .dev.vars. Consérvalo. Cambia la contraseña desde /admin/seguridad.');process.exit(1);}
const password='Zx!'+randomBytes(18).toString('base64url');
const salt=randomBytes(16).toString('hex');
const hash='pbkdf2-sha256$100000$'+salt+'$'+pbkdf2Sync(password,Buffer.from(salt,'hex'),100000,32,'sha256').toString('hex');
writeFileSync('.dev.vars',`CEO_USERNAME=ceo\nCEO_PASSWORD_HASH="${hash}"\n`,{mode:0o600});
console.log('Usuario: ceo\nContraseña temporal: '+password+'\nAcceso local: /admin/login\nGuarda la contraseña en tu gestor. Se solicitará cambiarla al entrar.\nNo publiques .dev.vars ni lo incluyas en un ZIP.');
