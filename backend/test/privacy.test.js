// Liste gizliliği testleri. appstore.test.js gibi yalnızca boş bir yerel deneme veritabanında çalışır:
//   DB_HOST=127.0.0.1 DB_USER=... DB_PASSWORD=... DB_NAME=gozbebegim_test node test/privacy.test.js
const {spawn}=require('child_process'), path=require('path');
const mysql=require('mysql2/promise');
const {DB_HOST,DB_PORT,DB_USER,DB_PASSWORD,DB_NAME}=process.env;
if(!['127.0.0.1','localhost'].includes(DB_HOST)||!/test$/.test(DB_NAME||'')){console.error('DB_HOST yerel olmalı, DB_NAME "test" ile bitmeli.');process.exit(1)}
const PORT=5056, B=`http://127.0.0.1:${PORT}`;
// dotenv tanımlı adların üzerine yazmaz: gerçek veritabanı, depolama ve e-posta ayarları boş verilir
const BLANK=Object.fromEntries(['MYSQL_URL','DATABASE_URL','MYSQLHOST','MYSQLPORT','MYSQLUSER','MYSQLPASSWORD','MYSQLDATABASE','DB_SSL',
 'R2_ENDPOINT','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY','R2_REGION','R2_BUCKET_NAME','R2_PUBLIC_URL','R2_BACKUP_BUCKET',
 'AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','AWS_REGION','AWS_S3_BUCKET','ENABLE_AWS_EMAIL_FORWARDER','GEMINI_API_KEY','MONEY_GIFTS_ENABLED','RESEND_API_KEY','RESEND_FROM_EMAIL','CONTACT_NOTIFY_EMAIL'].map(n=>[n,'']));
const server=spawn(process.execPath,[path.join(__dirname,'..','server.js')],{env:{...BLANK,PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,PORT,DB_HOST,DB_PORT:DB_PORT||'3306',DB_USER:DB_USER||'',DB_PASSWORD:DB_PASSWORD||'',DB_NAME},stdio:['ignore','pipe','pipe']});
let log=''; server.stdout.on('data',d=>log+=d); server.stderr.on('data',d=>log+=d);
let bad=0; const ok=(n,c,x)=>{ if(!c) bad++; console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x)); };
const call=async(m,p,b,{t,code,ip}={})=>{const r=await fetch(B+p,{method:m,headers:{'Content-Type':'application/json','X-Real-IP':ip||'10.0.0.1',...(t?{Authorization:'Bearer '+t}:{}),...(code?{'X-Guest-Code':code}:{})},body:b?JSON.stringify(b):undefined});const x=await r.text();let j;try{j=JSON.parse(x)}catch{j=x}return{s:r.status,j,x}};
(async()=>{
 for(let i=0;!log.includes('tables ready');i++){if(i>100||server.exitCode!==null)throw new Error('Sunucu açılmadı:\n'+log);await new Promise(r=>setTimeout(r,200))}
 const db=await mysql.createConnection({host:DB_HOST,port:Number(DB_PORT||3306),user:DB_USER,password:DB_PASSWORD,database:DB_NAME});
 const q=async(s,p)=>(await db.query(s,p))[0];
 await q('SET FOREIGN_KEY_CHECKS=0'); for(const t of ['users','user_sessions','children','organizations','gifts','gift_participants','gift_comments','general_messages','family_circles','circle_members']) await q('DELETE FROM '+t); await q('SET FOREIGN_KEY_CHECKS=1');
 const su=async f=>(await call('POST','/api/auth/signup',{first_name:f,last_name:'Deneme',email:f.toLowerCase()+'@ornek.test',password:'deneme123'})).j.user;
 const owner=await su('Ayla'), guest=await su('Berk');
 const SECRET=/Zeynep|Toronto|Oda 7|gizli not|2027-02/;
 const create=(x={})=>call('POST','/api/organizations',{new_child_name:'Zeynep',new_child_gender:'Kız',type:'Doğum',date:'2027-02-01',city:'Toronto',hospital_name:'Merkez',hospital_room:'Oda 7',notes:'gizli not',...x},{t:owner.token});

 const c=await create({guest_link:true}); const P='/api/organizations/slug'+c.j.url, code=c.j.guest_code, id=c.j.org_id;
 ok('yeni liste kodlu açılır',c.s===201&&/^[a-z2-9]{8}$/.test(code),c);
 ok('linkte çocuğun adı yok',!/zeynep|2027/i.test(c.j.url),c.j.url);
 const no=await call('GET',P); ok('kodsuz hiçbir bilgi dönmez',no.j.locked&&!SECRET.test(no.x)&&!no.x.includes(code)&&!no.j.gifts.length&&!/Ayla/.test(no.x),no);
 ok('yanlış kod açmaz',(await call('GET',P,null,{code:'aaaaaaaa'})).j.locked);
 ok('üye olmak yetmez',(await call('GET',P,null,{t:guest.token})).j.locked);
 const yes=await call('GET',P,null,{code}); ok('kodla açılır',yes.j.organization?.child_name==='Zeynep'&&yes.j.gifts.length>0&&!yes.j.locked,yes);
 ok('davetliye kod ve sahiplik dönmez',!yes.x.includes(code)&&yes.j.organization.is_owner===false&&yes.j.organization.is_protected===true);
 ok('kod büyük harf ve tireyle de olur',!(await call('GET',P,null,{code:code.slice(0,4).toUpperCase()+'-'+code.slice(4)})).j.locked);
 const own=await call('GET',P,null,{t:owner.token}); ok('aile kodsuz açar ve kodu görür',own.j.organization.guest_code===code&&own.j.organization.is_owner);
 for(const lang of ['','/en','/de']){const h=await fetch(B+lang+c.j.url); const t=await h.text(); ok('önizlemede bilgi yok '+lang,!SECRET.test(t)&&!/googletagmanager|googlesyndication/.test(t)&&/noindex/.test(h.headers.get('x-robots-tag')));}

 const g=yes.j.gifts.find(x=>!x.is_group);
 const acts=[['POST','/api/gifts/buy/'+g.id,{buyer_name:'Yabancı'}],['POST','/api/gifts',{org_id:id,name:'x',category:'y'}],['POST','/api/gifts/comment/'+g.id,{user_name:'a',comment:'b'}],['POST','/api/messages',{org_id:id,user_name:'a',message:'b'}]];
 for(const a of acts){const r=await call(...a); ok('kodsuz yazılamaz '+a[1].replace(/\d+/,'N'),r.s===403&&!r.x.includes(g.name),r);}
 const sent=[]; for(const a of acts){const r=await call(...a,{code}); sent.push(r); ok('kodla yazılır '+a[1].replace(/\d+/,'N'),r.s<300,r);}
 const mid=sent[3].j.message_data.id, cid=sent[2].j.comment.id;
 ok('kodsuz beğeni yok',(await call('POST','/api/messages/like/'+mid)).s===403&&(await call('POST',`/api/gifts/comment/${cid}/react`,{type:'like'})).s===403);
 ok('kodla beğeni var',(await call('POST','/api/messages/like/'+mid,null,{code})).j.likes===1&&(await call('POST',`/api/gifts/comment/${cid}/react`,{type:'like'},{code})).j.likes===1);

 ok('başkası linki yenileyemez',(await call('POST',`/api/organizations/${id}/renew-link`,{},{t:guest.token})).s===403&&(await call('POST',`/api/organizations/${id}/renew-link`,{})).s===401);
 const r=await call('POST',`/api/organizations/${id}/renew-link`,{},{t:owner.token}); const P2=`/api/organizations/slug/${r.j.parent_slug}/${r.j.slug}`;
 ok('eski link kapanır',(await call('GET',P,null,{code})).s===404);
 ok('eski kod yeni linkte geçmez',(await call('GET',P2,null,{code})).j.locked);
 const nw=await call('GET',P2,null,{code:r.j.guest_code}); ok('yeni link açılır, içerik durur',nw.j.messages?.length===1&&nw.j.gifts.length===yes.j.gifts.length+1,nw);

 ok('başkası adı değiştiremez',(await call('PUT',`/api/organizations/${id}/child-name`,{name:'X'},{t:guest.token})).s===403);
 await call('PUT',`/api/organizations/${id}/child-name`,{name:'Minik Prenses'},{t:owner.token});
 const rn=await call('GET',P2,null,{code:r.j.guest_code}); ok('takma ad görünür, gerçek ad kalmaz',rn.j.organization.title==="Minik Prenses'in Doğum Organizasyonu"&&!/Zeynep/.test(rn.x),rn.j.organization);

 const old=await create(); const OP='/api/organizations/slug'+old.j.url;
 ok('eski uygulamanın listesi kodsuz açılır',!old.j.guest_code&&(await call('GET',OP)).j.organization.child_name==='Zeynep');
 ok('kodsuz listeye yazılabilir',(await call('POST','/api/messages',{org_id:old.j.org_id,user_name:'a',message:'b'})).s===201);
 await call('POST',`/api/organizations/${old.j.org_id}/renew-link`,{},{t:owner.token}); ok('eski liste korumaya alınır',(await call('GET',OP)).s===404);

 const ci=(await call('POST','/api/circles',{name:'Aile'},{t:owner.token})).j.circle;
 ok('çember üyesi olmayan göremez',(await call('GET','/api/circles/events/'+ci.id,null,{t:guest.token})).s===403);
 await call('POST','/api/circles/join',{invite_code:ci.invite_code},{t:guest.token});
 const ev=(await call('GET','/api/circles/events/'+ci.id,null,{t:guest.token})).j.events.find(e=>e.id===id); ok('çember üyesi davet kodunu alır',ev?.guest_code===r.j.guest_code,ev);

 let last; for(let i=0;i<32;i++) last=await call('GET',P2,null,{code:'bbbbbbb'+(i%8+2),ip:'10.9.9.9'});
 ok('çok yanlış denemede doğru kod da durur',last.j.error&&(await call('GET',P2,null,{code:r.j.guest_code,ip:'10.9.9.9'})).j.locked);
 ok('başka misafir etkilenmez',!(await call('GET',P2,null,{code:r.j.guest_code,ip:'10.9.9.8'})).j.locked);
 for(let i=0;i<20;i++) await call('POST','/api/circles/join',{invite_code:'ZZZZZ'+i},{t:guest.token,ip:'10.8.8.8'});
 ok('çember kodu denemesi sınırlı',(await call('POST','/api/circles/join',{invite_code:'ZZZZZZ'},{t:guest.token,ip:'10.8.8.8'})).s===429);
 console.log(bad?`\n${bad} HATA`:'\nHepsi geçti'); server.kill(); process.exit(bad?1:0);
})().catch(e=>{console.error(e,log);server.kill();process.exit(1)});
