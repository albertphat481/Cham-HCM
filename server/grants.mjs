import {problem} from './storage.mjs';

export const validID=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
export const grantTTL=30*86400000;

// Separate, private objects. Never included in the media library or the website.
export function grantStore({url,key}) {
  const base=url+'/storage/v1/object/';
  const prefix='cham-private/oauth-v1/';
  async function call(path,body) {
    const res=await fetch(base+path,{
      headers:{apikey:key,'Content-Type':'application/json','Cache-Control':'no-store'},
      method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
      redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)
    });
    const result=await res.json().catch(()=>null);
    if(!res.ok) {
      if(!body&&(res.status===404||result?.statusCode==='404'||result?.error==='not_found'))return null;
      if(body&&(res.status===409||result?.statusCode==='409'))throw problem(409,'Yêu cầu đã được xử lý.');
      throw problem(502,'Không đọc được trạng thái cấp quyền.');
    }
    if(!result)throw problem(502,'Không có trạng thái cấp quyền.');
    return result;
  }
  function path(type,id){
    if(!validID(id)||!['request','decision','revoked','used'].includes(type))throw problem(400,'Mã không hợp lệ.');
    return prefix+type+'/'+id+'.json';
  }
  return {
    read:(type,id)=>call('authenticated/'+path(type,id)+'?v='+Date.now()),
    create:(type,id,data)=>call(path(type,id),data),
    async list() {
      const results=[];
      for(let offset=0;offset<1000;offset+=100){
        const rows=await call('list/cham-private',{prefix:'oauth-v1/decision/',limit:100,offset,sortBy:{column:'created_at',order:'desc'}});
        for(const row of rows){
          if(!/^[a-f0-9]{32}\.json$/.test(row.name))continue;
          const id=row.name.slice(0,-5);
          const d=await this.read('decision',id);
          if(d?.approved&&d.until>Date.now()&&!await this.read('revoked',id))results.push({id,created:d.created,until:d.until});
        }
        if(rows.length<100)break;
      }
      return results;
    }
  };
}

export function adminGrants(app,config) {
  if(!config.local||config.storage!=='supabase')return;
  const db=grantStore(config);
  app.get('/api/admin/grants',async(req,res)=>res.json(await db.list()));
  app.post('/api/admin/grants',async(req,res)=>{
    const {id,action}=req.body||{};
    if(!validID(id))throw problem(400,'Nhập đúng mã hiển thị ở trang kết nối ChatGPT.');
    if(action==='revoke'){
      if(!await db.read('decision',id))throw problem(404,'Không có quyền kết nối này.');
      await db.create('revoked',id,{at:Date.now()});
      return res.json({revoked:true});
    }
    const request=await db.read('request',id);
    if(!request||request.expires<Date.now())throw problem(410,'Mã đã hết hạn hoặc không đúng.');
    if(await db.read('decision',id))throw problem(409,'Mã này đã được xử lý.');
    if(action==='check')return res.json({id,expires:request.expires,redirect:request.redirect});
    if(!['allow','deny'].includes(action))throw problem(400,'Thao tác không hợp lệ.');
    await db.create('decision',id,{approved:action==='allow',created:Date.now(),until:Date.now()+grantTTL});
    res.json({approved:action==='allow'});
  });
}
