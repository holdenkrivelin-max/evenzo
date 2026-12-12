import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server'
import { bumpCounter, FloorError, getTraderAuth, setChallenge, takeChallenge } from './store'

export function rp(req: Request) {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? 'localhost').split(',')[0].trim()
  const rpID = host.split(':')[0]
  const proto = (req.headers.get('x-forwarded-proto') ?? (rpID === 'localhost' ? 'http' : 'https')).split(',')[0].trim()
  return { rpID, origin: `${proto}://${host}` }
}

export async function registrationOptions(req: Request, traderId: string) {
  const t = getTraderAuth(traderId)
  if (t.verified) throw new FloorError('Your Tag is already verified', 409)
  const opts = await generateRegistrationOptions({
    rpName: 'Evenzo',
    rpID: rp(req).rpID,
    userName: t.tag,
    userDisplayName: `${t.name} · ${t.tag}`,
    userID: new Uint8Array(new TextEncoder().encode(t.id)),
    attestationType: 'none',
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
  })
  setChallenge(traderId, opts.challenge)
  return opts
}

export async function verifyRegistration(req: Request, traderId: string, response: unknown) {
  const expectedChallenge = takeChallenge(traderId)
  const { rpID, origin } = rp(req)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const v = await verifyRegistrationResponse({ response: response as any, expectedChallenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true }).catch((e: Error) => {
    throw new FloorError(`The device check did not pass: ${e.message}`)
  })
  if (!v.verified || !v.registrationInfo) throw new FloorError('The device check did not pass')
  const c = v.registrationInfo.credential
  return { credentialId: c.id, publicKey: Buffer.from(c.publicKey).toString('base64url'), counter: c.counter, transports: c.transports as string[] | undefined }
}

export async function authenticationOptions(req: Request, traderId: string) {
  const t = getTraderAuth(traderId)
  if (!t.verified) throw new FloorError('Verify your Digital ID Tag first', 403)
  const opts = await generateAuthenticationOptions({
    rpID: rp(req).rpID,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    allowCredentials: [{ id: t.verified.credentialId, transports: t.verified.transports as any }],
    userVerification: 'required',
  })
  setChallenge(traderId, opts.challenge)
  return opts
}

/** Proves the person acting right now is the verified owner of the Tag (fresh passkey + biometric/PIN). */
export async function requirePasskey(req: Request, traderId: string, response: unknown) {
  const t = getTraderAuth(traderId)
  if (!t.verified) throw new FloorError('Verify your Digital ID Tag first', 403)
  if (!response) throw new FloorError('Confirm it is you with your passkey', 401)
  const expectedChallenge = takeChallenge(traderId)
  const { rpID, origin } = rp(req)
  const v = await verifyAuthenticationResponse({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    response: response as any,
    expectedChallenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    credential: { id: t.verified.credentialId, publicKey: Buffer.from(t.verified.publicKey, 'base64url'), counter: t.verified.counter, transports: t.verified.transports as any },
    requireUserVerification: true,
  }).catch((e: Error) => {
    throw new FloorError(`The passkey check did not pass: ${e.message}`, 401)
  })
  if (!v.verified) throw new FloorError('The passkey check did not pass', 401)
  bumpCounter(traderId, v.authenticationInfo.newCounter)
}
