// Hesap silme, şikâyet, engelleme ve süzgeç testleri. Yalnızca boş bir deneme veritabanında çalışır, tabloları siler:
//   DB_HOST=127.0.0.1 DB_PORT=3306 DB_USER=... DB_PASSWORD=... DB_NAME=gozbebegim_test npm test
const fs=require('fs'), os=require('os'), path=require('path'), {spawn}=require('child_process');
const mysql=require('mysql2/promise');
const {DB_HOST,DB_PORT,DB_USER,DB_PASSWORD,DB_NAME}=process.env;
if(!['127.0.0.1','localhost'].includes(DB_HOST)||!/test$/.test(DB_NAME||'')){console.error('DB_HOST yerel olmalı, DB_NAME "test" ile bitmeli.');process.exit(1)}
const PORT=5055, B=`http://127.0.0.1:${PORT}`, tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gozbebegim-')), UP=path.join(tmp,'up'), MAIL=path.join(tmp,'mail.jsonl');
fs.mkdirSync(UP); fs.writeFileSync(MAIL,'');
// E-postalar gönderilmez, dosyaya yazılır
fs.writeFileSync(path.join(tmp,'mail.js'),`const f=global.fetch;global.fetch=(u,o)=>{if(String(u)==='https://api.resend.com/emails'){require('fs').appendFileSync(${JSON.stringify(MAIL)},o.body+'\\n');return Promise.resolve({ok:true,status:200})}return Promise.reject(new Error('ağ kapalı: '+u))}`);
// Sunucu backend/.env dosyasını da okur. dotenv tanımlı adların üzerine yazmadığı için, testi başka bir
// veritabanına veya gerçek depolama ve e-posta hesaplarına yönlendirebilecek bütün adlar boş verilir.
const BLANK=Object.fromEntries(['MYSQL_URL','DATABASE_URL','MYSQLHOST','MYSQLPORT','MYSQLUSER','MYSQLPASSWORD','MYSQLDATABASE','DB_SSL',
 'R2_ENDPOINT','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY','R2_REGION','R2_BUCKET_NAME','R2_PUBLIC_URL','R2_BACKUP_BUCKET',
 'AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','AWS_REGION','AWS_S3_BUCKET','ENABLE_AWS_EMAIL_FORWARDER','GEMINI_API_KEY','MONEY_GIFTS_ENABLED','RESEND_FROM_EMAIL'].map(n=>[n,'']));
const server=spawn(process.execPath,['-r',path.join(tmp,'mail.js'),path.join(__dirname,'..','server.js')],{env:{...BLANK,PATH:process.env.PATH,PORT,DB_HOST,DB_PORT:DB_PORT||'3306',DB_USER:DB_USER||'',DB_PASSWORD:DB_PASSWORD||'',DB_NAME,UPLOADS_DIR:UP,RESEND_API_KEY:'deneme',CONTACT_NOTIFY_EMAIL:'bildirim@ornek.test'},stdio:['ignore','pipe','pipe']});
let log=''; server.stdout.on('data',d=>log+=d); server.stderr.on('data',d=>log+=d);
const mails=()=>fs.readFileSync(MAIL,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const {hasBlockedWords}=require('../utils/wordFilter');
let bad=0; const ok=(n,c,x)=>{ if(!c) bad++; console.log(c?'ok  ':'FAIL',n,c?'':JSON.stringify(x)); };
const call=async(m,p,b,t)=>{const r=await fetch(B+p,{method:m,headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:b?JSON.stringify(b):undefined});const x=await r.text();let j;try{j=JSON.parse(x)}catch{j=x}return{s:r.status,j}};
(async()=>{
 for(let i=0;!log.includes('tables ready');i++){if(i>100)throw new Error('Sunucu açılmadı:\n'+log);await new Promise(r=>setTimeout(r,200))}
 const db=await mysql.createConnection({host:DB_HOST,port:Number(DB_PORT||3306),user:DB_USER,password:DB_PASSWORD,database:DB_NAME});
 const q=async(s,p)=>(await db.query(s,p))[0];
 await q('SET FOREIGN_KEY_CHECKS=0'); for(const t of ['users','user_sessions','children','organizations','gifts','gift_participants','gift_comments','general_messages','family_circles','circle_members','gold_and_cash_gifts','contact_messages','user_blocks','content_reports']) await q('DELETE FROM '+t); await q('SET FOREIGN_KEY_CHECKS=1');
 const su=async(f,l,ph)=>(await call('POST','/api/auth/signup',{first_name:f,last_name:l,email:f.toLowerCase()+'@ornek.test',phone_number:ph,password:'deneme123'})).j.user;
 const owner=await su('Ayla','Deneme','5550001'), guest=await su('Berk','Misafir','5550002'), other=await su('Cem','Konuk','5550003');
 const mkOrg=async(u,slug)=>{const c=await q("INSERT INTO children(parent_id,name,gender,age) VALUES(?,'Ada','Kız',1)",[u.id]);return (await q("INSERT INTO organizations(parent_id,child_id,type,slug,parent_slug,title,date,city) VALUES(?,?,'Doğum',?,?,?, '2027-02-01','Toronto')",[u.id,c.insertId,slug,'p'+u.id,'Deneme listesi'])).insertId};
 const org=await mkOrg(owner,'a-dogum'), gorg=await mkOrg(guest,'b-dogum'); const L={parent_slug:'p'+owner.id,slug:'a-dogum'};
 const P=`/api/organizations/slug/p${owner.id}/a-dogum`;
 const gift=(await q("INSERT INTO gifts(org_id,name,category,is_bought,buyer_name,buyer_phone,buyer_user_id) VALUES(?,'Battaniye','Uyku',2,'Berk Misafir','5550002',?)",[org,guest.id])).insertId;
 const grp=(await q("INSERT INTO gifts(org_id,name,category,is_group,group_target,group_current,buyer_name) VALUES(?,'Puset','Ulaşım',1,5,1,'Eski Katılımcı')",[org])).insertId;
 const join=(u,n,x={})=>call('POST','/api/gifts/buy/'+grp,{buyer_name:n,buyer_phone:'1',...x},u?.token);
 await join(guest,'Ali Can'); await join(other,'Ali Canan'); const jr=await join(null,'Gizli Kişi',{is_anonymous:true});
 ok('grup listesi birleşir',jr.j.gift.buyer_name==='Eski Katılımcı · Ali Can · Ali Canan · 🎁 Sürpriz Misafir'&&jr.j.gift.group_current===4,jr);
 const late=await Promise.all([join(null,'Son Bir'),join(null,'Son İki')]); ok('kontenjan aşılmaz',late.map(r=>r.s).sort().join()==='200,409',late);
 const F='/uploads/1700000000000-aaaaaaaaaaaa.jpg', SH='/uploads/1700000000000-bbbbbbbbbbbb.jpg'; for(const f of [F,SH]) fs.writeFileSync(path.join(UP,f.split('/')[2]),'x');
 const say=(u,m,x={})=>call('POST','/api/messages',{org_id:org,user_name:u?u.first_name+' '+u.last_name:'Anonim',message:m,...x},u?.token);
 const m1=(await say(guest,'Hayırlı olsun',{media_url:F,media_type:'Image'})).j.message_data.id;
 await say(guest,'ikinci',{media_url:SH,media_type:'Image'}); await say(other,'Tebrikler',{media_url:SH,media_type:'Image'});
 const anon=(await say(null,'Hesapsız')).j.message_data.id;
 const c1=(await call('POST','/api/gifts/comment/'+gift,{user_name:'Berk Misafir',comment:'çok güzel'},guest.token)).j.comment.id;
 // süzme
 for(const t of ['orospu','SİKTİR git','s i k t i r','f.u.c.k you','FUCK','S1KT1R','AMINA KOY','amina koyim','fick dich','You are a BITCH','Arschloch']) ok('engellenir: '+t,(await say(guest,t)).s===400);
 for(const t of ['Sık sık görüşelim','Şık olmuş, götürürüm','Ampul aldım, tam oldu','Pazar 15:45 gibi geliriz','Masikten','Sikke koleksiyonu','İ y i k i doğdun','Maşallah çok tatlı','Kahve piknik']) {const r=await say(other,t); ok('geçer: '+t,r.s===201,r)}
 for(const t of ['SIKI SIKI SARILDIM','ÇOK SIK GÖRÜŞELİM','siki siki sardim','cok sik','cok sik gorusuyoruz','Anna Fick','canimi sikti','SIKTI','SIKIŞTIK','trafikte sikistik','Amina Yılmaz','AMINA','AMINA KAYA','dick und rund']) ok('günlük yazı geçer: '+t,!hasBlockedWords(t));
 ok('yorum süzülür',(await call('POST','/api/gifts/comment/'+gift,{user_name:'x',comment:'siktir'})).s===400);
 ok('düzenleme süzülür',(await call('PUT','/api/messages/'+m1,{message:'siktir'},guest.token)).s===400);
 // görünürlük
 let d=(await call('GET',P,null,guest.token)).j; const g=i=>d.messages.find(m=>m.id===i);
 ok('kendi mesajı düzenlenir, şikâyet edilmez',g(m1).can_edit&&g(m1).can_delete&&!g(m1).can_report&&!g(m1).can_block);
 ok('user_id sızmaz',!JSON.stringify(d.messages).includes('user_id'));
 d=(await call('GET',P,null,owner.token)).j; ok('sahip siler, engeller',g(m1).can_delete&&!g(m1).can_edit&&g(m1).can_block&&g(m1).can_report); ok('hesapsız yazar engellenemez',!g(anon).can_block&&g(anon).can_report);
 // şikâyet
 ok('girişsiz şikâyet',(await call('POST','/api/moderation/report',{content_type:'message',content_id:m1,reason:'spam',...L})).s===201);
 ok('geçersiz tür',(await call('POST','/api/moderation/report',{content_type:'__proto__',content_id:m1,reason:'spam',...L})).s===400);
 ok('geçersiz neden',(await call('POST','/api/moderation/report',{content_type:'message',content_id:m1,reason:'x',...L})).s===400);
 ok('olmayan içerik',(await call('POST','/api/moderation/report',{content_type:'message',content_id:999999,reason:'spam',...L})).s===404);
 const tok='a'.repeat(64), h=require('crypto').createHash('sha256').update(tok).digest('hex');
 await call('POST','/api/moderation/report',{content_type:'message',content_id:anon,reason:'other',...L},other.token);
 await q("UPDATE content_reports SET review_token_hash=? WHERE content_id=?",[h,anon]);
 const pg=await call('GET','/api/moderation/review/'+tok); ok('inceleme sayfası silmez',pg.s===200&&pg.j.includes('Hesapsız')&&(await q('SELECT 1 FROM general_messages WHERE id=?',[anon])).length===1);
 ok('yanlış anahtar',(await call('GET','/api/moderation/review/'+'b'.repeat(64))).s===404);
 const f=await fetch(B+'/api/moderation/review/'+tok,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'action=remove'}); ok('inceleme siler',f.status===200&&(await q('SELECT 1 FROM general_messages WHERE id=?',[anon])).length===0);
 ok('bağlantı bir kez çalışır',(await call('GET','/api/moderation/review/'+tok)).s===404);
 // engelleme
 ok('engelleme giriş ister',(await call('POST','/api/moderation/block',{content_type:'message',content_id:m1,...L})).s===401);
 ok('kendini engelleyemez',(await call('POST','/api/moderation/block',{content_type:'message',content_id:m1,...L},guest.token)).s===400);
 const seen=async t=>{d=(await call('GET',P,null,t)).j;return Boolean(g(m1))&&d.gifts.find(x=>x.id===gift).comments.length>0};
 await call('POST','/api/moderation/block',{content_type:'comment',content_id:c1,...L},other.token);
 ok('misafir engeli yalnızca ona gizler',!(await seen(other.token))&&await seen(owner.token)&&await seen());
 let bl=(await call('GET','/api/moderation/blocks',null,other.token)).j.blocks; ok('engel listesi',bl.length===1&&bl[0].name==='Berk Misafir',bl);
 await call('DELETE','/api/moderation/blocks/'+bl[0].id,null,owner.token); ok('başkası engeli kaldıramaz',!(await seen(other.token)));
 await call('DELETE','/api/moderation/blocks/'+bl[0].id,null,other.token); ok('engel kalkar',await seen(other.token));
 await call('POST','/api/moderation/block',{content_type:'message',content_id:m1,...L},owner.token);
 ok('sahip engeli herkese gizler',!(await seen())&&!(await seen(other.token))); ok('engelli yazamaz',(await say(guest,'merhaba')).s===403&&(await call('POST','/api/gifts/comment/'+gift,{user_name:'B',comment:'selam'},guest.token)).s===403);
 bl=(await call('GET','/api/moderation/blocks',null,owner.token)).j.blocks; await call('DELETE','/api/moderation/blocks/'+bl[0].id,null,owner.token);
 // hesap silme
 const ci=(await q("INSERT INTO family_circles(name,creator_id,invite_code) VALUES('Aile',?,'FAM1')",[guest.id])).insertId; await q("INSERT INTO circle_members(circle_id,user_id,role) VALUES(?,?,'Admin'),(?,?,'Member')",[ci,guest.id,ci,other.id]);
 await q("INSERT INTO gold_and_cash_gifts(org_id,buyer_name,buyer_phone,gift_type) VALUES(?,'Berk Misafir','5550002','Gram Altin')",[org]);
 await q("INSERT INTO contact_messages(name,email,message) VALUES('Berk','berk@ornek.test','x')"); await call('POST','/api/moderation/report',{content_type:'message',content_id:m1,reason:'spam',...L});
 ok('giriş ister',(await call('DELETE','/api/auth/account',{confirm:true})).s===401); ok('onay ister',(await call('DELETE','/api/auth/account',{},guest.token)).s===400);
 const r=await call('DELETE','/api/auth/account',{confirm:true},guest.token); ok('hesap silinir',r.s===200,r);
 const dump=JSON.stringify(await Promise.all(['users','children','organizations','gifts','gift_comments','general_messages','gift_participants','content_reports','user_blocks','user_sessions','circle_members','family_circles'].map(t=>q('SELECT * FROM '+t))));
 ok('hiçbir tabloda izi kalmaz',!/Berk|5550002|berk@|Ali Can\b(?!an)/.test(dump)&&!(await q('SELECT 1 FROM organizations WHERE id=?',[gorg])).length, dump.match(/.{40}(Berk|5550002|berk@).{40}/));
 const gs=await q('SELECT * FROM gifts ORDER BY id'); ok('hediye alınmış kalır',gs[0].is_bought===2&&gs[0].buyer_name==='Ayrılan üye'&&(await call('GET',P)).j.gifts.find(x=>x.id===grp).buyer_name.startsWith('Eski Katılımcı · Ayrılan üye · Ali Canan · 🎁 Sürpriz Misafir'),gs);
 ok('çember devredilir',(await q('SELECT creator_id FROM family_circles'))[0]?.creator_id===other.id);
 ok('dosyası silinir, ortak dosya kalır',!fs.existsSync(path.join(UP,'1700000000000-aaaaaaaaaaaa.jpg'))&&fs.existsSync(path.join(UP,'1700000000000-bbbbbbbbbbbb.jpg')));
 ok('eski oturum ve giriş kapanır',(await call('GET','/api/moderation/blocks',null,guest.token)).s===401&&(await call('POST','/api/auth/login',{email:'berk@ornek.test',password:'deneme123'})).s===401);
 ok('diğer hesaplar durur',(await call('GET',P,null,owner.token)).j.messages.length>0);
 // başkasının bilgileriyle kaydolan misafir, onun kayıtlarına dokunamaz
 const victimGift=(await q("INSERT INTO gifts(org_id,name,category,is_bought,buyer_name,buyer_phone) VALUES(?,'Mama','Mutfak',1,'Derya Gerçek','5559999')",[org])).insertId;
 await q("INSERT INTO contact_messages(name,email,message) VALUES('Derya','derya@ornek.test','soru')"); await q("INSERT INTO gold_and_cash_gifts(org_id,buyer_name,buyer_phone,gift_type) VALUES(?,'Derya Gerçek','5559999','Gram Altin')",[org]);
 const fake=(await call('POST','/api/auth/guest-signup',{first_name:'Sahte',last_name:'Kişi',email:'derya@ornek.test',phone_number:'5559999'})).j.user;
 ok('sahte hesap silinir',(await call('DELETE','/api/auth/account',{confirm:true},fake.token)).s===200);
 const [vg]=await q('SELECT * FROM gifts WHERE id=?',[victimGift]); ok('gerçek kişinin kayıtları durur',vg.buyer_name==='Derya Gerçek'&&vg.buyer_phone==='5559999'&&(await q("SELECT 1 FROM contact_messages WHERE email='derya@ornek.test'")).length===1&&(await q("SELECT 1 FROM gold_and_cash_gifts WHERE buyer_name='Derya Gerçek'")).length===1);
 // engelleme numara tahminiyle isim vermez
 const stranger=await su('Ege','Yabancı','5550009'), mine=await mkOrg(stranger,'e-dogum'), oid=(await say(other,'selam')).j.message_data.id;
 for(const [n,x] of [['adressiz',{}],['kendi listesiyle',{parent_slug:'p'+stranger.id,slug:'e-dogum'}]]) ok('engelleme reddedilir: '+n,(await call('POST','/api/moderation/block',{content_type:'message',content_id:oid,...x},stranger.token)).s===404);
 ok('isim sızmaz',(await call('GET','/api/moderation/blocks',null,stranger.token)).j.blocks.length===0);
 // hediye fotoğrafı
 const PNG='data:image/png;base64,iVBORw0KGgo='; await q("UPDATE gifts SET is_bought=2,gift_photo=?,gift_link='https://ornek.test',is_anonymous=1,buyer_user_id=? WHERE id=?",[PNG,other.id,victimGift]);
 const gp=async t=>(await call('GET',P,null,t)).j.gifts.find(x=>x.id===victimGift); ok('fotoğraf şikâyet edilebilir, sahibi edemez',(await gp()).can_report_photo===true&&(await gp(other.token)).can_report_photo===false);
 let n=mails().length; ok('fotoğraf şikâyeti',(await call('POST','/api/moderation/report',{content_type:'gift',content_id:victimGift,reason:'inappropriate',...L})).s===201&&mails().length===n+1); ok('anonim isim e-postada yok',!mails().at(-1).html.includes('Derya'));
 ok('hediyeden kişi engellenemez',(await call('POST','/api/moderation/block',{content_type:'gift',content_id:victimGift,...L},owner.token)).s===400);
 const link=mails().at(-1).html.match(/review\/[a-f0-9]{64}/)[0]; ok('inceleme fotoğrafı gösterir',(await call('GET','/api/moderation/'+link)).j.includes(PNG));
 await fetch(B+'/api/moderation/'+link,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'action=remove'}); const gone=await gp(); ok('fotoğraf kalkar, hediye kalır',gone&&!gone.gift_photo&&!gone.gift_link&&gone.is_bought===2);
 // kilitli mesaj
 const lk=(await say(other,'gizli kapsül metni',{is_time_capsule:1,unlock_date:'2045-01-01'})).j.message_data.id; await call('POST','/api/moderation/report',{content_type:'message',content_id:lk,reason:'other',...L}); ok('kilitli metin e-postada yok',mails().at(-1).html.includes('Kilitli zaman kapsülü')&&!JSON.stringify(mails()).includes('gizli kapsül'));
 // günlük sınır iletişim formuyla ortak
 const before=mails().length; for(let i=before;i<29;i++) await call('POST','/api/messages/contact-form',{name:'a',email:'a@ornek.test',message:'x'});
 const r1=(await say(other,'bir')).j.message_data.id, r2=(await say(other,'iki')).j.message_data.id; const rep=i=>fetch(B+'/api/moderation/report',{method:'POST',headers:{'Content-Type':'application/json','x-real-ip':'10.0.0.9'},body:JSON.stringify({content_type:'message',content_id:i,reason:'spam',...L})});
 await rep(r1); const s2=await rep(r2); await call('POST','/api/messages/contact-form',{name:'a',email:'a@ornek.test',message:'x'});
 ok('günde en çok 30 bildirim',mails().length===30,mails().length); ok('sınır dolunca şikâyet yine kaydedilir',s2.status===201&&(await q('SELECT notified FROM content_reports WHERE content_id=?',[r2]))[0]?.notified===0);
 // tablolar yoksa liste yine açılır
 await q('RENAME TABLE user_blocks TO user_blocks_x, gift_participants TO gift_participants_x'); const np=await call('GET',P,null,owner.token); ok('engel tablosu yokken liste açılır',np.s===200&&np.j.messages.length>0,np.s); ok('ve mesaj yazılır',(await say(other,'hâlâ çalışıyor')).s===201);
 await q('RENAME TABLE user_blocks_x TO user_blocks, gift_participants_x TO gift_participants');
 await db.end(); console.log(bad?`${bad} HATA`:'HEPSİ GEÇTİ');
 process.exitCode=bad?1:0;
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server.kill();fs.rmSync(tmp,{recursive:true,force:true});process.exit()});
