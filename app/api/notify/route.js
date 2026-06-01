export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { sendLeadEmail, emailConfigStatus } from '../../lib/leadEmail'

export async function GET(){
  const status = emailConfigStatus()
  return NextResponse.json({
    ok: status.resendApiKeyPresent,
    resendApiKeyPresent: status.resendApiKeyPresent,
    notifyEmail: status.notifyEmail,
    fromEmail: status.fromEmail,
    message: status.resendApiKeyPresent
      ? 'Resend API key is present. Submit a test lead from the website to confirm delivery.'
      : 'Missing RESEND_API_KEY in Vercel Environment Variables.'
  })
}

export async function POST(req){
  try{
    const lead = await req.json().catch(()=>({}))
    const result = await sendLeadEmail(lead)
    return NextResponse.json(result.ok ? { ok:true, email:result } : { ok:false, email:result }, { status: result.ok ? 200 : 500 })
  }catch(e){
    return NextResponse.json({ ok:false, note:'Notification error: '+e.message }, { status:500 })
  }
}
