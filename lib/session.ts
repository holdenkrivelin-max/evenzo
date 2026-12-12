import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { FloorError, ready, traderIdForSession } from './store'

export const SESSION_COOKIE = 'evz_session'

export async function currentTraderId() {
  await ready()
  const jar = await cookies()
  return traderIdForSession(jar.get(SESSION_COOKIE)?.value)
}

export async function requireTraderId() {
  const id = await currentTraderId()
  if (!id) throw new FloorError('Join the floor first', 401)
  return id
}

export async function readJson(req: Request) {
  try {
    const body = await req.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error()
    return body as Record<string, unknown>
  } catch {
    throw new FloorError('Invalid request body')
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof FloorError) {
    return NextResponse.json({ error: error.message }, { status: error.status })
  }
  console.error('[evenzo]', error)
  return NextResponse.json({ error: 'Something went wrong on the floor' }, { status: 500 })
}
