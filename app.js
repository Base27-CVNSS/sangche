'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const core='(CPC=G02B21/00/low OR CPC=H01J37/26/low OR CPC=G01Q/low)';
const topics={
a:['AI & học máy','(microscope OR microscopy OR wafer) ("machine learning" OR "neural network" OR "deep learning")'],
c:['Atlas Coco · Màng BC','("bacterial cellulose" OR "nata de coco" OR "coconut water")'],
f:['Thực phẩm & bao bì','("food packaging" OR "food inspection" OR "coconut water")'],
b:['Sinh học & vi sinh','(microscope OR imaging) (microbial OR cell OR bacteria)'],
g:['Nông nghiệp','(imaging OR microscope OR optical) (pollen OR plant OR seed)'],
w:['Môi trường & nước','(microplastic OR plankton OR algae) (optical OR imaging OR sensor)'],
s:['STEM & giáo dục','microscope (portable OR education OR teaching OR student)'],
d:['Ảnh số & tính toán','(microscopy OR microscope) (computational OR digital OR ptychography OR autofocus)'],
o:['Quang học cơ bản','CPC=G02B21/00/low'],
e:['Hiển vi điện tử','CPC=H01J37/26/low'],
p:['Đầu dò AFM · STM','CPC=G01Q/low'],
v:['Vi mạch & wafer','(wafer OR semiconductor) (inspection OR microscopy)'],
h:['Điện tử & PCB','("printed circuit board" OR solder) inspection'],
m:['Y học & thiết bị y tế','("surgical microscope" OR "medical imaging" OR "clinical microscopy")']};
const states=['Dự kiến','Đã hết hạn','Chấm dứt do phí','Cần kiểm tra','Chưa rõ','Chỉ sàng lọc'];
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
const fmt=s=>s?s.split('-').reverse().join('/'):'Chưa rõ', today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
const data=new Map(),number=n=>n.toLocaleString('vi-VN');
let page=0,tag='',year='',medical=false,stars=false,chosen=[],saved=new Set();
try{saved=new Set(JSON.parse(localStorage.scSaved||'[]'))}catch{}
function add(r){
if(data.has(r.id))return;
r.cc=r.id.slice(0,2);
r.st=r.bulk?5:r.status.includes('Fee Related')?2:r.status.includes('Lifetime')?1:r.status.startsWith('Active')&&r.expiry?(r.expiry<today?3:0):4;
r.yr=r.st<=1?r.expiry.slice(0,4):'';
r.key=norm([r.id,r.vi,r.title,r.owner,r.inventor,r.cpc,r.family,...Array.from(r.tags,k=>topics[k][0])].join(' '));
r.rank=r.yr>=2026&&r.yr<=2036?0:r.st===1?1:r.st===0?2:r.st+1;
data.set(r.id,r);
}
records.forEach(add);
function opt(id,all,pairs){let el=$(id),old=el.value;el.innerHTML='<option value="">'+all+'</option>'+pairs.map(([k,v])=>'<option value="'+esc(String(k))+'">'+esc(v)+'</option>').join('');el.value=old}
function setup(){opt('status','Mọi tình trạng',states.map((v,i)=>[i,v]));for(const [id,k,label] of [['country','cc','Mọi cơ quan'],['org','org','Mọi đơn vị']])opt(id,label,[...new Set(Array.from(data.values(),r=>r[k]))].sort().map(x=>[x,x]))}
const gp=q=>'https://patents.google.com/?q='+encodeURIComponent(q)+'&type=PATENT&status=GRANT';
$('base').href=gp(core);
function render(reset=true){
if(reset)page=0;
const val=k=>$(k).value,q=norm(val('q').trim()).split(/\s+/).filter(Boolean),cc=val('country'),org=val('org'),st=val('status'),period=val('period');
$('title').textContent=medical?'Y học & thiết bị y tế':'Hiển vi & công nghệ ứng dụng';
$('subtitle').textContent=number(data.size)+' hồ sơ trong thư viện · '+($('country').options.length-1)+' cơ quan cấp · Đối chiếu ban đầu 19/12/2026';
$('world').href=gp((medical?topics.m[1]:tag?topics[tag][1]:q.length?'':core)+' '+val('q').trim())+(cc?'&country='+cc:'');
$('home').className=medical?'':'on';$('med').className=medical?'on':'';$('saved').textContent=(stars?'★ ':'☆ ')+'Đã lưu ('+saved.size+')';$('saved').className=stars?'on':'';
const cnt={},ys={},out=[];let n=0;const totals=[0,0,0,0];
for(const r of data.values()){
if(r.tags.includes('m')!==medical)continue;
if(r.st<3)totals[r.st]++;else if(r.st<5)totals[3]++;
if(stars&&!saved.has(r.id)||cc&&cc!==r.cc||org&&org!==r.org||st!==''&&+st!==r.st||!q.every(t=>r.key.includes(t)))continue;
if(period&&(!r.yr||(period==='main'?r.yr<2026||r.yr>2036:period==='old'?r.yr>=2026:r.yr<=2036)))continue;
n++;for(const k of r.tags)cnt[k]=(cnt[k]||0)+1;
if(tag&&!r.tags.includes(tag))continue;
if(r.yr)ys[r.yr]=(ys[r.yr]||0)+1;
if(!year||year===r.yr)out.push(r)
}
$('quick').innerHTML=[1,0,2].map(k=>'<button data-st="'+k+'" class="'+(st===String(k)?'on':'')+'">'+states[k]+' · '+number(totals[k])+'</button>').join('')+'<span class="muted">Tổng theo chuyên đề · '+totals[3]+' cần đối chiếu</span>';
const years=Array.from({length:11},(_,i)=>String(i+2026)),max=Math.max(1,...years.map(y=>ys[y]||0));
$('years').innerHTML=years.map(y=>'<button data-year="'+y+'" class="'+(year===y?'on':'')+'"><b>'+number(ys[y]||0)+'</b><i style="height:'+((ys[y]||0)*38/max+2)+'px"></i>'+y+'</button>').join('');
$('topics').innerHTML=['',...Object.keys(topics).filter(k=>(k==='m')===medical)].map(k=>'<button data-topic="'+k+'" class="'+(tag===k?'on':'')+'">'+(k?topics[k][0]:'Tất cả chuyên môn')+'<b>'+number(k?cnt[k]||0:n)+'</b></button>').join('');
const sort=val('sort');function date(r){return sort==='new'?r.published:r.yr?r.expiry:''}
chosen=out.sort((a,b)=>(!sort?a.rank-b.rank:0)||(!date(a)-!date(b))||date(a).localeCompare(date(b))*(sort==='desc'||sort==='new'?-1:1)||a.id.localeCompare(b.id));
$('count').textContent=number(out.length)+' hồ sơ'+(year?' · '+year:'');
$('filter').textContent=(tag?topics[tag][0]+' · ':'')+(stars?'Đã lưu trong chuyên đề này · ':'')+(!out.length?'Thử bỏ bớt bộ lọc hoặc tra Google Patents.':'');
$('list').innerHTML=out.slice(page*10,page*10+10).map(r=>'<article><div class="line"><a href="#'+r.id+'">'+r.id+'</a><div class="flex">'+badge(r)+'<button aria-label="Lưu '+r.id+'" data-save="'+r.id+'" class="star '+(saved.has(r.id)?'saved':'')+'">'+(saved.has(r.id)?'★':'☆')+'</button></div></div><h3><button data-open="'+r.id+'">'+esc(r.vi||r.title)+'</button></h3><p>'+esc(r.owner||'Chưa rõ đơn vị')+' · '+esc(r.org)+'</p><div class="line"><div class="flex tags">'+Array.from(r.tags,k=>'<span class="tag">'+topics[k][0]+'</span>').join('')+'</div><button class="link" data-open="'+r.id+'">Chi tiết →</button></div></article>').join('');
$('pager').innerHTML=out.length>10?'<button data-go="-1" '+(!page?'disabled':'')+'>← Trước</button> '+(page+1)+' / '+Math.ceil(out.length/10)+' <button data-go="1" '+((page+1)*10>=out.length?'disabled':'')+'>Sau →</button>':'';
$('csv').disabled=!out.length;
}
function badge(r){return '<span class="state s'+r.st+'">'+states[r.st]+(r.yr?' · '+fmt(r.expiry):r.bulk&&r.horizon?' · ~'+esc(r.horizon):'')+'</span>'}
const notes={
US7860292B2:'Khi số hóa nhiều lớp nét, cần đánh giá độ chính xác của vị trí Z, sai lệch đăng ký giữa các lớp và thời gian truy cập ảnh khi đổi mức phóng đại. Ngày nộp 2010 không đủ để suy ra ngày hết hạn của hồ sơ này.',
US8772003B2:'Đối chiếu yêu cầu bảo hộ về chính vật liệu màng với các yêu cầu về công dụng. Khi lập danh mục Atlas Coco, tách thông tin nguồn nguyên liệu khỏi tính chất màng. Tên bằng chưa chứng minh việc sử dụng nước dừa.',
US8541001B2:'Đối chiếu vai trò của cellulose trong composite với màng BC đơn lớp. Ghi riêng các chỉ tiêu cơ học, điều kiện đo và phạm vi vật liệu được yêu cầu bảo hộ.',
US10679763B2:'Đọc riêng cấu hình chiếu sáng, việc thu nhiều ảnh và phép tái tạo trong miền Fourier. Tái tạo tính toán không tự động đồng nghĩa với học máy.',
US7321462B2:'Khi so sánh với kính đảo ngược DIY, đối chiếu đường truyền sáng, vị trí nguồn kích thích, bộ lọc và cơ cấu chuyển chế độ. Một bằng hết hạn không giải phóng mọi cấu hình huỳnh quang.',
US10825650B2:'Tách dữ liệu quan sát wafer khỏi kết quả phân loại do mô hình tạo ra. Đánh giá khả năng bỏ sót lỗi nhỏ theo từng công đoạn sản xuất.'};
function openRecord(id){
const r=data.get(id);if(!r)return;
let note=notes[id]||(r.tags.includes('a')?'Kiểm tra đầu vào, nhãn huấn luyện và đầu ra mô hình. Đối chiếu kết quả với ảnh gốc, đặc biệt khi mô hình tổng hợp chi tiết mới.':r.tags.includes('c')?'Phân biệt nguyên liệu nước dừa, sản phẩm thạch dừa và vật liệu BC. Nhãn Atlas Coco thể hiện liên quan chủ đề, không xác nhận tất cả đều dùng nước dừa.':'Đối chiếu từng đặc điểm trong yêu cầu bảo hộ độc lập với thiết kế nghiên cứu. Kiểm tra các văn bằng cùng họ ở thị trường dự kiến.');
let fields=[['Số công bố',id],['Cơ quan',r.cc],['Chủ đơn ban đầu',r.owner],['Tác giả đầu danh sách',r.inventor],['Ngày ưu tiên',fmt(r.priority)],['Ngày nộp',fmt(r.filed)],['Ngày công bố',fmt(r.published)],['Trạng thái nguồn',r.status||'Chưa xác nhận'],['Chuyên môn',Array.from(r.tags,k=>topics[k][0]).join(' · ')]];
if(!r.bulk&&r.cpc)fields.push(['Mã phân loại (trích)',r.cpc]);if(r.bulk)fields.push(['Họ sáng chế',r.family],['CPC',r.cpc],['Năm nộp + 20',r.horizon+' (chỉ để sàng lọc)']);
$('body').innerHTML=badge(r)+'<h2>'+esc(r.vi||r.title)+'</h2><p>'+esc(r.title)+'</p><dl>'+fields.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v||'Chưa rõ')+'</dd>').join('')+'</dl><p class="tip">'+note+'</p><p class="muted">'+(r.st===2?'Ngày chấm dứt do phí chưa được xác nhận. Mốc danh nghĩa không dùng để tính lịch. ':r.st===3?'Ngày dự kiến đã qua nhưng nguồn vẫn ghi Active. ':'')+'Kiểm tra lại đăng bạ tại từng lãnh thổ trước khi khai thác.</p><div class="flex"><a class="btn primary" target="_blank" rel="noopener" href="https://patents.google.com/patent/'+id+'/en">Hồ sơ gốc ↗</a><a class="btn" target="_blank" rel="noopener" href="https://patents.google.com/patent/'+id+'/en#claims">Yêu cầu bảo hộ ↗</a><a target="_blank" rel="noopener" href="https://worldwide.espacenet.com/patent/search?q=pn%3D'+id+'">Espacenet ↗</a></div>';
$('detail').showModal();$('detail').scrollTop=0
}
function clearAll(){tag=year='';stars=false;for(let k of ['q','status','country','org','period','sort'])$(k).value='';render()}
$('clear').onclick=clearAll;$('home').onclick=()=>{medical=false;clearAll()};$('med').onclick=()=>{medical=true;clearAll()};
$('saved').onclick=()=>{stars=!stars;render()};$('allYears').onclick=()=>{year='';$('period').value='';render()};
$('help').onclick=()=>{$('method').open=true;$('method').scrollIntoView()};
let timer;$('q').oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>render(),140)};
for(let id of ['status','country','org','period','sort'])$(id).onchange=()=>{if(id==='period'||id==='status')year='';render()};
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
if('st'in d){let prev=$('status').value;clearAll();$('status').value=prev===d.st?'':d.st;render()}
if('topic'in d){tag=d.topic;render()}
if(d.year){year=year===d.year?'':d.year;render()}
if(d.open)location.hash=d.open;
if(d.go){page+=Number(d.go);render(false);$('results').scrollIntoView()}
if(d.save){saved.has(d.save)?saved.delete(d.save):saved.add(d.save);try{localStorage.scSaved=JSON.stringify([...saved])}catch{}render(stars)}
});
onhashchange=()=>{let id=location.hash.slice(1);if(data.has(id))openRecord(id);else $('detail').close()};
$('detail').onclose=()=>{if(data.has(location.hash.slice(1)))history.replaceState(null,'',location.href.split('#')[0])};
$('csv').onclick=()=>{let quote=v=>'"'+String(v||'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
let rows=[['Số công bố','Tên Việt','Tên nguồn','Đơn vị','Tác giả đầu','Ưu tiên','Nộp','Công bố','Trạng thái','Mốc hết hạn','Nhóm','CPC','Họ','Nguồn'],...chosen.map(r=>[r.id,r.vi,r.title,r.owner,r.inventor,r.priority,r.filed,r.published,states[r.st],r.yr?r.expiry:'',Array.from(r.tags,k=>topics[k][0]).join(' / '),r.cpc,r.family,'https://patents.google.com/patent/'+r.id+'/en'])];
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='sang-che.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('importer').onclick=()=>$('file').click();
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;
try{
let raw=await file.text(),arr=raw.trimStart().startsWith('[')?JSON.parse(raw):raw.split(/\r?\n/).filter(s=>s.trim()).map(s=>JSON.parse(s));
if(!arr.length||!arr.every(x=>x&&/^[A-Z]{2}\d{3,16}[A-Z]\d?$/.test(x.id)&&typeof x.title==='string'&&/^[acfbwgsdoepvhm]+$/.test(x.tags)))throw Error('Sai cấu trúc JSONL');
let n=data.size;
for(let x of arr){let r={bulk:true,org:'Chưa phân loại',status:'',expiry:'',vi:''};for(let k of ['id','title','owner','inventor','priority','filed','published','tags','cpc','family','horizon'])r[k]=String(x[k]||'');add(r)}
setup();clearAll();$('notice').textContent='Đã thêm '+number(data.size-n)+' hồ sơ chưa xác nhận hiệu lực, chỉ trong phiên này.';
}catch{$('notice').textContent='Không nhập được. Dùng JSONL theo mẫu global.sql.'}e.target.value=''};
setup();render();if(location.hash)onhashchange();
