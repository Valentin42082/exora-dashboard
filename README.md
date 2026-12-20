# Exora Dashboard

Nouvelle interface web Exora, construite avec React et Vite.

## Développement

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
```

Le dossier de sortie est `dist/`, à publier sur Cloudflare Pages.

## État actuel

Cette première version est une maquette interactive avec données de démonstration.
La connexion Discord OAuth2, l'API Python sur Orion Hosting et les données réelles du bot ne sont pas encore branchées.

Ne place jamais de token Discord, secret OAuth ou clé API dans le code frontend.
