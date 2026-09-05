# Architecture séparée : Laravel (API) + React (front autonome)

## Structure finale

Deux projets distincts, chacun avec son propre `npm`/serveur :

```
suivi-collaborateur/        <- ton projet Laravel actuel (devient pure API)
frontend/                   <- nouveau projet React (Vite), séparé
```

## 1. Créer le projet React

Si ce n'est pas déjà fait, à côté de ton dossier Laravel (pas dedans) :

```
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install react-router-dom axios
npm install -D tailwindcss @tailwindcss/vite
```

Copie les fichiers livrés dans `frontend/src/` en respectant l'arborescence :

```
frontend/src/lib/api.js
frontend/src/context/AuthContext.jsx
frontend/src/components/RouteProtegee.jsx
frontend/src/components/tasks/TaskList.jsx
frontend/src/components/tasks/TaskForm.jsx
frontend/src/pages/Login.jsx
frontend/src/pages/Taches.jsx
frontend/src/pages/NouvelleTache.jsx
frontend/src/App.jsx
frontend/src/main.jsx
```

Crée un fichier `frontend/.env` :

```
VITE_API_URL=http://localhost:8000
```

## 2. Configurer Laravel comme pure API

### Sanctum (authentification par session, pas par token)

```
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

### CORS — le point le plus souvent mal configuré

Dans `config/cors.php` :

```php
'paths' => ['api/*', 'sanctum/csrf-cookie'],
'allowed_methods' => ['*'],
'allowed_origins' => ['http://localhost:5173'], // port par défaut de Vite
'allowed_headers' => ['*'],
'supports_credentials' => true, // OBLIGATOIRE pour Sanctum SPA
```

Dans `.env` :

```
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost 
```

Sans `supports_credentials = true` et sans le bon `SANCTUM_STATEFUL_DOMAINS`,
tu auras des erreurs 401 malgré un login qui semble réussir — c'est
l'erreur la plus fréquente sur ce genre d'architecture.

### Routes

- Copie `AuthController.php` dans `app/Http/Controllers/Api/`
- Remplace le contenu de `routes/api.php` par celui de `routes.additions.php`
- **Supprime ou vide `routes/web.php`** des routes `taches.*` qu'on avait
  ajoutées précédemment pour Blade — elles ne servent plus à rien, Laravel
  ne sert plus aucune page HTML pour cette partie.

## 3. Lancer les deux projets

Deux terminaux séparés :

```
# Terminal 1 - backend
cd suivi-collaborateur
php artisan serve

# Terminal 2 - frontend
cd frontend
npm run dev
```

React tourne sur `http://localhost:5173`, Laravel sur `http://localhost:8000`.
Tu navigues sur le port React (5173) dans le navigateur — c'est lui qui
appelle Laravel en arrière-plan.

## Comment fonctionne l'authentification ici

1. React appelle `GET /sanctum/csrf-cookie` (fait automatiquement dans
   `login()` du contexte d'auth) → Laravel pose un cookie CSRF.
2. React envoie `POST /api/login` avec email/mot de passe → Laravel crée
   une session et renvoie un cookie de session.
3. Toutes les requêtes suivantes (`/api/taches`, etc.) envoient ce cookie
   automatiquement grâce à `withCredentials: true` dans `api.js`.
4. Laravel reconnaît la session grâce à Sanctum et sait qui fait la requête.

Pas de token JWT à stocker ni à gérer manuellement — c'est le mode "SPA"
de Sanctum, plus simple et plus sûr pour ce cas (un seul frontend de
confiance, pas d'app mobile pour l'instant).

## Prochaine étape suggérée

Une fois que le login + la liste des tâches fonctionnent bout en bout,
on ajoute l'écran "Suivi du temps" sur le même modèle (contrôleur API +
page React + route protégée).
