// Reads Blade's code and writes data.json: what each corner radius change touches.
import ts from 'typescript'; import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const repo=process.argv[2], rel='packages/blade/src/components', root=path.join(repo,rel);
const sha=execFileSync('git',['-C',repo,'rev-parse','HEAD']).toString().trim();
const TOKEN='small';
const TARGETS={
 Button:{file:'Button/BaseButton/buttonTokens.ts',map:'buttonBorderRadius',tags:/^(Base)?Button$/},
 Input:{file:'Input/BaseInput/baseInputTokens.ts',map:'baseInputBorderRadius',tags:/Input$/},
 Chip:{file:'Chip/chipTokens.ts',map:'chipBorderRadiusTokens',tags:/^Chip$/}};
const files=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
 if(e.isDirectory()){if(!/^(__tests__|_decisions|docs)$/.test(e.name))w(p)}
 else if(/\.tsx?$/.test(e.name)&&!/stories|\.test\.|Docs\.tsx|\.d\.ts/i.test(e.name))files.push(p)}})(root);
const comp=f=>path.relative(root,f).split(path.sep)[0];
const folderOf=(spec,f)=>spec.startsWith('~components/')?spec.split('/')[1]:spec.startsWith('.')?comp(path.resolve(path.dirname(f),spec)):null;
const shared={},rendered={Button:{},Input:{},Chip:{}},maps={};
const put=(o,f,line)=>{const a=(o[comp(f)]??=[]);const r=path.relative(root,f)+'#L'+line;if(!a.includes(r))a.push(r)};
const isR=n=>/radius|radii/i.test(n||'');
const imports=[],usesToken=new Set();
for(const f of files){const sf=ts.createSourceFile(f,fs.readFileSync(f,'utf8'),ts.ScriptTarget.Latest,true,f.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const ln=n=>sf.getLineAndCharacterOfPosition(n.getStart()).line+1, from={};
 for(const s of sf.statements)if(ts.isImportDeclaration(s)&&s.importClause&&!s.importClause.isTypeOnly){const d=folderOf(s.moduleSpecifier.text,f),c=s.importClause;
  if(c.name)from[c.name.text]=d;
  if(c.namedBindings&&ts.isNamedImports(c.namedBindings))for(const e of c.namedBindings.elements){from[e.name.text]=d;
   if(isR(e.name.text)&&d&&d!==comp(f))imports.push({f,line:ln(e),name:(e.propertyName??e.name).text,d})}}
 const inR=n=>{for(let p=n.parent,i=0;p&&i<9;p=p.parent,i++){
  if(ts.isTypeNode(p)||ts.isBlock(p)||ts.isJsxElement(p))return false;
  if(ts.isCallExpression(p)&&!/makeBorderSize|makeSpace|getIn/.test(p.expression.getText()))return false;
  if(ts.isElementAccessExpression(p)&&p.argumentExpression===n)return false;
  if(ts.isBinaryExpression(p)&&/===|!==/.test(p.operatorToken.getText()))return false;
  if((ts.isPropertyAssignment(p)||ts.isJsxAttribute(p)||ts.isVariableDeclaration(p))&&isR(p.name.getText()))return true}return false};
 (function v(n){
  if(ts.isPropertyAccessExpression(n)&&/border\.radius$/.test(n.expression.getText())&&n.name.text===TOKEN)put(shared,f,ln(n));
  if(ts.isElementAccessExpression(n)&&/border\.radius$/.test(n.expression.getText())&&ts.isStringLiteral(n.argumentExpression)&&n.argumentExpression.text===TOKEN)put(shared,f,ln(n));
  if(ts.isStringLiteral(n)&&(n.text==='border.radius.'+TOKEN||(n.text===TOKEN&&inR(n))))put(shared,f,ln(n));
  if(ts.isVariableDeclaration(n)&&isR(n.name.getText())&&n.initializer&&new RegExp("['\"]"+TOKEN+"['\"]").test(n.initializer.getText()))usesToken.add(comp(f)+'/'+n.name.getText());
  if(ts.isVariableDeclaration(n))for(const[k,t]of Object.entries(TARGETS))if(path.relative(root,f)===t.file&&n.name.getText()===t.map){
   let o=n.initializer;while(o&&!ts.isObjectLiteralExpression(o))o=o.expression;
   maps[k]={file:rel+'/'+t.file,line:ln(n),sizes:o.properties.map(p=>[p.name.getText(),p.initializer.text])}}
  if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)){const t=n.tagName.getText();
   for(const[k,g]of Object.entries(TARGETS))if(g.tags.test(t)&&from[t]===k&&comp(f)!==k&&!/\b_?borderRadius=/.test(n.attributes.getText()))put(rendered[k],f,ln(n))}
  ts.forEachChild(n,v)})(sf)}
const linked={},own=new Set(Object.keys(shared));for(const i of imports){for(const[k,t]of Object.entries(TARGETS))if(i.name===t.map&&i.d===k)put(linked[k]??={},i.f,i.line);if(usesToken.has(i.d+'/'+i.name)&&!own.has(comp(i.f)))put(shared,i.f,i.line)}
// Brand colour: every place that names the primary colour. Button builds the name in code, so it is added by hand.
const brand={};for(const f of files)fs.readFileSync(f,'utf8').split('\n').forEach((t,i)=>{if(/(interactive|surface)\.(background|border|text|icon)\.(primary|onPrimary)\b/.test(t))put(brand,f,i+1)});
{const f=path.join(root,'Button/BaseButton/BaseButton.tsx'),i=fs.readFileSync(f,'utf8').split('\n').findIndex(t=>/color = 'primary'/.test(t));if(i<0)throw new Error('Button no longer defaults to primary');put(brand,f,i+1)}
const src=fs.readFileSync(path.join(repo,'packages/blade/src/tokens/global/border.ts'),'utf8');
const scale=[...src.slice(src.indexOf('export const border')).matchAll(/^    '?(\w+)'?: (\d+),/gm)].map(m=>[m[1],+m[2]]).filter(([k],i,a)=>a.findIndex(x=>x[0]===k)===i&&/small|medium|large/.test(k));
const tokenLine=src.split('\n').findIndex((l,i,a)=>/^    small: 8,/.test(l))+1;
const direct={};for(const k in rendered)direct[k]={...(linked[k]||{}),...Object.fromEntries(Object.entries(rendered[k]))};
const out={sha,rel,files:files.length,...(()=>{const all=[...new Set(files.map(comp))].filter(c=>!/\./.test(c)).sort();return{folders:all.length,all}})(),scale,token:{name:TOKEN,file:'packages/blade/src/tokens/global/border.ts',line:tokenLine},maps,shared,direct,brand};
fs.writeFileSync('data.json',JSON.stringify(out));
console.log(scale,tokenLine,JSON.stringify(maps),'shared',Object.keys(shared).length,Object.keys(shared).join(' '));
console.log('brand',Object.keys(brand).length,Object.keys(brand).filter(x=>!direct||/\./.test(x)));for(const k in direct)console.log(k,Object.keys(direct[k]).length,Object.keys(direct[k]).join(' '));
