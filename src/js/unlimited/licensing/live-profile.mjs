import { profile, need } from './premium-contract.mjs';
import trust from './live-trust.json' with { type: 'json' };

need(trust.price === 'price_1UrndpIEPFzcNfEOrqMYdELG');
export const licensingProfile = {
	...profile('live', 'baracrmlfizliuujmdez', trust.root),
	price: trust.price,
};

export function rpcEndpoint(p) {
  need(p.mode === 'live' && p.issuer === licensingProfile.issuer);
  return licensingProfile.issuer;
}
