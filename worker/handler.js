const respond=(status,received=false)=>Response.json({received},{status,headers:{'Cache-Control':'no-store'}})
export async function enquiry(req,env){
 if(req.method!=='POST')return respond(405)
 if(req.headers.get('sec-fetch-site')==='cross-site')return respond(403)
 if(!req.headers.get('content-type')?.startsWith('application/json'))return respond(415)
 if(Number(req.headers.get('content-length'))>18000)return respond(413)
 let data
 try{const text=await req.text();if(text.length>18000)return respond(413);data=JSON.parse(text)}catch{return respond(400)}
 if(!data||data.consent!==true)return respond(400)
 const [name,email,role,message]=['name','email','role','message'].map(k=>typeof data[k]==='string'?data[k].trim():'')
 if(name.length<2||name.length>100||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<8||message.length>3000||!['Farmer or farmer group','Researcher or technical partner','Investor or supporter','Prospective carbon removal buyer','Other'].includes(role))return respond(400)
 try{
  const result=await env.DB.prepare('INSERT INTO enquiries (name,email,role,message,received_at) VALUES (?,?,?,?,?)').bind(name,email,role,message,new Date().toISOString()).run()
  if(result.success===true&&result.meta?.changes===1)return respond(201,true)
 }catch{}
 return respond(503)
}
