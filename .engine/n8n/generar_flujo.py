import json,sys
TEST=len(sys.argv)>1 and sys.argv[1]=='test'
M='http://127.0.0.1:9911'
aj=dict(github_api='https://api.github.com/repos/Gabons007/Hello/contents/datos',
 graph='https://graph.facebook.com/v25.0', instagram_id='17841433185966381', facebook_id='1513106355230148',
 hora_publicar='23:00', publicar_ahora='', youtube='no', google='https://www.googleapis.com')
if TEST: aj.update(github_api=M+'/gh',graph=M+'/graph',google=M+'/g',youtube='si',hora_publicar=sys.argv[2])
N=[];C={}
def n(name,typ,ver,x,y,params,**k):
    N.append(dict(id=f"n{len(N)+1:02d}",name=name,type='n8n-nodes-base.'+typ,typeVersion=ver,position=[x,y],parameters=params,**k))
def c(a,b,out=0):
    m=C.setdefault(a,{}).setdefault('main',[])
    while len(m)<=out: m.append([])
    m[out].append(dict(node=b,type='main',index=0))
CRED=dict(credentials={'httpHeaderAuth':{'id':'metaGabonsRD0001','name':'Permiso de Meta (GabonsRD)'}})
def http(name,x,y,url,method='GET',body=None,headers=None,auth=True,opts=None,cont=False):
    p=dict(method=method,url=url,options=opts or {'timeout':60000})
    if auth: p.update(authentication='genericCredentialType',genericAuthType='httpHeaderAuth')
    if headers: p.update(sendHeaders=True,headerParameters={'parameters':[dict(name=k,value=v) for k,v in headers.items()]})
    if body: p.update(sendBody=True,specifyBody='json',jsonBody=body)
    k=dict(CRED) if auth else {}
    if cont: k['onError']='continueErrorOutput'
    n(name,'httpRequest',4.2,x,y,p,**k)
def code(name,x,y,js,cont=False):
    n(name,'code',2,x,y,{'jsCode':js},**({'onError':'continueErrorOutput'} if cont else {}))
def iff(name,x,y,expr):
    n(name,'if',2.2,x,y,{'conditions':{'options':{'caseSensitive':True,'leftValue':'','typeValidation':'loose','version':2},'combinator':'and','conditions':[dict(id='a',leftValue=expr,rightValue='',operator=dict(type='boolean',operation='true',singleValue=True))]},'looseTypeValidation':True,'options':{}})
def wait(name,x,y,s): n(name,'wait',1.1,x,y,dict(amount=(1 if TEST else s),unit='seconds'),webhookId=name.replace(' ','-'))

n('Cada 15 minutos','scheduleTrigger',1.2,0,0,{'rule':{'interval':[{'field':'minutes','minutesInterval':1 if TEST else 15}]}})
n('Probar a mano','manualTrigger',1,0,200,{})
n('Ajustes','set',3.4,220,100,{'assignments':{'assignments':[dict(id=k,name=k,value=v,type='string') for k,v in aj.items()]},'options':{}})
c('Cada 15 minutos','Ajustes');c('Probar a mano','Ajustes')
http('Lista de GitHub',440,100,"={{ $json.github_api }}",auth=False); c('Ajustes','Lista de GitHub')
code('Elegir video',660,100,r'''// Solo cuenta si están los 4 archivos: .mp4, _portada.jpg, .txt y .ok (el visto bueno del usuario)
const a = $('Ajustes').first().json;
const manual = $('Probar a mano').isExecuted;
const urls = {};
for (const i of $input.all()) if (i.json.type === 'file') urls[i.json.name] = i.json.download_url;
const ahora = DateTime.now().setZone('Europe/Madrid');
const listos = [];
for (const nombre of Object.keys(urls)) {
  const m = nombre.match(/^(Dato_(\d{8})_.+)\.mp4$/);
  if (!m) continue;
  const base = m[1];
  if (!urls[base + '_portada.jpg'] || !urls[base + '.txt'] || !urls[base + '.ok']) continue;
  const sale = DateTime.fromFormat(m[2] + ' ' + a.hora_publicar, 'yyyyMMdd HH:mm', { zone: 'Europe/Madrid' });
  listos.push({ base, sale, video: urls[nombre], portada: urls[base + '_portada.jpg'], txt: urls[base + '.txt'], titulo: urls[base + '.yt'] || '' });
}
listos.sort((x, y) => x.sale.toMillis() - y.sale.toMillis() || x.base.localeCompare(y.base));
let v, real = true;
if (manual) {
  const pedido = (a.publicar_ahora || '').trim().replace(/\.mp4$/, '');
  if (pedido) {
    v = listos.find(x => x.base === pedido);
    if (!v) throw new Error('No encuentro listo y aprobado en GitHub el vídeo "' + pedido + '"');
  } else { v = listos[listos.length - 1]; real = false; }   // prueba: no publica
} else {
  // Ya ha llegado su hora y no han pasado 23 h (si el PC estaba apagado, sale al encenderlo)
  v = listos.filter(x => x.sale <= ahora && ahora < x.sale.plus({ hours: 23 })).pop();
}
if (!v) return [];
return [{ json: { base: v.base, sale: v.sale.toISO(), video: v.video, portada: v.portada, txt: v.txt, titulo: v.titulo, real } }];''')
c('Lista de GitHub','Elegir video')
http('Leer descripcion',880,100,"={{ $json.txt }}",auth=False,opts={'timeout':60000,'response':{'response':{'responseFormat':'text','outputPropertyName':'texto'}}}); c('Elegir video','Leer descripcion')
http('Ver Instagram',1100,100,"={{ $('Ajustes').first().json.graph }}/{{ $('Ajustes').first().json.instagram_id }}?fields=username,media.limit(25){caption,timestamp,permalink}"); c('Leer descripcion','Ver Instagram')
http('Ver Facebook',1320,100,"={{ $('Ajustes').first().json.graph }}/{{ $('Ajustes').first().json.facebook_id }}/video_reels?fields=description,updated_time&limit=25"); c('Ver Instagram','Ver Facebook')
code('Decidir',1540,100,r'''// No repetir nunca: mira lo ya publicado en cada red y lo apuntado por este flujo
const e = $('Elegir video').first().json;
const texto = $('Leer descripcion').first().json.texto.trim();
if (!texto) throw new Error('La descripción está vacía');
if (texto.length > 2200) throw new Error('La descripción pasa de 2.200 caracteres: ' + texto.length);
const norm = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 80).toLowerCase();
const ig = $('Ver Instagram').first().json;
const fb = $('Ver Facebook').first().json;
const enIG = ((ig.media && ig.media.data) || []).some(p => norm(p.caption) === norm(texto));
const enFB = (fb.data || []).some(p => norm(p.description) === norm(texto));
const mem = $getWorkflowStaticData('global');
if (mem.base !== e.base) { mem.base = e.base; mem.ig = ''; mem.fb = ''; mem.yt = ''; mem.intentos = 0; }
mem.errorIG = ''; mem.errorFB = ''; mem.errorYT = '';
const igHecho = enIG || mem.ig === 'publicado';
const fbHecho = enFB || mem.fb === 'publicado' || mem.fb === 'enviado';
const conYT = $('Ajustes').first().json.youtube.trim().toLowerCase() === 'si';
const ytHecho = !conYT || mem.yt === 'publicado' || mem.yt === 'enviado';
let real = e.real && !(igHecho && fbHecho && ytHecho);
if (real && mem.intentos >= 4) real = false;
if (real) mem.intentos = (mem.intentos || 0) + 1;
return [{ json: {
  base: e.base, hora_prevista: e.sale, cuenta_instagram: ig.username,
  ya_en_instagram: igHecho, ya_en_facebook: fbHecho, intentos: mem.intentos,
  resultado: real ? 'Publicando' : (e.real ? 'Nada que hacer' : 'PRUEBA: no se ha publicado nada'),
  publicar: real, publicar_ig: real && !igHecho, publicar_fb: real && !fbHecho, publicar_yt: real && !ytHecho, youtube: conYT ? (mem.yt || 'pendiente') : 'desactivado', titulo_url: e.titulo || e.txt,
  video: e.video, portada: e.portada, etiqueta_ia: true, descripcion: texto } }];''')
c('Ver Facebook','Decidir')
iff('Hay que publicar',1760,100,"={{ $json.publicar }}"); c('Decidir','Hay que publicar')
# Instagram
D="$('Decidir').first().json"; A="$('Ajustes').first().json"
iff('Falta Instagram',1980,-300,"={{ $json.publicar_ig }}"); c('Hay que publicar','Falta Instagram')
http('IG preparar',2200,-300,"={{ %s.graph }}/{{ %s.instagram_id }}/media"%(A,A),'POST',"={{ JSON.stringify({ media_type: 'REELS', video_url: %s.video, cover_url: %s.portada, caption: %s.descripcion, share_to_feed: true, is_ai_generated: true }) }}"%(D,D,D),cont=True); c('Falta Instagram','IG preparar')
wait('IG esperar',2420,-300,30); c('IG preparar','IG esperar')
http('IG estado',2640,-300,"={{ %s.graph }}/{{ $('IG preparar').first().json.id }}?fields=status_code,status"%A,cont=True); c('IG esperar','IG estado')
code('IG revisar',2860,-300,r'''const s = $input.first().json;
if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('Instagram rechazó el vídeo: ' + (s.status || s.status_code));
if (s.status_code !== 'FINISHED' && $runIndex >= 11) throw new Error('Instagram tarda demasiado en procesar el vídeo');
return [{ json: { listo: s.status_code === 'FINISHED' } }];''',cont=True); c('IG estado','IG revisar')
iff('IG listo',3080,-300,"={{ $json.listo }}"); c('IG revisar','IG listo'); c('IG listo','IG esperar',1)
http('IG publicar',3300,-300,"={{ %s.graph }}/{{ %s.instagram_id }}/media_publish"%(A,A),'POST',"={{ JSON.stringify({ creation_id: $('IG preparar').first().json.id }) }}",cont=True); c('IG listo','IG publicar')
code('IG apuntar',3520,-300,r'''const mem = $getWorkflowStaticData('global');
mem.ig = 'publicado'; mem.errorIG = '';
return [{ json: { red: 'Instagram', id: $input.first().json.id } }];'''); c('IG publicar','IG apuntar')
code('IG fallo',2860,-80,r'''const e = $input.first().json.error;
$getWorkflowStaticData('global').errorIG = (typeof e === 'string' ? e : (e && e.message) || 'error desconocido').slice(0, 400);
return $input.all();''')
for s in ('IG preparar','IG estado','IG revisar','IG publicar'): c(s,'IG fallo',1)
# Facebook
iff('Falta Facebook',1980,200,"={{ $json.publicar_fb }}"); c('Hay que publicar','Falta Facebook')
http('FB empezar',2200,200,"={{ %s.graph }}/{{ %s.facebook_id }}/video_reels"%(A,A),'POST',"={{ JSON.stringify({ upload_phase: 'start' }) }}",cont=True); c('Falta Facebook','FB empezar')
http('FB enviar video',2420,200,"={{ $json.upload_url }}",'POST',headers={'file_url':"={{ %s.video }}"%D},opts={'timeout':180000},cont=True); c('FB empezar','FB enviar video')
code('FB marcar envio',2640,200,r'''// Si se corta justo al publicar, no se reintenta: evita un duplicado
$getWorkflowStaticData('global').fb = 'enviado';
return $input.all();'''); c('FB enviar video','FB marcar envio')
http('FB publicar',2860,200,"={{ %s.graph }}/{{ %s.facebook_id }}/video_reels"%(A,A),'POST',"={{ JSON.stringify({ upload_phase: 'finish', video_id: $('FB empezar').first().json.video_id, video_state: 'PUBLISHED', description: %s.descripcion, is_ai_generated: true }) }}"%D,cont=True); c('FB marcar envio','FB publicar')
wait('FB esperar',3080,200,60); c('FB publicar','FB esperar')
http('FB estado',3300,200,"={{ %s.graph }}/{{ $('FB empezar').first().json.video_id }}?fields=status"%A,cont=True); c('FB esperar','FB estado')
code('FB apuntar',3520,200,r'''const mem = $getWorkflowStaticData('global');
const st = $input.first().json.status || {};
const mal = ['uploading_phase', 'processing_phase', 'publishing_phase'].filter(f => st[f] && st[f].status === 'error');
mem.fb = 'publicado';
mem.errorFB = mal.length ? 'Facebook dio error después de enviarlo: ' + JSON.stringify(st) : '';
return [{ json: { red: 'Facebook', id: $('FB empezar').first().json.video_id, estado: st } }];'''); c('FB estado','FB apuntar')
code('FB fallo',2860,420,r'''const e = $input.first().json.error;
$getWorkflowStaticData('global').errorFB = (typeof e === 'string' ? e : (e && e.message) || 'error desconocido').slice(0, 400);
return $input.all();''')
for s in ('FB empezar','FB enviar video','FB publicar','FB estado'): c(s,'FB fallo',1)

# YouTube Shorts
def yhttp(*a,**k):
    http(*a,**k); x=N[-1]
    if not TEST:
        x['parameters'].update(authentication='predefinedCredentialType',nodeCredentialType='youTubeOAuth2Api'); x['parameters'].pop('genericAuthType')
        x['credentials']={'youTubeOAuth2Api':{'id':'ytGabonsRD000001','name':'YouTube (GabonsRD)'}}
iff('Falta YouTube',1980,560,"={{ $json.publicar_yt }}"); c('Hay que publicar','Falta YouTube')
yhttp('YT canal',2200,560,"={{ %s.google }}/youtube/v3/channels?part=snippet,contentDetails&mine=true"%A,cont=True); c('Falta YouTube','YT canal')
yhttp('YT ultimos',2420,560,"={{ %s.google }}/youtube/v3/playlistItems?part=snippet&maxResults=25&playlistId={{ $json.items[0].contentDetails.relatedPlaylists.uploads }}"%A,cont=True); c('YT canal','YT ultimos')
http('YT leer titulo',2640,560,"={{ %s.titulo_url }}"%D,auth=False,opts={'timeout':60000,'response':{'response':{'responseFormat':'text','outputPropertyName':'texto'}}},cont=True); c('YT ultimos','YT leer titulo')
code('YT preparar',2860,560,r"""const d = $('Decidir').first().json;
const mem = $getWorkflowStaticData('global');
const norm = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 80).toLowerCase();
const descripcion = d.descripcion.replace(/#AprendeEnInstagram\s?/gi, '').replace(/[<>]/g, '').trim();
let titulo = $input.first().json.texto.trim().split('\n')[0].replace(/[<>]/g, '').trim();
const limpio = t => norm((t || '').replace(/#[\p{L}\d]+/gu, '').replace(/[^\p{L}\d ]/gu, ' ')).slice(0, 45);
// ya subido (por el flujo o a mano): misma descripción o mismo título
if (($('YT ultimos').first().json.items || []).some(v => norm(v.snippet.description) === norm(descripcion) || limpio(v.snippet.title) === limpio(titulo))) { mem.yt = 'publicado'; return []; }
if (titulo.length > 100) titulo = titulo.slice(0, 97).replace(/\s+\S*$/, '') + '...';
return [{ json: { cuerpo: {
  snippet: { title: titulo, description: descripcion, tags: (descripcion.match(/#[\p{L}\d]+/gu) || []).map(t => t.slice(1)), categoryId: '27', defaultLanguage: 'es', defaultAudioLanguage: 'es' },
  status: { privacyStatus: 'public', selfDeclaredMadeForKids: false, containsSyntheticMedia: true }   // etiqueta de IA
} } }];""",cont=True); c('YT leer titulo','YT preparar')
yhttp('YT empezar',3080,560,"={{ %s.google }}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status"%A,'POST',"={{ JSON.stringify($json.cuerpo) }}",headers={'X-Upload-Content-Type':'video/mp4'},opts={'timeout':60000,'response':{'response':{'fullResponse':True}}},cont=True); c('YT preparar','YT empezar')
http('YT bajar video',3300,560,"={{ %s.video }}"%D,auth=False,opts={'timeout':300000,'response':{'response':{'responseFormat':'file','outputPropertyName':'data'}}},cont=True); c('YT empezar','YT bajar video')
code('YT marcar envio',3520,560,r"""$getWorkflowStaticData('global').yt = 'enviado';   // si se corta aqui, no se reintenta
return $input.all();"""); c('YT bajar video','YT marcar envio')
yhttp('YT subir',3740,560,"={{ $('YT empezar').first().json.headers.location }}",'PUT',opts={'timeout':600000},cont=True)
N[-1]['parameters'].update(sendBody=True,contentType='binaryData',inputDataFieldName='data'); c('YT marcar envio','YT subir')
code('YT apuntar',3960,560,r"""const v = $input.first().json; const mem = $getWorkflowStaticData('global');
if (!v.id) throw new Error('YouTube no devolvió el vídeo');
mem.yt = 'publicado';
if (v.status && v.status.privacyStatus !== 'public') mem.errorYT = 'Se ha subido, pero YouTube lo ha dejado en ' + v.status.privacyStatus;
else if (v.status && v.status.containsSyntheticMedia === false) mem.errorYT = 'Se ha subido, pero sin la etiqueta de IA: ponla en YouTube Studio';
return [{ json: { red: 'YouTube', url: 'https://youtube.com/shorts/' + v.id, estado: v.status } }];""",cont=True); c('YT subir','YT apuntar')
code('YT fallo',2860,760,r"""const e = $input.first().json.error;
$getWorkflowStaticData('global').errorYT = (typeof e === 'string' ? e : (e && e.message) || 'error desconocido').slice(0, 400);
return $input.all();""")
for q in ('YT canal','YT ultimos','YT leer titulo','YT preparar','YT empezar','YT bajar video','YT subir','YT apuntar'): c(q,'YT fallo',1)
# Resumen (se ejecuta al final)
code('Resumen',1980,960,r'''// Si algo ha fallado, la ejecución sale en rojo con el motivo
const mem = $getWorkflowStaticData('global');
const errores = [mem.errorIG && 'INSTAGRAM: ' + mem.errorIG, mem.errorFB && 'FACEBOOK: ' + mem.errorFB, mem.errorYT && 'YOUTUBE: ' + mem.errorYT].filter(Boolean);
if (errores.length) throw new Error(errores.join(' | ').slice(0, 900));
return [{ json: { resultado: 'Publicado', video: mem.base, instagram: mem.ig || 'ya estaba', facebook: mem.fb || 'ya estaba', youtube: mem.yt || 'desactivado' } }];'''); c('Hay que publicar','Resumen')
wf=dict(id='gabonsrdPublicar1',name='GabonsRD - Publicar video del dia',nodes=N,connections=C,active=False,settings=dict(executionOrder='v1',timezone='Europe/Madrid',executionTimeout=840,saveManualExecutions=True),pinData={})
json.dump(wf,open('test_wf.json' if TEST else 'kit/flujo-gabonsrd.json','w'),ensure_ascii=False,indent=1)
json.dump([dict(id='metaGabonsRD0001',name='Permiso de Meta (GabonsRD)',type='httpHeaderAuth',data=dict(name='Authorization',value='OAuth SECRETO' if TEST else 'OAuth PEGA_AQUI_TU_CLAVE')),dict(id='ytGabonsRD000001',name='YouTube (GabonsRD)',type='youTubeOAuth2Api',data=dict(clientId='',clientSecret=''))],open('test_cred.json' if TEST else 'kit/credencial-vacia.json','w'),ensure_ascii=False,indent=1)
