# E-Commerce Backend REST API — TD/TP 3 (WAMD)

**École Nationale Supérieure des Technologies Avancées (ENSTA)**  
**Filière :** SS / IA — 1er Semestre  
**Module :** WAMD (Web Application & Mobile Development)  
**Enseignant :** Dr. S. SENHADJI  
**Étudiante :** FERRAT Ilham (Groupe SS 2)  

---

## 1. Description de l'Application (Application Description)

Ce projet constitue l'API RESTful backend d'une plateforme de commerce électronique spécialisée dans les vêtements classiques, chaussures et accessoires (continuité du TD/TP 2). 

Développé avec **Node.js**, **Express.js** et **MongoDB**, ce backend gère de manière autonome :
- La persistance et la gestion du catalogue de produits.
- L'enregistrement et l'authentification des utilisateurs avec hachage sécurisé des mots de passe.
- Le contrôle d'accès basé sur les rôles (**RBAC** : Acheteur `client` vs Vendeur `seller`).
- La passation et le suivi des commandes d'achat.
- La protection contre les attaques par force brute (Rate Limiting) et la sécurisation par jetons JWT.

L'API est entièrement découplée et peut être testée de façon autonome via **Postman** ou **Thunder Client**, sans nécessiter de frontend.

---

## 2. Technologies Utilisées (Technologies Used)

- **Node.js** : Environnement d'exécution JavaScript côté serveur.
- **Express.js** : Framework web minimaliste et rapide pour la création des routes REST.
- **MongoDB** : Système de gestion de base de données NoSQL orienté documents.
- **Mongoose** : ODM (Object Data Modeling) pour la modélisation des schémas et la validation des données.
- **JSON Web Token (`jsonwebtoken`)** : Génération et vérification de jetons chiffrés pour l'authentification stateless.
- **bcryptjs** : Algorithme de hachage unidirectionnel avec salage pour la protection des mots de passe.
- **express-rate-limit** : Middleware de limitation du nombre de requêtes HTTP contre les attaques par déni de service et force brute.
- **dotenv** : Gestion centralisée et sécurisée des variables d'environnement.
- **cors** : Autorisation des requêtes cross-origin pour l'intégration avec les clients web.

---

## 3. Modèles de Données (Database Models)

### A. Modèle `User` (`src/models/user.js`)
Gère les comptes utilisateurs et leurs rôles :
```javascript
{
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role:         { type: String, enum: ['client', 'seller', 'admin'], default: 'client' },
  createdAt:    Date,
  updatedAt:    Date
}
```
*Note de sécurité :* Un hook Mongoose hache automatiquement les mots de passe avant l'enregistrement avec `bcrypt.hash(pwd, 10)`. La méthode `toJSON` retire `passwordHash` de toutes les réponses HTTP.

### B. Modèle `Product` (`src/models/product.js`)
Stocke les articles du catalogue e-commerce :
```javascript
{
  id:          { type: Number, unique: true, sparse: true }, // Rétrocompatibilité TP2
  name:        { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  price:       { type: Number, required: true, min: 0 },
  group:       { type: String, default: 'General' },
  category:    { type: String, required: true, trim: true }, // Men, Women, Shoes, Bags, etc.
  image:       { type: String, default: '' },
  imageUrl:    { type: String, default: '' },
  stock:       { type: Number, default: 10, min: 0 },
  createdAt:   Date,
  updatedAt:   Date
}
```

### C. Modèle `Order` (`src/models/order.js`)
Enregistre les commandes et demandes d'achat des clients :
```javascript
{
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  clientName:  { type: String, required: true },
  clientEmail: { type: String, required: true },
  items: [{
    productId: { type: mongoose.Schema.Types.Mixed, required: true },
    name:      { type: String, required: true },
    price:     { type: Number, required: true },
    quantity:  { type: Number, required: true, min: 1 },
    image:     { type: String }
  }],
  total:       { type: Number, required: true, min: 0 },
  status:      { 
    type: String, 
    enum: ['En attente', 'Confirmée', 'En cours de livraison', 'Livrée', 'Annulée'], 
    default: 'En attente' 
  },
  createdAt:   Date,
  updatedAt:   Date
}
```

---

## 4. Endpoints de l'API et Conditions d'Accès (API Endpoints & Access Requirements)

### A. Authentification (`/api/auth`)
| Méthode | Route | Accès | Description | Code Succès |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Inscription avec choix du rôle (`client` ou `seller`) | `201 Created` |
| `POST` | `/api/auth/login` | Public (Rate limit) | Connexion, retourne le token JWT et les infos utilisateur | `200 OK` |
| `GET` | `/api/auth/me` | Connecté (`auth`) | Récupère le profil de l'utilisateur connecté | `200 OK` |

### B. Produits (`/api/products`)
| Méthode | Route | Accès | Description | Code Succès |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Liste tous les produits (filtres: `?category=...&group=...`) | `200 OK` |
| `GET` | `/api/products/:id` | Public | Récupère un produit par son ID numérique ou `_id` | `200 OK` |
| `POST` | `/api/products` | **Vendeur uniquement** | Ajoute un nouveau produit dans MongoDB | `201 Created` |
| `PUT` | `/api/products/:id` | **Vendeur uniquement** | Modifie un produit existant | `200 OK` |
| `DELETE`| `/api/products/:id` | **Vendeur uniquement** | Supprime un produit du catalogue | `200 OK` |

> **Règle de sécurité :** Si un utilisateur avec le rôle `client` tente d'exécuter `POST`, `PUT` ou `DELETE` sur `/api/products`, l'API bloque la requête et renvoie immédiatement un code **`403 Forbidden`** (*"Accès refusé : réservé aux vendeurs"*).

### C. Commandes (`/api/orders`)
| Méthode | Route | Accès | Description | Code Succès |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | **Client connecté** | Valide un panier et crée une commande | `201 Created` |
| `GET` | `/api/orders/my-orders` | **Client connecté** | Liste des commandes de l'acheteur connecté | `200 OK` |
| `GET` | `/api/orders` | **Vendeur uniquement** | Liste l'ensemble des commandes de tous les clients | `200 OK` |
| `PUT` | `/api/orders/:id/status`| **Vendeur uniquement** | Met à jour l'état d'avancement de la commande | `200 OK` |

---

## 5. Mécanisme d'Authentification JWT (JWT Authentication Mechanism)

1. **Génération du Jeton (Login) :**  
   Lorsqu'un utilisateur soumet son email et mot de passe à `POST /api/auth/login`, le serveur vérifie les identifiants avec `bcrypt.compare`. Si les identifiants sont valides, un jeton JWT est signé à l'aide d'une clé secrète (`JWT_SECRET`) définie dans le fichier `.env` :
   ```javascript
   const token = jwt.sign(
     { id: user._id, role: user.role },
     process.env.JWT_SECRET,
     { expiresIn: '24h' }
   );
   ```

2. **Transmission du Jeton :**  
   Pour toutes les requêtes protégées, le client doit inclure le token dans l'en-tête HTTP :
   ```http
   Authorization: Bearer <votre_token_jwt>
   ```

3. **Validation et Middlewares de Contrôle :**  
   - **`middleware/auth.js` (`auth`) :** Intercepte la requête, extrait le jeton, le valide via `jwt.verify()`. Si le jeton est absent ou invalide, l'API renvoie **`401 Unauthorized`**.
   - **`middleware/auth.js` (`isSeller`) :** Vérifie que `req.user.role === 'seller'` ou `'admin'`. Si un client simple tente de modifier le catalogue, l'API renvoie **`403 Forbidden`**.

---

## 6. Configuration de MongoDB et des Variables d'Environnement

### A. Configuration du fichier `.env`
À la racine du dossier `backend/`, créez un fichier `.env` (ou copiez `.env.example`) :
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=secret_key_wamd_tp3_ensta_2024
NODE_ENV=development
```

### B. Configuration de MongoDB
1. Assurez-vous que le service **MongoDB Community Server** est installé et actif sur votre machine locale sur le port `27017`.
2. L'URI de connexion par défaut est :
   ```text
   mongodb://127.0.0.1:27017/ecommerce
   ```
3. La base de données `ecommerce` sera créée automatiquement lors de la première insertion.

---

## 7. Installation des Dépendances et Lancement du Projet

### A. Installation des dépendances
Ouvrez un terminal dans le dossier `backend` et exécutez :
```bash
cd backend
npm install
```

### B. Peuplement initial de la base de données (Seeding)
Pour importer l'ensemble du catalogue de produits et créer les comptes de test initiaux :
```bash
npm run seed
```

### C. Démarrage du serveur
- **En mode développement (avec rechargement automatique Nodemon) :**
  ```bash
  npm run dev
  ```
- **En mode production :**
  ```bash
  npm start
  ```
Le serveur s'exécute sur : **`http://localhost:5000`**.

---

## 8. Comptes de Test Préconfigurés

| Rôle | Email | Mot de passe | Rôle attribué |
| :--- | :--- | :--- | :--- |
| **Acheteur (Client)** | `amina@client.dz` | `password123` | `client` |
| **Vendeur (Propriétaire)** | `karim@boutique.dz` | `password123` | `seller` |
