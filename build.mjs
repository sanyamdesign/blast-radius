import fs from 'fs';fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*DATA*/',()=>fs.readFileSync('data.json','utf8')));
