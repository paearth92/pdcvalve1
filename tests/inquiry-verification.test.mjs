import assert from 'node:assert/strict';
import test from 'node:test';
import { INQUIRY_ACTION, verifyInquiry } from '../lib/inquiry-verification.ts';

const settings = {secret: 'test-only', hostnames: ['pdcvalve.com', 'www.pdcvalve.com']};
const valid = {success: true, action: INQUIRY_ACTION, hostname: 'pdcvalve.com'};
const respond = (o) => async () => Response.json(o);
const never = async () => { assert.fail('Unexpected verification request'); };
test('missing, blank and oversized tokens do not reach the provider', async () => {
  for (const token of [null, '', '  ', 'x'.repeat(2049)]) {
    assert.equal(await verifyInquiry(token, settings, never), 'invalid');
  }
});
test('no provider secret fails closed', async () => {
  assert.equal(await verifyInquiry('token', {...settings, secret: ''}, never), 'unavailable');
});
test('production token with matching action and host is accepted', async () => {
  assert.equal(await verifyInquiry('fresh-token', settings, async (url, options) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(options.method, 'POST');
    assert.equal(options.body.get('response'), 'fresh-token');
    assert.equal(options.body.get('secret'), settings.secret);
    return Response.json(valid);
  }), 'verified');
});
test('wrong site or action does not pass', async () => {
  for (const result of [{...valid, hostname: 'example.com'}, {...valid, action: 'other'}]) {
    assert.equal(await verifyInquiry('token', settings, respond(result)), 'invalid');
  }
});
test('expired, duplicate and rejected tokens do not pass', async () => {
  for (const code of ['timeout-or-duplicate', 'invalid-input-response']) {
    assert.equal(await verifyInquiry('token', settings, respond({success: false, 'error-codes': [code]})), 'invalid');
  }
});
test('verification outage and invalid configuration do not pass', async () => {
  assert.equal(await verifyInquiry('token', settings, async () => new Response(null, {status: 503})), 'unavailable');
  assert.equal(await verifyInquiry('token', settings, async () => { throw new Error('network'); }), 'unavailable');
  assert.equal(await verifyInquiry('token', settings, respond({success: false, 'error-codes': ['invalid-input-secret']})), 'unavailable');
});
