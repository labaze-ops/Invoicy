# Configuration API et Intégration Frontend-Backend

## 🔗 Intégration API

### Base URL Configuration

**Frontend (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

**Exemple d'utilisation dans les hooks**
```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Requête
fetch(`${API_BASE}/invoices`, {
  credentials: 'include',  // Pour les cookies JWT
  headers: {
    'Content-Type': 'application/json',
  }
})
```

### JWT Token Management

Le token JWT est géré automatiquement:
1. Après login, le token est stocké côté serveur (HttpOnly Cookie)
2. Chaque requête envoie automatiquement le token via `credentials: 'include'`
3. Pas d'exposition du token au JavaScript (sécurité)

### CORS Configuration

**Backend (Symfony)**
```php
// config/packages/nelmio_cors.yaml
nelmio_cors:
  defaults:
    allow_credentials: true
    allow_origin:
      - 'http://localhost:3000'
      - 'http://localhost'
      - 'http://127.0.0.1:3000'
    allow_headers: ['*']
    allow_methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']
    max_age: 3600
```

## 📊 Types de Données Principaux

### Invoice
```typescript
interface Invoice {
  id: number;
  invoice_number: string;
  amount_ht?: string;
  amount_ttc: string;
  description?: string;
  statut: 'draft' | 'sent' | 'pending' | 'paid' | 'overdue';
  due_date?: string; // ISO date
  created_at: string;
  client?: {
    id: number;
    name: string;
    email: string;
  };
}
```

### UserProfile
```typescript
interface UserProfile {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  bio?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  logo?: string;
  statut?: string;
  preferences?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}
```

### InvoiceAnalytics
```typescript
interface InvoiceAnalytics {
  insights: string[];
  payment_forecast: string;
  risk_score: string; // 0-100
  recommendations: string[];
}
```

## 🔐 Réponses API Standardisées

Toutes les réponses suivent ce format:

```json
{
  "success": true|false,
  "message": "Description de l'action",
  "data": {...}  // Ou null en cas d'erreur
}
```

### Exemple - Créer une facture

**Requête**
```bash
POST /api/invoices HTTP/1.1
Content-Type: application/json

{
  "invoice_number": "INV-001",
  "amount_ttc": "1500.00",
  "description": "Développement web",
  "statut": "sent",
  "due_date": "2025-01-31"
}
```

**Réponse Succès (201)**
```json
{
  "success": true,
  "message": "Invoice created successfully",
  "data": {
    "id": 1,
    "invoice_number": "INV-001",
    "amount_ttc": "1500.00",
    "description": "Développement web",
    "statut": "sent",
    "due_date": "2025-01-31",
    "created_at": "2024-01-15 10:30:00",
    "client": null
  }
}
```

**Réponse Erreur (400)**
```json
{
  "success": false,
  "message": "Invalid amount"
}
```

## 🔄 Flux de Communication

### 1. Authentification
```
User → Frontend (Login) 
  ↓
Frontend → Backend (POST /login)
  ↓
Backend → Frontend (JWT Token in HttpOnly Cookie)
  ↓
Frontend ← Stocké automatiquement
```

### 2. Requête Protégée
```
Frontend → Requête avec credentials: 'include'
  ↓
Backend → Vérifie JWT dans le Cookie
  ↓
Backend → Vérifie l'ownership (Voter)
  ↓
Backend → Retourne la réponse JSON
  ↓
Frontend ← Traite la réponse
```

## 🎯 Statuts HTTP Courants

| Code | Situation |
|------|-----------|
| 200 | Succès (GET, PUT) |
| 201 | Créé (POST) |
| 400 | Données invalides |
| 401 | Non authentifié |
| 403 | Non autorisé |
| 404 | Ressource non trouvée |
| 500 | Erreur serveur |

## 📝 Exemple complet: Créer une facture

### Frontend TypeScript
```typescript
import { useInvoices, InvoiceFormData } from '@/hooks/useInvoices';

export function CreateInvoiceForm() {
  const { createInvoice, loading, error } = useInvoices();

  const handleSubmit = async (data: InvoiceFormData) => {
    try {
      const result = await createInvoice({
        invoice_number: 'INV-001',
        amount_ttc: '1500.00',
        description: 'Service de développement',
        statut: 'sent',
        due_date: '2025-01-31'
      });
      console.log('Facture créée:', result);
    } catch (err) {
      console.error('Erreur:', err);
    }
  };

  return (
    <form>
      {error && <Alert severity="error">{error}</Alert>}
      {/* Champs du formulaire */}
      <Button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Enregistrement...' : 'Créer'}
      </Button>
    </form>
  );
}
```

### Backend Symfony
```php
#[Route('', name: 'create', methods: ['POST'])]
public function create(
    Request $request,
    #[CurrentUser] User $user
): JsonResponse {
    $data = json_decode($request->getContent(), true);
    
    $invoice = new Invoices();
    $invoice->setUser($user);
    $invoice->setInvoiceNumber($data['invoice_number']);
    $invoice->setAmountTtc($data['amount_ttc']);
    // ... autres champs
    
    $this->entityManager->persist($invoice);
    $this->entityManager->flush();
    
    return new JsonResponse([
        'success' => true,
        'message' => 'Invoice created successfully',
        'data' => $this->serializeInvoice($invoice)
    ], JsonResponse::HTTP_CREATED);
}
```

## ⚙️ Pagination et Filtrage

### Lister les factures avec filtres

**Requête**
```bash
GET /api/invoices?page=1&limit=10&status=sent HTTP/1.1
```

**Réponse**
```json
{
  "success": true,
  "data": [{...}, {...}],
  "page": 1,
  "limit": 10
}
```

### Code Frontend
```typescript
const fetchInvoices = async (status?: string, page = 1) => {
  const url = new URL(`${API_BASE}/invoices`);
  url.searchParams.append('page', page.toString());
  if (status) {
    url.searchParams.append('status', status);
  }
  
  const response = await fetch(url.toString(), {
    credentials: 'include'
  });
  return response.json();
};
```

## 🧪 Testing l'API avec cURL

### 1. Login
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123"}' \
  -c cookies.txt
```

### 2. Créer une facture
```bash
curl -X POST http://localhost:8000/api/invoices \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "invoice_number": "INV-001",
    "amount_ttc": "1500.00",
    "description": "Service"
  }'
```

### 3. Analyser une facture
```bash
curl -X POST http://localhost:8000/api/invoices/1/analyze \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -b cookies.txt
```

## 🛡️ Sécurité

### Authentification
- JWT Token dans HttpOnly Cookie
- Expiration du token configurable
- Refresh token automatique

### Autorisation
- Security Voters pour vérifier l'ownership
- Chaque endpoint vérifie que l'utilisateur possède la ressource
- Pas d'accès aux ressources d'autres utilisateurs

### Validation
- Validation des types de données
- Sanitization des entrées
- Protection contre l'injection SQL (via Doctrine ORM)

## 🚀 Performance

### Caching
- Utiliser React Query pour le caching côté client
- Invalidation intelligente du cache
- Pagination pour les grandes listes

### Optimisations API
- Indexes sur les colonnes de recherche
- Soft delete pour les suppressions
- Eager loading des relations (N+1 problem)

---

**Version**: 1.0.0  
**Dernière mise à jour**: 2024
