# Objection Dossier — redis-licensing (v1)

> A structured set of arguments against shipping, generated from a simulated run. Not a prediction. Take the objections, test the top ones with a real human, and ship or stop on what you learn.

## The objections, most damaging first

### 1. Licences are not OSI-approved, so corporate procurement policy excludes Redis — blast radius: HIGH

Both RSALv2 and SSPLv1 are explicitly not OSI-approved, which means any approved-licence list written against the OSI definition stops clearing Redis by default (po_5). That converts a routine dependency upgrade into a legal review, and legal teams cannot accept SSPLv1's exposure either (po_12). In the simulation this landed immediately: seven of eight personas ended up opposed to Redis, the population split 7 opponents to 0 supporters, and the strongest opposition quotes are exactly the procurement and licence-approval points (po_6). If enterprise buyers cannot procure it, the change shrinks Redis's own commercial pipeline rather than protecting it.

*Threatens:* The decision to make Redis 7.4+ the default download that enterprises are expected to adopt.

*Evidence:* `po_5`, `po_12`, `po_6`

### 2. Managed-service lock-in becomes the only compliant path — blast radius: HIGH

The announcement permits internal use but requires a commercial agreement from anyone who hosts or embeds Redis as a competitive offering. In practice the only sanctioned way to sell hosted Redis is now a Redis partnership, and Redis writes the definition of "competitive offering" itself (po_6). Practitioners saw the funnel immediately: under RSALv2 a managed offering is forbidden outright, while SSPLv1 allows it only if you publish the entire service stack, so most operators will simply pay Redis instead (po_10, po_12). That turns a licence change into a market-structure change in Redis's favour.

*Threatens:* The decision to restrict managed-service redistribution rather than sell the same terms to every operator.

*Evidence:* `po_6`, `po_10`, `po_12`

### 3. Cloud providers get terms while smaller competitors cannot play — blast radius: HIGH

The announcement names cloud service providers as the target and says they may deliver Redis 7.4 only after agreeing licensing terms, yet the practical effect is that large providers can negotiate while smaller hosts and startups cannot (po_1). Critics read the asymmetry as the point: Redis sells permission to compete in the cache market, and the announcement's own example is a Microsoft partnership (po_2). Once the perception is "cloud giants cut a deal, everyone else is locked out", the licence is read as rent-seeking rather than sustainability, which is exactly the framing in the strongest negative posts (po_6, po_10).

*Threatens:* The decision to enforce the competitive-offering restriction unevenly between large cloud vendors and smaller operators.

*Evidence:* `po_1`, `po_2`, `po_6`

### 4. SSPLv1 copyleft reaches your whole service stack — blast radius: HIGH

SSPLv1 is AGPL-derived with Section 13 rewritten so that offering the software as a service obliges you to release the source of the whole service: management, monitoring, backup, storage and hosting layers (po_10). For a vendor embedding Redis in a managed product this is not a cache compliance task, it is a disclosure obligation over proprietary infrastructure (po_12). That is why even sympathetic operators concluded neither licence is a comfort blanket and that anything customer-facing needs a business decision before 7.4 ships (po_16).

*Threatens:* The decision to offer SSPLv1 as the copyleft half of the dual licence for embedded and managed use cases.

*Evidence:* `po_10`, `po_12`, `po_16`

### 5. Exit costs rise as BSD security patches end — blast radius: MEDIUM

Releases before the change stay BSD indefinitely, but critical security fixes are only backported until Redis Community Edition 9.0, so pinning on 7.2 buys time rather than safety (po_14). Migrating ~400 nodes is a programme, not an upgrade, and every future upgrade becomes a licence decision (po_14). The community response is therefore to fund a fork and keep the last permissively licensed tree alive (po_3), which splits maintenance effort and leaves stragglers on an unfunded branch.

*Threatens:* The decision to end security support for the BSD line at Community Edition 9.0.

*Evidence:* `po_14`, `po_3`, `po_2`

### 6. Ambiguous 'internal' and 'competitive' boundaries create standing legal risk — blast radius: MEDIUM

The rules turn on whether the consumer is inside your organisation and whether your product significantly overlaps Redis's commercial offerings, and both tests are decided in Redis's favour (po_1). Platform teams hit the boundary in ordinary situations: a caching layer later exposed to a sister company, a JV, a customer or a contractor flips the licence underneath them (po_8, po_9). Even a harmless student project has to work out where "non-commercial side project" ends and "competitive offering" begins (po_4). That ambiguity is a permanent compliance burden, not a one-time review.

*Threatens:* The decision to ship wording whose key boundary terms are defined by Redis rather than by objective criteria.

*Evidence:* `po_1`, `po_8`, `po_9`

### 7. New trademark naming rules impose a hidden cleanup cost — blast radius: LOW

The FAQ forbids using "Redis" or "for Redis" in a product name while allowing descriptive compatibility claims. Practitioners immediately asked how far that reaches into tutorials, example configs, client wrappers and side projects (po_19), and whether an older source-available decision is being relabelled as something new (po_11). None of that cleanup is budgeted, and it lands on the same small maintainers who cannot afford legal review (po_4).

*Threatens:* The decision to enforce product-name restrictions alongside the licence change without publishing a safe-harbour list.

*Evidence:* `po_19`, `po_11`, `po_4`

## The critic who hates this most

**@elise_defends**: "Redis was the default cache because it was boring and free under BSD; now it is source-available under two licences that let Redis decide who gets to compete, and calling that "community edition" does not make it open source."

## The counter-case — why ship anyway

The case for shipping is stronger than the backlash suggests. Redis spent fifteen years under BSD and gave away more technology than it monetised, while the majority of its commercial sales flowed through cloud providers that commoditised its work without paying for it. Nothing changes for the ordinary developer running Redis internally: the code is still downloadable, modifiable and redistributable under a permissive non-copyleft option, and the modules were already under these licences well before this announcement, with more than half of redis.io downloads coming from Redis Stack. Dual licensing also removes the packaging contortions that forced the company to keep core and Stack apart, letting search, JSON, vector and time-series ship in one free package. Security patches continue on the BSD releases until Community Edition 9.0, so existing users have years of runway. And the competitive-offering restriction is narrowly drawn: it targets products sold against Redis Enterprise or Redis Cloud, not integrators, consultants, client libraries or internal platform teams. On its own terms, this is a defensible attempt to keep a free core alive while charging the largest beneficiaries.

## The weakest load-bearing claim

**Claim:** That the change leaves self-hosted, internal use untouched and only affects managed-service competitors.

**Breaking question:** Which Redis instances in your estate are reachable by a separate legal entity, a customer, a JV or a contractor, and can you document that answer today?

## Test plan — five questions for a real human, ranked

1. **Ask a procurement or OSS-policy owner: does your approved-licence list accept RSALv2 or SSPLv1, and can legal clear them without a commercial agreement?**
   - Decides: Decides whether the procurement-exclusion branch is real for your own organisation or only theoretical.
   - Do not ship if: They say neither licence is acceptable and no commercial terms are on offer.
2. **Ask your platform lead: is any Redis instance exposed to a separate legal entity, a customer, a JV or a contractor?**
   - Decides: Decides whether your use is genuinely internal or already inside the competitive-offering definition.
   - Do not ship if: They identify such exposure and Redis will not extend a partnership to cover it.
3. **Ask a cloud provider product manager: would you sign Redis's licensing terms for a managed Redis offering, and at what effective price?**
   - Decides: Decides whether the cloud-provider branch resolves into licensed deals or into public conflict.
   - Do not ship if: They refuse terms and announce a fork or a competing cache instead.
4. **Ask a senior engineer: could your managed stack actually be published under SSPLv1 without disclosing proprietary management or monitoring layers?**
   - Decides: Decides whether the SSPLv1 whole-stack obligation is survivable for your architecture.
   - Do not ship if: They confirm disclosure would expose core proprietary infrastructure.
5. **Ask a fork maintainer or distributor: is there a viable, security-patched BSD-line alternative with a credible team behind it?**
   - Decides: Decides whether the exit path exists before the 7.2 security-patch runway closes.
   - Do not ship if: No maintained alternative exists and the patch deadline is inside your planning horizon.

---
*Method: Murmur adversarial-critic mode. Personas are invented, sentiment is lexical, the projection band is slope sensitivity. See METHODOLOGY.md. Every post id above resolves in this world's database; every number was verified against the run.*