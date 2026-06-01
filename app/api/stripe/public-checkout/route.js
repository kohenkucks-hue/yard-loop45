export const dynamic = 'force-dynamic'
import { readJsonBlob } from '../../../lib/blobJson.js'
import { stripeRequest, stripeMode } from '../../../lib/stripeApi.js'
const checkoutAttempts = globalThis.__yardLoopCheckoutAttempts || (globalThis.__yardLoopCheckoutAttempts = new Map())
function rateLimit(req){
  const ip=(req.headers.get('x-forwarded-for')||req.headers.get('x-real-ip')||'unknown').split(',')[0].trim()
  const now=Date.now(), windowMs=60*60*1000
  const row=checkoutAttempts.get(ip)||{count:0,start:now}
  if(now-row.start>windowMs){row.count=0;row.start=now}
  row.count+=1;checkoutAttempts.set(ip,row)
  return row.count<=20
}
function failedAttemptAllowed(req){
  const ip=(req.headers.get('x-forwarded-for')||req.headers.get('x-real-ip')||'unknown').split(',')[0].trim()+':failed'
  const now=Date.now(), windowMs=60*60*1000
  const row=checkoutAttempts.get(ip)||{count:0,start:now}
  if(now-row.start>windowMs){row.count=0;row.start=now}
  row.count+=1;checkoutAttempts.set(ip,row)
  return row.count<=5
}
export async function POST(req){
  if(!rateLimit(req)) return Response.json({ok:false,error:'Too many checkout attempts. Please try again later.'},{status:429})
  const {customerId='',token=''}=await req.json().catch(()=>({}))
  const crm=await readJsonBlob('yard-loop-rep-portal.json',{customers:[]})
  const customer=(crm.customers||[]).find(c=>c.id===customerId&&c.checkoutToken===token)
  if(!customer){
    if(!failedAttemptAllowed(req)) return Response.json({ok:false,error:'Too many invalid checkout attempts. Please try again later.'},{status:429})
    return Response.json({ok:false,error:'Invalid or expired checkout link.'},{status:403})
  }
  if(customer.checkoutTokenExpiresAt && Date.now()>new Date(customer.checkoutTokenExpiresAt).getTime()) return Response.json({ok:false,error:'This checkout link has expired. Please contact Yard Loop for a new payment link.'},{status:403})
  const origin=req.headers.get('origin')||process.env.NEXT_PUBLIC_SITE_URL||'https://www.yard-loop.com'
  const amount=Math.round(Number(customer.monthly||0)*100)
  const priceId=process.env.STRIPE_MONTHLY_PRICE_ID
  const params={mode:priceId?'subscription':'payment',success_url:`${origin}/thank-you?stripe=success`,cancel_url:`${origin}/checkout?customerId=${encodeURIComponent(customerId)}&token=${encodeURIComponent(token)}`,'metadata[source]':'yard-loop-public-checkout','metadata[customerId]':customer.id,'metadata[customerEmail]':customer.email||'','metadata[customerName]':customer.name||''}
  if(customer.email) params.customer_email=customer.email
  if(priceId){params['line_items[0][price]']=priceId;params['line_items[0][quantity]']='1'}
  else{if(!amount||amount<50) return Response.json({ok:false,error:'Customer monthly amount is too low for checkout.'},{status:400});params['line_items[0][price_data][currency]']='usd';params['line_items[0][price_data][product_data][name]']='Yard Loop Monthly Plan';params['line_items[0][price_data][unit_amount]']=String(amount);params['line_items[0][quantity]']='1'}
  const session=await stripeRequest('checkout/sessions',params)
  return Response.json({ok:true,mode:stripeMode(),checkoutUrl:session.url})
}
