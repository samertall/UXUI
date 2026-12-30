import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('50 unique case study pages and distinct source links',()=>{const rows=fs.readFileSync('projects.tsv','utf8').trim().split('\n').map(x=>x.split('|'));assert.equal(rows.length,50);assert.equal(new Set(rows.map(x=>x[0])).size,50);assert.equal(new Set(rows.map(x=>x[3])).size,50);for(const r of rows){const html=fs.readFileSync('dist/case/'+r[0]+'.html','utf8');assert.ok(html.includes('https://www.behance.net/gallery/'+r[3]));assert.ok(html.includes('Design critique'));assert.ok(html.includes('Curated by <strong>Samer Tallauze</strong>'));assert.ok(!html.includes('Artwork by '));assert.ok(!html.includes('class="source-note"'));assert.ok(!html.includes('Full credits'));assert.ok(!html.includes('View the source and complete credits'));assert.ok(html.includes('id="theme-toggle"'));assert.ok(!html.includes('SamerTall'));assert.ok(html.includes('Why study it'))}assert.equal(fs.readdirSync('dist/case').length,50)});
test('landing page includes all cards and search',()=>{const html=fs.readFileSync('dist/index.html','utf8');assert.equal((html.match(/data-card data-slug=/g)||[]).length,50);assert.ok(html.includes('id="search"'));assert.ok(html.includes('data-saved-nav'));assert.ok(html.includes('id="theme-toggle"'));assert.ok(html.includes('data-theme="dark"'));assert.ok(!html.includes('SamerTall'))});
test('Arabic localization is complete across the archive',()=>{
 const en=fs.readFileSync('projects.tsv','utf8').trim().split('\n').map(x=>x.split('|'));
 const ar=fs.readFileSync('projects-ar.tsv','utf8').trim().split('\n').map(x=>x.split('|'));
 assert.equal(ar.length,en.length);
 const local=JSON.parse(fs.readFileSync('dist/translations.js','utf8').trim().replace(/^window\.UXUIArabic=/,'').replace(/;$/,''));
 for(const [i,r] of en.entries()){
  const a=ar[i];assert.equal(a[0],r[0]);assert.equal(a.length,6);
  assert.equal(local.strings[r[5]],a[3]);assert.equal(local.strings[r[6]],a[4]);assert.equal(local.strings[r[7]],a[5]);
  assert.ok(local.search[r[0]].includes(a[2]));
  const html=fs.readFileSync('dist/case/'+r[0]+'.html','utf8');
  assert.ok(html.includes('id="lang-toggle"'));assert.ok(html.includes('Cairo:wght@'));assert.ok(html.includes('/i18n.js?v=ar1'));
 }
 for(const file of ['index.html','404.html'])assert.ok(fs.readFileSync('dist/'+file,'utf8').includes('id="lang-toggle"'));
});
