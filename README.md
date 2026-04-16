# n8n-nodes-elfsquad

n8n community node for [Elfsquad CPQ](https://www.elfsquad.io) — entity CRUD, function invocation, and webhook triggers via the Elfsquad Data API.

## Nodes

### Elfsquad

Interact with the Elfsquad Data API:

- **Entity** — Create, Read, Update, Delete, and Get Many (with OData query support)
- **Function** — Invoke custom functions

### Elfsquad Trigger

Starts a workflow when an Elfsquad event occurs via webhooks.

## Credentials

This node uses OAuth2 authentication. You will need to configure an OAuth2 application in the [Elfsquad Integration Studio](https://app.elfsquad.io).

## Installation

### Community Nodes

1. Go to **Settings > Community Nodes** in your n8n instance
2. Select **Install a community node**
3. Enter `n8n-nodes-elfsquad`
4. Confirm the installation

### Manual Installation

```bash
cd ~/.n8n/nodes
npm install n8n-nodes-elfsquad
```

Restart n8n after installation.

## Resources

- [Elfsquad Documentation](https://docs.elfsquad.io)
- [n8n Community Nodes Documentation](https://docs.n8n.io/integrations/community-nodes/)
