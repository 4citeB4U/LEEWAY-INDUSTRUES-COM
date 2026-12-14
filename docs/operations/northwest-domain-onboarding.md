<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.PRODUCTION.DOMAIN_ONBOARDING.NORTHWEST
TAG: LEEWAY.NORTHWEST.CLOUDFLARE.DOMAIN.RUNBOOK
5WH:
WHAT = Portable procedure for onboarding Northwest-provisioned customer domains to LeeWay-managed Cloudflare DNS.
WHY = Preserve registrar ownership while moving authoritative DNS to the customer-approved Cloudflare zone.
WHO = LeeWay operator, customer/registrar account owner, Northwest Registered Agent, and Cloudflare.
WHERE = LeeWay ecosystem domain-onboarding documentation.
WHEN = 2026-12-14 (America/Chicago).
HOW = Verify registrar source, prepare/import records, change nameservers at the authenticated registrar portal, verify public NS, then verify Cloudflare activation.
-->

# Northwest-provisioned domain onboarding

## Verified source evidence

For `leewayindustrues.com`, Northwest Registered Agent's authenticated concierge confirmed:

- The domain is registered on the Northwest account under company **Leonard Lee**.
- Status is active; expiration is **2027-07-29**; auto-renew and WHOIS privacy are enabled.
- The Northwest portal path is **Domains → leewayindustrues.com → Nameservers**.
- Northwest has no external MCP/API for account management; registrar actions remain manual in its portal or concierge.
- The registrar-side nameserver update was completed to:
  - `ganz.ns.cloudflare.com`
  - `may.ns.cloudflare.com`

No passwords, one-time codes, API tokens, or private keys belong in this record.

## Acceptance evidence

Public DNS was queried against both Cloudflare and Google recursive resolvers on 2026-12-14:

```text
leewayindustrues.com. NS ganz.ns.cloudflare.com
leewayindustrues.com. NS may.ns.cloudflare.com
```

Cloudflare then displayed **“Your domain is now protected by Cloudflare”** and **Domain Registration: Registrar DomainRegistry.com** for the zone.

The Cloudflare zone retained the imported website, mail, SPF, DMARC, and ACME records (11 records total). The Cloudflare zone is the authoritative DNS control plane after registrar delegation.

## Customer onboarding loop

1. Identify the actual registrar from RDAP/registrar evidence; do not infer it from the hosting provider.
2. Confirm the customer is authenticated in the registrar portal and that the domain is unlocked/active.
3. Create or select the customer’s Cloudflare zone.
4. Import and review existing DNS records before cutover. Preserve website, mail, verification, SPF, DKIM, and DMARC records.
5. Record the Cloudflare-assigned nameservers.
6. Change nameservers only in the authenticated registrar portal or through the registrar’s authenticated concierge.
7. Verify with at least two public resolvers:
   `nslookup -type=NS <domain> 1.1.1.1`
   `nslookup -type=NS <domain> 8.8.8.8`
8. Confirm the Cloudflare zone reports active/protected.
9. Test the website, TLS, mail delivery, and required verification records.
10. Preserve the registrar confirmation, DNS output, timestamp, zone identifier, and unresolved propagation state as the onboarding receipt.

## Operating boundaries

- Northwest remains the registrar account authority for domains it provisioned.
- Cloudflare becomes DNS authority only after nameserver delegation is changed.
- Northflank or WordPress may remain the website origin; they do not replace registrar control.
- Never remove mail records during a DNS migration unless the customer explicitly authorizes mail retirement.
- Do not store registrar credentials or Cloudflare tokens in LeeWay documentation.
- A pending Cloudflare zone is not production-active until public NS verification and Cloudflare activation both pass.

## Live post-cutover validation (2026-12-14, America/Chicago)

- `nslookup -type=NS leewayindustrues.com 1.1.1.1` returned `ganz.ns.cloudflare.com` and `may.ns.cloudflare.com`.
- `https://leewayindustrues.com` returned HTTP 200.
- `https://www.leewayindustrues.com` returned HTTP 200.
- MX resolution returned `mailserver.businessidentity.llc` with priority 10.
- SPF resolution returned `v=spf1 a mx include:spf.postal.businessidentity.llc ~all`.
- DMARC resolution returned `v=DMARC1; p=quarantine` with the configured reporting addresses.
- Cloudflare overview displayed **Your domain is now protected by Cloudflare**.

