import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../dist/extension/',import.meta.url);const manifest=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'));
test('minimal MV3 permissions and no settings override',()=>{assert.equal(manifest.manifest_version,3);assert.deepEqual(manifest.permissions.sort(),['search','storage']);for(const key of ['host_permissions','content_scripts','chrome_settings_overrides','chrome_url_overrides'])assert.ok(!(key in manifest));});
test('all declared runtime assets exist',()=>{for(const p of [manifest.background.service_worker,manifest.action.default_popup,manifest.options_ui.page,...Object.values(manifest.icons)])assert.ok(existsSync(new URL(p,root)),p);});
