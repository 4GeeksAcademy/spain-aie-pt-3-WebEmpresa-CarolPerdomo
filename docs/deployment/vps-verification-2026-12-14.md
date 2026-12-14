# VPS deployment verification (2026-12-14)

## Initial state

Before deployment, Docker was not installed and HTTP checks on ports 8000, 3000, and 3001 returned `000` (connection refused).

## Deployment and verification

- Installed Docker Engine and the Compose plugin from Docker's official Ubuntu package repository.
- Cloned the repository's Docker branch to `/opt/nexova`, built the API and UI images, and started the Compose stack.
- The VPS has about 957 MiB RAM. The first UI image build was stopped by the kernel for memory pressure; a 3 GiB swap file was added and its persistent `/etc/fstab` entry was verified.
- `docker compose ps` showed the API healthy and the combined website/backoffice UI running.
- Requests from the VPS to `127.0.0.1:8000`, `:3000`, and `:3001` each returned HTTP `200`.
- Compose ports are bound to loopback. The demo is intended to be reached through an SSH tunnel; these development servers are not exposed publicly.

## Configuration limits

The local ignored `.env` was not copied to the VPS. A private deployment `SECRET_KEY` was generated there, but `DATABASE_URL` and `RESEND_API_KEY` were not configured. Therefore the HTTP checks verify service availability and page responses only; database-backed inventory and outbound email were not verified.

No reboot was performed. The active swap file and its persistent configuration were checked without rebooting.
