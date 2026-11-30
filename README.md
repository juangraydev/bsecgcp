# B-Sector GameCP frontend

See the [project README](../README.md) for configuration and startup instructions.

## Cloudflare Workers

The OpenNext Wrangler configuration targets the `bsecgcp` Worker. Its
`WORKER_SELF_REFERENCE` service must use the same name as the deployed Worker.
If the Worker name changes, update both names in `wrangler.jsonc` and the
Cloudflare build settings. Configure production environment variables and
secrets in Cloudflare; local `.env.local` values are not automatically deployed.
