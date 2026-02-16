-- Script SQL pour réinitialiser les rôles et permissions
-- Exécuter ce script dans MySQL si les utilisateurs n'ont pas de rôles

-- 1. Insérer les permissions si elles n'existent pas
INSERT IGNORE INTO permission (authority) VALUES
('GET_ALL_CUSTUMERS'),
('GET_CUSTOMER_BY_IDENTITY'),
('CREATE_CUSTOMER'),
('UPDATE_CUSTOMER'),
('DELETE_CUSTOMER'),
('GET_ALL_BANK_ACCOUNT'),
('GET_BANK_ACCOUNT_BY_RIB'),
('CREATE_BANK_ACCOUNT'),
('ADD_WIRED_TRANSFER'),
('GET_TRANSACTIONS');

-- 2. Insérer les rôles si ils n'existent pas
INSERT IGNORE INTO role (authority) VALUES ('ROLE_AGENT_GUICHET');
INSERT IGNORE INTO role (authority) VALUES ('ROLE_CLIENT');

-- 3. Lier les permissions au rôle AGENT_GUICHET
INSERT IGNORE INTO role_permission (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.authority = 'ROLE_AGENT_GUICHET'
AND p.authority IN ('GET_ALL_CUSTUMERS', 'GET_CUSTOMER_BY_IDENTITY', 'CREATE_CUSTOMER',
                    'UPDATE_CUSTOMER', 'DELETE_CUSTOMER', 'GET_ALL_BANK_ACCOUNT',
                    'GET_BANK_ACCOUNT_BY_RIB', 'CREATE_BANK_ACCOUNT');

-- 4. Lier les permissions au rôle CLIENT
INSERT IGNORE INTO role_permission (role_id, permission_id)
SELECT r.id, p.id FROM role r, permission p
WHERE r.authority = 'ROLE_CLIENT'
AND p.authority IN ('GET_CUSTOMER_BY_IDENTITY', 'GET_BANK_ACCOUNT_BY_RIB',
                    'ADD_WIRED_TRANSFER', 'GET_TRANSACTIONS');

-- 5. Lier les utilisateurs admin et agent au rôle AGENT_GUICHET
INSERT IGNORE INTO user_role (user_id, role_id)
SELECT u.id, r.id FROM user u, role r
WHERE u.username IN ('admin', 'agent')
AND r.authority = 'ROLE_AGENT_GUICHET';

-- 6. Lier l'utilisateur client au rôle CLIENT
INSERT IGNORE INTO user_role (user_id, role_id)
SELECT u.id, r.id FROM user u, role r
WHERE u.username = 'client'
AND r.authority = 'ROLE_CLIENT';

-- 7. Vérifier les résultats
SELECT u.username, r.authority as role
FROM user u
LEFT JOIN user_role ur ON u.id = ur.user_id
LEFT JOIN role r ON ur.role_id = r.id;

