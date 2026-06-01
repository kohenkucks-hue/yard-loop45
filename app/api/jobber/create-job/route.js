export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { requireAdmin } from '../../../lib/adminAuth'
import { jobberGraphql } from '../../../lib/jobber'

const CREATE_JOB_MUTATION = `mutation YardLoopCreateJob($input: JobCreateInput!) { jobCreate(input: $input) { job { id title } userErrors { message path } } }`

function normalizeJob(job={}){
  return {
    title: String(job.service || job.title || 'Yard Loop Service').trim(),
    customerName: String(job.customerName || job.name || '').trim(),
    address: String(job.address || job.propertyAddress || '').trim(),
    notes: String(job.notes || '').trim(),
    due: String(job.due || '').trim(),
    jobberClientId: String(job.jobberClientId || job.clientId || '').trim(),
  }
}

export async function POST(req){
  const denied = requireAdmin(req)
  if(denied) return denied
  const job = await req.json().catch(()=>({}))
  const j = normalizeJob(job)
  try{
    // First-pass Jobber job/work-order creation. Field mapping may need adjustment after a real Jobber test account confirms app scopes/schema.
    const input = {
      title: j.title,
      instructions: [j.customerName, j.address, j.notes].filter(Boolean).join('\n'),
    }
    if(j.jobberClientId) input.clientId = j.jobberClientId
    if(j.due) input.schedule = { startAt: j.due }
    const result = await jobberGraphql(CREATE_JOB_MUTATION, { input })
    const userErrors = result?.data?.jobCreate?.userErrors || []
    if(userErrors.length) return NextResponse.json({ ok:false, userErrors, result, note:'Jobber jobCreate field mapping may need adjustment for your app/account.' }, { status:400 })
    const jobberJobId = result?.data?.jobCreate?.job?.id || ''
    return NextResponse.json({ ok:true, jobberJobId, result, note:'CRM job was sent to Jobber jobCreate. Verify in Jobber test account before production.' }, { headers:{'Cache-Control':'no-store'} })
  }catch(e){
    return NextResponse.json({ ok:false, error:e.message, note:'Jobber job creation schema/scopes may need adjustment after sandbox testing.' }, { status:500, headers:{'Cache-Control':'no-store'} })
  }
}
