export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { requireAdmin } from '../../../lib/adminAuth'

function twilioConfigured(){ return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER) }

export async function POST(req){
  const denied = requireAdmin(req)
  if(denied) return denied
  if(!twilioConfigured()) return NextResponse.json({ ok:false, error:'Missing Twilio env vars.' }, { status:400 })
  const body = await req.json().catch(()=>({}))
  if(!body.consentConfirmed) return NextResponse.json({ ok:false, error:'SMS consent is required before sending Yard Loop texts.' }, { status:400 })
  if(!body.to || !body.message) return NextResponse.json({ ok:false, error:'Missing to or message.' }, { status:400 })
  try{
    const sid = process.env.TWILIO_ACCOUNT_SID
    const token = process.env.TWILIO_AUTH_TOKEN
    const auth = Buffer.from(`${sid}:${token}`).toString('base64')
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method:'POST',
      headers:{ 'Authorization':`Basic ${auth}`, 'Content-Type':'application/x-www-form-urlencoded' },
      body:new URLSearchParams({ From:process.env.TWILIO_FROM_NUMBER, To:body.to, Body:body.message }),
      cache:'no-store'
    })
    const json = await res.json().catch(()=>({}))
    if(!res.ok) throw new Error(json.message || `Twilio send failed (${res.status})`)
    return NextResponse.json({ ok:true, sid:json.sid, status:json.status }, { headers:{'Cache-Control':'no-store'} })
  }catch(e){
    return NextResponse.json({ ok:false, error:e.message }, { status:500, headers:{'Cache-Control':'no-store'} })
  }
}
