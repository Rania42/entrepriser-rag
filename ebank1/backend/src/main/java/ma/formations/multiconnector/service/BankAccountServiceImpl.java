package ma.formations.multiconnector.service;


import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.dao.CustomerRepository;
import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountRequest;
import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountResponse;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.enums.AccountStatus;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.Customer;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
public class BankAccountServiceImpl implements IBankAccountService {
    private final BankAccountRepository bankAccountRepository;
    private final CustomerRepository customerRepository;
    private ModelMapper modelMapper;


    @Override
    public AddBankAccountResponse saveBankAccount(AddBankAccountRequest dto) {
        // RG_9 : Le RIB doit être un RIB valide (validation complète)
        validateRib(dto.getRib());

        // Vérification idempotente : si le compte existe déjà, retourner ses infos
        var existingAccount = bankAccountRepository.findByRib(dto.getRib());
        if (existingAccount.isPresent()) {
            BankAccount existing = existingAccount.get();
            return AddBankAccountResponse.builder()
                    .message("Compte bancaire déjà existant avec ce RIB")
                    .id(existing.getId())
                    .rib(existing.getRib())
                    .amount(existing.getAmount())
                    .accountStatus(existing.getAccountStatus())
                    .createdAt(existing.getCreatedAt() != null ? existing.getCreatedAt().toString() : null)
                    .build();
        }

        // RG_8 : Le numéro d'identité doit exister au niveau de la base de données
        Customer customer = customerRepository.findByIdentityRef(dto.getCustomerIdentityRef())
                .orElseThrow(() -> new BusinessException("Le numéro d'identité doit exister au niveau de la base de données"));

        // Création manuelle du BankAccount pour éviter les erreurs de mapping ModelMapper
        BankAccount bankAccount = BankAccount.builder()
                .rib(dto.getRib())
                .amount(dto.getAmount() != null ? dto.getAmount() : 0.0)
                .accountStatus(AccountStatus.OPENED)  // RG_10: Statut initial = OPENED
                .customer(customer)
                .createdAt(new Date())
                .build();

        BankAccount savedAccount = bankAccountRepository.save(bankAccount);

        // Construire la réponse
        AddBankAccountResponse response = AddBankAccountResponse.builder()
                .message(String.format("RIB number [%s] for the customer [%s] has been successfully created",
                        dto.getRib(), dto.getCustomerIdentityRef()))
                .id(savedAccount.getId())
                .rib(savedAccount.getRib())
                .amount(savedAccount.getAmount())
                .accountStatus(savedAccount.getAccountStatus())
                .createdAt(savedAccount.getCreatedAt() != null ? savedAccount.getCreatedAt().toString() : null)
                .build();

        return response;
    }

    /**
     * RG_9: Validation complète du RIB
     * - Non vide
     * - Longueur minimale 20 caractères
     * - Format alphanumérique
     */
    private void validateRib(String rib) {
        if (rib == null || rib.trim().isEmpty()) {
            throw new BusinessException("Le RIB est obligatoire");
        }

        String trimmedRib = rib.trim();

        if (trimmedRib.length() < 20) {
            throw new BusinessException("Le RIB doit contenir au moins 20 caractères");
        }

        // Vérification format alphanumérique (lettres et chiffres uniquement)
        if (!trimmedRib.matches("^[A-Za-z0-9]+$")) {
            throw new BusinessException("Le RIB doit contenir uniquement des lettres et des chiffres");
        }
    }

    @Override
    public List<BankAccountDto> getAllBankAccounts() {
        return bankAccountRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public BankAccountDto getBankAccountByRib(String rib) {
        BankAccount bankAccount = bankAccountRepository.findByRib(rib).orElseThrow(
                () -> new BusinessException(String.format("No Bank Account with rib [%s] exist", rib)));
        return mapToDto(bankAccount);
    }

    /**
     * Mapper manuellement BankAccount vers BankAccountDto pour éviter les problèmes
     * de références circulaires et de lazy loading
     */
    private BankAccountDto mapToDto(BankAccount bankAccount) {
        if (bankAccount == null) return null;

        BankAccountDto dto = BankAccountDto.builder()
                .id(bankAccount.getId())
                .rib(bankAccount.getRib())
                .amount(bankAccount.getAmount())
                .createdAt(bankAccount.getCreatedAt() != null ? bankAccount.getCreatedAt().toString() : null)
                .accountStatus(bankAccount.getAccountStatus() != null ? bankAccount.getAccountStatus().name() : null)
                .build();

        // Mapper le customer sans ses relations pour éviter les références circulaires
        if (bankAccount.getCustomer() != null) {
            Customer customer = bankAccount.getCustomer();
            dto.setCustomer(ma.formations.multiconnector.dtos.customer.CustomerDto.builder()
                    .id(customer.getId())
                    .username(customer.getUsername())
                    .identityRef(customer.getIdentityRef())
                    .firstname(customer.getFirstname())
                    .lastname(customer.getLastname())
                    .birthDate(customer.getBirthDate())
                    .address(customer.getAddress())
                    .build());
        }

        return dto;
    }

    /**
     * Changer le statut d'un compte bancaire
     * Règles métier:
     * - OPENED: Le compte peut effectuer toutes les opérations
     * - BLOCKED: Le compte ne peut plus effectuer de virements (RG_11)
     * - CLOSED: Le compte est définitivement fermé, aucune opération possible
     */
    @Override
    public BankAccountDto changeAccountStatus(String rib, AccountStatus newStatus) {
        BankAccount bankAccount = bankAccountRepository.findByRib(rib)
                .orElseThrow(() -> new BusinessException(
                        String.format("Aucun compte bancaire avec le RIB [%s] n'existe", rib)));

        AccountStatus oldStatus = bankAccount.getAccountStatus();

        // Validation des transitions de statut
        validateStatusTransition(oldStatus, newStatus, bankAccount);

        // Mise à jour du statut
        bankAccount.setAccountStatus(newStatus);
        BankAccount savedAccount = bankAccountRepository.save(bankAccount);

        // Log de l'opération
        System.out.println("============================================");
        System.out.println("🔄 CHANGEMENT DE STATUT DE COMPTE");
        System.out.println("============================================");
        System.out.println("📋 RIB: " + rib);
        System.out.println("📊 Ancien statut: " + oldStatus);
        System.out.println("📊 Nouveau statut: " + newStatus);
        System.out.println("👤 Client: " + (bankAccount.getCustomer() != null ?
                bankAccount.getCustomer().getFirstname() + " " + bankAccount.getCustomer().getLastname() : "N/A"));
        System.out.println("💰 Solde: " + bankAccount.getAmount() + " €");
        System.out.println("============================================");

        return mapToDto(savedAccount);
    }

    /**
     * Valide les transitions de statut autorisées
     */
    private void validateStatusTransition(AccountStatus oldStatus, AccountStatus newStatus, BankAccount account) {
        // Un compte CLOSED ne peut pas être réouvert
        if (oldStatus == AccountStatus.CLOSED && newStatus != AccountStatus.CLOSED) {
            throw new BusinessException("Un compte clôturé ne peut pas être réouvert. Veuillez créer un nouveau compte.");
        }

        // Un compte ne peut être clôturé que si le solde est à 0
        if (newStatus == AccountStatus.CLOSED && account.getAmount() != 0) {
            throw new BusinessException(
                    String.format("Le compte ne peut pas être clôturé car le solde n'est pas nul (%.2f €). " +
                            "Veuillez d'abord vider le compte.", account.getAmount()));
        }

        // Même statut - pas d'erreur mais on informe
        if (oldStatus == newStatus) {
            System.out.println("ℹ️ Le compte est déjà au statut " + newStatus);
        }
    }
}
