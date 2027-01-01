// Makes public/map/world-v1.svg and src/data/map-points.json. Needs: npm i world-atlas topojson-client topojson-simplify d3-geo (outside the repo). Map data: Natural Earth, public domain.
const fs=require('fs'),t=require('topojson-client'),{presimplify,simplify}=require('topojson-simplify');
(async()=>{const g=await import('d3-geo');const R='/home/claude/all-pack-website/';
const src=fs.readFileSync(R+'src/data/countries.ts','utf8');const top=eval(src.match(/COUNTRIES_TOP = (\[.*?\])/)[1]);const rest=src.match(/COUNTRIES = '([^']*)'/)[1].split(',');
const names=[...new Set([...top,...rest])].filter(n=>n!=='Other');
const C=require('world-atlas/countries-50m.json'),L=simplify(presimplify(require('world-atlas/land-50m.json')),.045);
const W=1200,H=560;const fit={type:'Feature',geometry:{type:'MultiPoint',coordinates:[[-168,0],[179,0],[0,80],[0,-54]]}};
const P=g.geoNaturalEarth1().rotate([-11,0]).fitExtent([[6,6],[W-6,H-6]],fit).precision(.3);
const land=t.feature(L,L.objects.land).features[0];const polys=land.geometry.coordinates.filter(p=>{const f={type:'Polygon',coordinates:[p[0]]};const b=g.geoBounds(f);return b[1][1]>-58&&g.geoArea(f)*6371**2>9000}).map(p=>[p[0],...p.slice(1).filter(h=>g.geoArea({type:'Polygon',coordinates:[h.slice().reverse()]})*6371**2>20000)]);
const d=g.geoPath(P).digits(1)({type:'MultiPolygon',coordinates:polys});
fs.mkdirSync(R+'public/map',{recursive:true});fs.writeFileSync(R+'public/map/world-v1.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path fill="#0A1433" d="${d}"/></svg>`);
const alias={'United States':'United States of America','Czechia':'Czechia','Bosnia and Herzegovina':'Bosnia and Herz.','Dominican Republic':'Dominican Rep.','Ivory Coast':"Côte d'Ivoire",'North Macedonia':'Macedonia'};
const by={};for(const f of t.feature(C,C.objects.countries).features)by[f.properties.name]=f;
const fix={'United States':[-97,39],'Canada':[-106,55],'Norway':[9.5,61.5],'Hong Kong':[114.17,22.3],'Singapore':[103.8,1.35],'Maldives':[73.5,4.2],'Malta':[14.4,35.9],'Mauritius':[57.55,-20.3],'Bahrain':[50.55,26.05],'Barbados':[-59.55,13.2],'Malaysia':[102,4],'Croatia':[16,45.5]};
const out=[];for(const n of names){let c=fix[n];if(!c){const f=by[alias[n]||n];if(!f){console.log('missing',n);continue}const ps=f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;const big=ps.map(p=>({type:'Polygon',coordinates:p})).sort((a,b)=>g.geoArea(b)-g.geoArea(a))[0];c=g.geoCentroid(big)}const[x,y]=P(c);out.push([n,+x.toFixed(1),+y.toFixed(1)])}
fs.writeFileSync(R+'src/data/map-points.json',JSON.stringify(out));console.log(out.length,'points',(fs.statSync(R+'public/map/world-v1.svg').size/1024|0)+' KB')})()
