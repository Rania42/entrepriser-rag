package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.dao.CustomerRepository;
import ma.formations.multiconnector.dao.RoleRepository;
import ma.formations.multiconnector.dtos.customer.*;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.Customer;
import ma.formations.multiconnector.service.model.Role;
import org.modelmapper.ModelMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
public class CustomerServiceImpl implements ICustomerService {

    private final CustomerRepository customerRepository;
    private final RoleRepository roleRepository;
    private final BankAccountRepository bankAccountRepository;
    private final BankAccountTransactionRepository bankAccountTransactionRepository;
    private final ModelMapper modelMapper;
    private final IEmailService emailService;
    private final IUserService userService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public List<CustomerDto> getAllCustomers() {
        return customerRepository.findAll().stream()
                .map(this::mapToCustomerDto)
                .collect(Collectors.toList());
    }

    /**
     * Mapper manuellement Customer vers CustomerDto pour éviter les problèmes
     * de références circulaires et de lazy loading
     */
    private CustomerDto mapToCustomerDto(Customer customer) {
        if (customer == null) return null;
        return CustomerDto.builder()
                .id(customer.getId())
                .username(customer.getUsername())
                .identityRef(customer.getIdentityRef())
                .firstname(customer.getFirstname())
                .lastname(customer.getLastname())
                .birthDate(customer.getBirthDate())
                .address(customer.getAddress())
                .build();
    }

    @Override
    public AddCustomerResponse createCustomer(AddCustomerRequest addCustomerRequest) {
        // RG_5 : Le nom, le prénom, la date anniversaire, l'adresse mail et l'adresse postal sont obligatoires
        if (addCustomerRequest.getFirstname() == null || addCustomerRequest.getFirstname().trim().isEmpty()) {
            throw new BusinessException("Le prénom est obligatoire");
        }
        if (addCustomerRequest.getLastname() == null || addCustomerRequest.getLastname().trim().isEmpty()) {
            throw new BusinessException("Le nom est obligatoire");
        }
        if (addCustomerRequest.getBirthDate() == null) {
            throw new BusinessException("La date anniversaire est obligatoire");
        }
        if (addCustomerRequest.getUsername() == null || addCustomerRequest.getUsername().trim().isEmpty()) {
            throw new BusinessException("L'adresse mail est obligatoire");
        }
        if (addCustomerRequest.getAddress() == null || addCustomerRequest.getAddress().trim().isEmpty()) {
            throw new BusinessException("L'adresse postale est obligatoire");
        }

        String identityRef = addCustomerRequest.getIdentityRef();
        String username = addCustomerRequest.getUsername();

        // Vérification idempotente : si le client existe déjà, retourner ses infos
        var existingByIdentity = customerRepository.findByIdentityRef(identityRef);
        if (existingByIdentity.isPresent()) {
            Customer existing = existingByIdentity.get();
            AddCustomerResponse response = modelMapper.map(existing, AddCustomerResponse.class);
            response.setMessage("Client déjà existant avec cet identifiant");
            return response;
        }

        var existingByUsername = customerRepository.findByUsername(username);
        if (existingByUsername.isPresent()) {
            Customer existing = existingByUsername.get();
            AddCustomerResponse response = modelMapper.map(existing, AddCustomerResponse.class);
            response.setMessage("Client déjà existant avec cette adresse mail");
            return response;
        }

        Customer bo = modelMapper.map(addCustomerRequest, Customer.class);

        // Générer un mot de passe temporaire pour le client
        String temporaryPassword = generateTemporaryPassword();

        // RG_1: Encoder le mot de passe avec BCrypt avant sauvegarde
        bo.setPassword(passwordEncoder.encode(temporaryPassword));
        bo.setEnabled(true);
        bo.setAccountNonExpired(true);
        bo.setAccountNonLocked(true);
        bo.setCredentialsNonExpired(true);
        bo.setEmail(username); // L'email est le username
        bo.setUsername(username); // S'assurer que le username est défini

        // Attribuer le rôle CLIENT au nouveau client avec ses permissions
        Role clientRole = roleRepository.findByAuthorityWithPermissions("ROLE_CLIENT")
                .orElseGet(() -> {
                    // Si le rôle n'existe pas, créer un rôle basique (ne devrait pas arriver)
                    Role newRole = Role.builder()
                            .authority("ROLE_CLIENT")
                            .build();
                    return roleRepository.save(newRole);
                });
        Set<Role> roles = new HashSet<>();
        roles.add(clientRole);
        bo.setAuthorities(roles);

        Customer savedCustomer = customerRepository.save(bo);

        AddCustomerResponse response = modelMapper.map(savedCustomer, AddCustomerResponse.class);

        // RG_7: L'application enverra un mail au client en lui communiquant son login et son mot de passe
        // On log toujours les identifiants pour faciliter les tests
        System.out.println("============================================");
        System.out.println("🆕 NOUVEAU CLIENT CRÉÉ");
        System.out.println("============================================");
        System.out.println("📧 Email/Login: " + username);
        System.out.println("🔑 Mot de passe: " + temporaryPassword);
        System.out.println("🆔 Identité: " + savedCustomer.getIdentityRef());
        System.out.println("👤 Nom complet: " + savedCustomer.getFirstname() + " " + savedCustomer.getLastname());
        System.out.println("============================================");

        boolean emailSent = false;
        try {
            emailService.sendWelcomeEmail(username, username, temporaryPassword);
            emailSent = true;
            response.setMessage("Client créé avec succès. Un email a été envoyé au client avec ses identifiants.");
            System.out.println("✅ Email envoyé avec succès à: " + username);
        } catch (Exception e) {
            response.setMessage(String.format(
                "Client créé avec succès. ATTENTION: Erreur lors de l'envoi de l'email.\n\n" +
                "Veuillez communiquer manuellement ces identifiants au client:\n" +
                "Login: %s\n" +
                "Mot de passe: %s\n\n" +
                "Erreur: %s",
                username, temporaryPassword, e.getMessage()));
            System.out.println("⚠️ Erreur envoi email: " + e.getMessage());
            System.out.println("📝 Le client peut se connecter avec les identifiants affichés ci-dessus.");
        }
        System.out.println("============================================");

        // Ajouter les identifiants dans la réponse pour que le frontend puisse les afficher
        response.setUsername(username);
        if (!emailSent) {
            // On retourne le mot de passe UNIQUEMENT si l'email n'a pas été envoyé
            // pour que l'admin puisse le donner au client
            response.setTemporaryPassword(temporaryPassword);
        }

        return response;
    }

    /**
     * Génère un mot de passe temporaire de 8 caractères
     */
    private String generateTemporaryPassword() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        SecureRandom random = new SecureRandom();
        StringBuilder password = new StringBuilder();

        for (int i = 0; i < 8; i++) {
            password.append(chars.charAt(random.nextInt(chars.length())));
        }

        return password.toString();
    }


    @Override
    public UpdateCustomerResponse updateCustomer(String identityRef, UpdateCustomerRequest updateCustomerRequest) {
        Customer customerToPersist = modelMapper.map(updateCustomerRequest, Customer.class);
        Customer customerFound = customerRepository.findAll().stream().filter(bo -> bo.getIdentityRef().equals(identityRef)).findFirst().orElseThrow(
                () -> new BusinessException(String.format("No Customer with identity [%s] exist !", identityRef))
        );
        customerToPersist.setId(customerFound.getId());
        customerToPersist.setIdentityRef(identityRef);
        UpdateCustomerResponse updateCustomerResponse = modelMapper.map(customerRepository.save(customerToPersist), UpdateCustomerResponse.class);
        updateCustomerResponse.setMessage(String.format("Customer identity %s is updated with success", identityRef));
        return updateCustomerResponse;
    }

    @Override
    public CustomerDto getCustomByIdentity(String identity) {
        Customer customer = customerRepository.findByIdentityRef(identity).orElseThrow(
                () -> new BusinessException(String.format("No Customer with identity [%s] exist !", identity)));
        return mapToCustomerDto(customer);
    }

    @Override
    public String deleteCustomerByIdentityRef(String identityRef) {
        if (identityRef == null || identityRef.isEmpty())
            throw new BusinessException("Enter a correct identity customer");

        Customer customerFound = customerRepository.findByIdentityRef(identityRef)
                .orElseThrow(() -> new BusinessException(
                        String.format("No customer with identity %s exist in database", identityRef)));

        // Récupérer les comptes bancaires du client
        List<BankAccount> customerAccounts = bankAccountRepository.findAll().stream()
                .filter(account -> account.getCustomer() != null &&
                        account.getCustomer().getId().equals(customerFound.getId()))
                .collect(Collectors.toList());

        // Vérifier si les comptes ont un solde non nul
        for (BankAccount account : customerAccounts) {
            if (account.getAmount() != null && account.getAmount() != 0) {
                throw new BusinessException(
                        String.format("Impossible de supprimer le client. Le compte %s a un solde de %.2f €. " +
                                "Veuillez d'abord vider ou clôturer tous les comptes.",
                                account.getRib(), account.getAmount()));
            }
        }

        // 1. Supprimer les transactions où le client est l'utilisateur référencé
        List<ma.formations.multiconnector.service.model.BankAccountTransaction> userTransactions =
                bankAccountTransactionRepository.findAll().stream()
                        .filter(t -> t.getUser() != null &&
                                t.getUser().getId().equals(customerFound.getId()))
                        .collect(Collectors.toList());

        if (!userTransactions.isEmpty()) {
            bankAccountTransactionRepository.deleteAll(userTransactions);
            System.out.println("📝 Transactions utilisateur supprimées: " + userTransactions.size());
        }

        // 2. Supprimer les transactions de chaque compte du client
        int totalAccountTransactions = 0;
        for (BankAccount account : customerAccounts) {
            // Supprimer toutes les transactions du compte
            List<ma.formations.multiconnector.service.model.BankAccountTransaction> accountTransactions =
                    bankAccountTransactionRepository.findAll().stream()
                            .filter(t -> t.getBankAccount() != null &&
                                    t.getBankAccount().getId().equals(account.getId()))
                            .collect(Collectors.toList());

            if (!accountTransactions.isEmpty()) {
                bankAccountTransactionRepository.deleteAll(accountTransactions);
                totalAccountTransactions += accountTransactions.size();
            }
        }

        // 3. Supprimer les comptes bancaires
        bankAccountRepository.deleteAll(customerAccounts);

        // 4. Supprimer le client (et le User parent grâce à l'héritage JPA)
        // 4. Supprimer le client - IMPORTANT: il faut d'abord détacher les relations
        // Vider la liste des rôles pour éviter la contrainte FK
        customerFound.setAuthorities(new HashSet<>());
        customerRepository.save(customerFound);

        // Maintenant on peut supprimer
        customerRepository.delete(customerFound);

        System.out.println("============================================");
        System.out.println("🗑️ CLIENT SUPPRIMÉ AVEC SUCCÈS");
        System.out.println("============================================");
        System.out.println("🆔 Identité: " + identityRef);
        System.out.println("👤 Nom: " + customerFound.getFirstname() + " " + customerFound.getLastname());
        System.out.println("📧 Email: " + customerFound.getUsername());
        System.out.println("💳 Comptes supprimés: " + customerAccounts.size());
        System.out.println("📝 Transactions supprimées: " + (userTransactions.size() + totalAccountTransactions));
        System.out.println("============================================");

        return String.format("Client avec l'identité %s supprimé avec succès", identityRef);

    }

    /**
     * Régénère le mot de passe d'un client et l'envoie par email
     */
    @Override
    public String regeneratePassword(String identityRef) {
        if (identityRef == null || identityRef.isEmpty()) {
            throw new BusinessException("L'identité du client est obligatoire");
        }

        Customer customer = customerRepository.findByIdentityRef(identityRef)
                .orElseThrow(() -> new BusinessException(
                        String.format("Aucun client avec l'identité %s n'existe", identityRef)));

        // Générer un nouveau mot de passe
        String newPassword = generateTemporaryPassword();

        // Encoder et sauvegarder le nouveau mot de passe
        customer.setPassword(passwordEncoder.encode(newPassword));
        customerRepository.save(customer);

        String email = customer.getUsername();

        // Log pour debug
        System.out.println("============================================");
        System.out.println("🔑 NOUVEAU MOT DE PASSE GÉNÉRÉ");
        System.out.println("============================================");
        System.out.println("🆔 Identité: " + identityRef);
        System.out.println("👤 Nom: " + customer.getFirstname() + " " + customer.getLastname());
        System.out.println("📧 Email: " + email);
        System.out.println("🔐 Nouveau mot de passe: " + newPassword);
        System.out.println("============================================");

        // Envoyer le nouveau mot de passe par email
        try {
            emailService.sendWelcomeEmail(email, email, newPassword);
            return String.format("Nouveau mot de passe généré et envoyé à %s", email);
        } catch (Exception e) {
            System.out.println("⚠️ Erreur envoi email: " + e.getMessage());
            return String.format("Nouveau mot de passe généré. ATTENTION: L'email n'a pas pu être envoyé. " +
                    "Le mot de passe est affiché dans la console du serveur.");
        }
    }
}
