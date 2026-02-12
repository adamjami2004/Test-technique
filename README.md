# Task Management API

Une API simple de gestion de tâches construite avec TypeScript, Express et Vitest.

## Installation
```bash
npm install
```

## Exécution

### Mode développement
```bash
npm run dev
```

Le serveur démarre sur `http://localhost:3000`


### Tests
```bash
npm test
```

Avec UI :
```bash
npm run test:ui
```

## Exemples d'utilisation

### Créer une tâche
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Ma tâche","description":"Description","labels":["urgent"]}'
```

Response (201) :
```json
{
  "id": "task_1707XXX_abc123",
  "title": "Ma tâche",
  "description": "Description",
  "labels": ["urgent"],
  "status": "todo",
  "createdAt": "2025-02-11T12:00:00.000Z",
  "updatedAt": "2025-02-11T12:00:00.000Z"
}
```

### Récupérer une tâche
```bash
curl http://localhost:3000/tasks/task_1707XXX_abc123
```

### Mettre à jour une tâche
```bash
curl -X PATCH http://localhost:3000/tasks/task_1707XXX_abc123 \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'
```

### Supprimer une tâche
```bash
curl -X DELETE http://localhost:3000/tasks/task_1707XXX_abc123
```

Response (204) : Pas de contenu

### Lister les tâches
```bash
curl "http://localhost:3000/tasks"
```

#### Avec filtres
```bash
# Par statut
curl "http://localhost:3000/tasks?status=done"

# Par label
curl "http://localhost:3000/tasks?label=urgent"

# Pagination
curl "http://localhost:3000/tasks?limit=10"

# Tri
curl "http://localhost:3000/tasks?sortBy=dueAt&sortOrder=asc"
```

Response (200) :
```json
{
  "items": [
    {
      "id": "task_1707XXX_abc123",
      "title": "Ma tâche",
      "status": "done",
      "createdAt": "2025-02-11T12:00:00.000Z",
      "updatedAt": "2025-02-11T12:30:00.000Z"
    }
  ],
  "nextCursor": "dGFza18xNzA3WFhYX2FiYzEyMw=="
}
```

## Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/tasks` | Créer une tâche |
| GET | `/tasks/:id` | Récupérer une tâche |
| PATCH | `/tasks/:id` | Mettre à jour une tâche |
| DELETE | `/tasks/:id` | Supprimer une tâche |
| GET | `/tasks` | Lister les tâches |

## Codes HTTP

- `201` : Création réussie
- `200` : Lecture/Mise à jour/Liste réussies
- `204` : Suppression réussie (pas de contenu)
- `400` : Erreur de validation
- `404` : Ressource non trouvée
- `500` : Erreur serveur

## Format d'erreur
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required and cannot be empty"
  }
}
```

## Architecture
```
src/
├── domain/           # Logique métier (indépendante d'Express)
│   ├── services/
│   │   └── TaskService.ts
│   └── types.ts
├── http/             # Couche HTTP
│   ├── controllers/
│   │   └── TaskController.ts
│   ├── middleware/
│   │   └── errorHandler.ts
│   └── routes.ts
├── utils/            # Utilitaires
│   ├── validation.ts
│   └── errors.ts
└── index.ts          # Entry point

tests/
├── TaskService.test.ts   # Tests unitaires
└── TaskAPI.test.ts       # Tests d'intégration
```

## Hypothèses techniques

- Les tâches sont stockées **en mémoire** (pas de persistance)
- Les IDs sont générés avec timestamp + random string
- Le tri par défaut est `createdAt desc`
- La limite de pagination max est 100

## Améliorations futures (Bonus)

- [ ] Persistance JSON/Base de données
- [ ] OpenAPI/Swagger
- [ ] Rate limiting
- [ ] Support PUT (remplacer entièrement)