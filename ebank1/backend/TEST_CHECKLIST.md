# ✅ 2.3 Check-list de Tests API (Postman/cURL)

## 📋 Configuration préalable

```bash
# Base URL
BASE_URL=http://localhost:8080

# Variables à utiliser après login
# TOKEN sera récupéré après /auth/signin
```

---

## 🔐 UC-1 : Authentification

### ✅ Test 1.1 : Login OK (AGENT_GUICHET)

```bash
curl -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"agentguichet","password":"agentguichet"}'
```

**Résultat attendu :** HTTP 200 + Token JWT

---

### ✅ Test 1.2 : Login OK (CLIENT)

```bash
curl -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"client","password":"client"}'
```

**Résultat attendu :** HTTP 200 + Token JWT

---

### ❌ Test 1.3 : Login KO - Mot de passe erroné (RG_2)

```bash
curl -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"agentguichet","password":"wrong_password"}'
```

**Résultat attendu :** HTTP 400 + Message : `"Login ou mot de passe erronés"`

---

### ❌ Test 1.4 : Login KO - Utilisateur inexistant (RG_2)

```bash
curl -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"inexistant","password":"test"}'
```

**Résultat attendu :** HTTP 400 + Message : `"Login ou mot de passe erronés"`

---

### ❌ Test 1.5 : Token expiré (RG_3)

```bash
# Utiliser un token expiré (attendre 1h après login ou utiliser un token forgé)
curl -X GET "${BASE_URL}/api/rest/customer/agent_guichet/all" \
  -H "Authorization: Bearer EXPIRED_TOKEN"
```

**Résultat attendu :** HTTP 401 + Message : `"Session invalide, veuillez s'authentifier"`

---

### ✅ Test 1.6 : Changement de mot de passe

```bash
curl -X POST "${BASE_URL}/auth/change-password" \
  -H "Content-Type: application/json" \
  -d '{"username":"client","oldPassword":"client","newPassword":"newPassword123"}'
```

**Résultat attendu :** HTTP 200 + `"Mot de passe modifié avec succès"`

---

## 👤 UC-2 : Créer un Client (AGENT_GUICHET)

### ✅ Test 2.1 : Création client OK

```bash
# D'abord, récupérer le token agent guichet
TOKEN=$(curl -s -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"agentguichet","password":"agentguichet"}' | jq -r '.jwtToken')

curl -X POST "${BASE_URL}/api/rest/customer/agent_guichet/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username":"newclient@test.com",
    "identityRef":"CIN12345",
    "firstname":"Jean",
    "lastname":"Dupont",
    "birthDate":"1990-05-15",
    "address":"123 Rue de Paris, 75001 Paris"
  }'
```

**Résultat attendu :** HTTP 201 + Client créé + Email envoyé (RG_7)

---

### ❌ Test 2.2 : CIN dupliqué (RG_4)

```bash
curl -X POST "${BASE_URL}/api/rest/customer/agent_guichet/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username":"autre@test.com",
    "identityRef":"A100",
    "firstname":"Pierre",
    "lastname":"Martin",
    "birthDate":"1985-03-20",
    "address":"456 Avenue des Champs"
  }'
```

**Résultat attendu :** HTTP 400 + `"Le numéro d'identité doit être unique"`

---

### ❌ Test 2.3 : Champs obligatoires manquants (RG_5)

```bash
curl -X POST "${BASE_URL}/api/rest/customer/agent_guichet/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username":"test@test.com",
    "identityRef":"CIN999"
  }'
```

**Résultat attendu :** HTTP 400 + Messages de validation

---

### ❌ Test 2.4 : Email dupliqué (RG_6)

```bash
curl -X POST "${BASE_URL}/api/rest/customer/agent_guichet/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username":"user1",
    "identityRef":"CIN_NEW",
    "firstname":"Test",
    "lastname":"Test",
    "birthDate":"1990-01-01",
    "address":"Test Address"
  }'
```

**Résultat attendu :** HTTP 400 + `"L'adresse mail doit être unique"`

---

### ❌ Test 2.5 : CLIENT ne peut pas créer un client (RBAC)

```bash
CLIENT_TOKEN=$(curl -s -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"client","password":"client"}' | jq -r '.jwtToken')

curl -X POST "${BASE_URL}/api/rest/customer/agent_guichet/create" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username":"test@forbidden.com",
    "identityRef":"CINFORBIDDEN",
    "firstname":"Forbidden",
    "lastname":"User",
    "birthDate":"1990-01-01",
    "address":"Test"
  }'
```

**Résultat attendu :** HTTP 403 Forbidden

---

## 🏦 UC-3 : Créer un Compte Bancaire (AGENT_GUICHET)

### ✅ Test 3.1 : Création compte OK

```bash
curl -X POST "${BASE_URL}/api/rest/bank/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rib":"FR7698765432109876543210",
    "amount":5000.0,
    "customerIdentityRef":"A100"
  }'
```

**Résultat attendu :** HTTP 201 + Compte créé avec statut OPENED (RG_10)

---

### ❌ Test 3.2 : Client inexistant (RG_8)

```bash
curl -X POST "${BASE_URL}/api/rest/bank/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rib":"FR7611111111111111111111",
    "amount":1000.0,
    "customerIdentityRef":"INEXISTANT"
  }'
```

**Résultat attendu :** HTTP 400 + `"Le numéro d'identité doit exister au niveau de la base de données"`

---

### ❌ Test 3.3 : RIB invalide (RG_9)

```bash
curl -X POST "${BASE_URL}/api/rest/bank/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rib":"TROP_COURT",
    "amount":1000.0,
    "customerIdentityRef":"A100"
  }'
```

**Résultat attendu :** HTTP 400 + `"Le RIB doit contenir au moins 20 caractères"`

---

## 📊 UC-4 : Dashboard Client

### ✅ Test 4.1 : Récupérer mes comptes

```bash
curl -X GET "${BASE_URL}/api/rest/client/my-accounts" \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

**Résultat attendu :** HTTP 200 + Liste des comptes du client

---

### ✅ Test 4.2 : Récupérer le compte par défaut (plus récemment mouvementé)

```bash
curl -X GET "${BASE_URL}/api/rest/client/default-account" \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

**Résultat attendu :** HTTP 200 + Compte le plus récemment mouvementé

---

### ✅ Test 4.3 : 10 dernières transactions

```bash
curl -X GET "${BASE_URL}/api/rest/client/account/FR7612345678901234567890/transactions/recent" \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

**Résultat attendu :** HTTP 200 + Max 10 transactions triées desc par date

---

### ✅ Test 4.4 : Transactions paginées

```bash
curl -X GET "${BASE_URL}/api/rest/client/account/FR7612345678901234567890/transactions?page=0&size=5" \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

**Résultat attendu :** HTTP 200 + 5 transactions (page 0)

---

## 💸 UC-5 : Virement

### ✅ Test 5.1 : Virement OK

```bash
# Login en tant que user1 (propriétaire du compte source)
USER1_TOKEN=$(curl -s -X POST "${BASE_URL}/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"username":"user1","password":"TEMPORARY_PASSWORD"}' | jq -r '.jwtToken')

curl -X POST "${BASE_URL}/api/rest/transaction/create" \
  -H "Authorization: Bearer $USER1_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ribFrom":"FR7612345678901234567890",
    "ribTo":"FR7612345678901234567892",
    "amount":100.0,
    "username":"user1",
    "motif":"Test virement"
  }'
```

**Résultat attendu :** HTTP 201 + 2 transactions créées (débit + crédit) (RG_13, RG_14, RG_15)

---

### ❌ Test 5.2 : Solde insuffisant (RG_12)

```bash
curl -X POST "${BASE_URL}/api/rest/transaction/create" \
  -H "Authorization: Bearer $USER1_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ribFrom":"FR7612345678901234567894",
    "ribTo":"FR7612345678901234567892",
    "amount":1000000.0,
    "username":"user4",
    "motif":"Virement impossible"
  }'
```

**Résultat attendu :** HTTP 400 + `"Le solde de compte doit être supérieur au montant du virement"`

---

### ❌ Test 5.3 : Compte bloqué/clôturé (RG_11)

```bash
# Note: Nécessite de bloquer un compte en base de données au préalable
curl -X POST "${BASE_URL}/api/rest/transaction/create" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ribFrom":"COMPTE_BLOQUE_RIB_20_CHARS",
    "ribTo":"FR7612345678901234567892",
    "amount":50.0,
    "username":"client",
    "motif":"Test compte bloqué"
  }'
```

**Résultat attendu :** HTTP 400 + `"Le compte bancaire ne doit pas être bloqué ou clôturé"`

---

### ❌ Test 5.4 : AGENT_GUICHET ne peut pas faire de virement (RBAC)

```bash
curl -X POST "${BASE_URL}/api/rest/transaction/create" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ribFrom":"FR7612345678901234567890",
    "ribTo":"FR7612345678901234567892",
    "amount":50.0,
    "username":"agentguichet",
    "motif":"Test interdit"
  }'
```

**Résultat attendu :** HTTP 403 Forbidden

---

## 🔒 Tests de Sécurité Additionnels

### ❌ Test S.1 : Accès sans token

```bash
curl -X GET "${BASE_URL}/api/rest/customer/agent_guichet/all"
```

**Résultat attendu :** HTTP 401 + `"Session invalide, veuillez s'authentifier"`

---

### ❌ Test S.2 : Token invalide

```bash
curl -X GET "${BASE_URL}/api/rest/customer/agent_guichet/all" \
  -H "Authorization: Bearer invalid_token_here"
```

**Résultat attendu :** HTTP 401 + `"Session invalide, veuillez s'authentifier"`

---

## 📊 Résumé des Tests

| # | Test | UC/RG | Attendu |
|---|------|-------|---------|
| 1.1 | Login AGENT OK | UC-1 | 200 + Token |
| 1.2 | Login CLIENT OK | UC-1 | 200 + Token |
| 1.3 | Login MDP erroné | RG_2 | 400 + Message |
| 1.4 | Login user inexistant | RG_2 | 400 + Message |
| 1.5 | Token expiré | RG_3 | 401 + Message |
| 1.6 | Change password | UC-1 | 200 |
| 2.1 | Create customer OK | UC-2, RG_7 | 201 |
| 2.2 | CIN dupliqué | RG_4 | 400 |
| 2.3 | Champs manquants | RG_5 | 400 |
| 2.4 | Email dupliqué | RG_6 | 400 |
| 2.5 | CLIENT create forbidden | RBAC | 403 |
| 3.1 | Create account OK | UC-3, RG_10 | 201 |
| 3.2 | Client inexistant | RG_8 | 400 |
| 3.3 | RIB invalide | RG_9 | 400 |
| 4.1 | Get my accounts | UC-4 | 200 |
| 4.2 | Get default account | UC-4 | 200 |
| 4.3 | Get 10 transactions | UC-4 | 200 |
| 4.4 | Get transactions paginated | UC-4 | 200 |
| 5.1 | Transfer OK | UC-5, RG_13-15 | 201 |
| 5.2 | Solde insuffisant | RG_12 | 400 |
| 5.3 | Compte bloqué | RG_11 | 400 |
| 5.4 | AGENT transfer forbidden | RBAC | 403 |
| S.1 | Sans token | Security | 401 |
| S.2 | Token invalide | Security | 401 |

---

## 📝 Notes

1. **RG_1** (MDP crypté) : Vérifié par inspection du code - `BCryptPasswordEncoder` utilisé
2. **RG_3** (JWT 1h) : Configuration dans `application.properties` : `expiration_delay=3600000`
3. **RG_7** (Email) : L'email est envoyé via `EmailServiceImpl` avec login/password temporaire
4. **Transactionnel** : `@Transactional` présent sur `TransactionServiceImpl` pour atomicité des virements

