package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.dao.CustomerRepository;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.dtos.customer.CustomerDto;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;
import ma.formations.multiconnector.dtos.user.UserDto;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.BankAccountTransaction;
import ma.formations.multiconnector.service.model.Customer;
import ma.formations.multiconnector.service.model.User;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
public class ClientDashboardServiceImpl implements IClientDashboardService {

    private final CustomerRepository customerRepository;
    private final BankAccountRepository bankAccountRepository;
    private final BankAccountTransactionRepository transactionRepository;
    private final ModelMapper modelMapper;

    @Override
    public List<BankAccountDto> getMyBankAccounts(String username) {
        // UC-4: Récupérer tous les comptes du client connecté
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Client non trouvé"));

        return customer.getBankAccounts().stream()
                .map(this::mapToBankAccountDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<TransactionDto> getLast10Transactions(String rib) {
        // UC-4: Les dix dernières opérations bancaires
        return transactionRepository.findTop10ByBankAccount_RibOrderByCreatedAtDesc(rib)
                .stream()
                .map(transaction -> {
                    TransactionDto dto = mapToTransactionDto(transaction);
                    // Générer l'intitulé selon UC-4
                    dto.setDescription(generateTransactionDescription(dto));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<TransactionDto> getTransactionsPaginated(String rib, int page, int size) {
        // UC-4: Service de pagination pour consulter les autres opérations
        Pageable pageable = PageRequest.of(page, size);
        return transactionRepository.findByBankAccount_RibOrderByCreatedAtDesc(rib, pageable)
                .getContent()
                .stream()
                .map(transaction -> {
                    TransactionDto dto = mapToTransactionDto(transaction);
                    dto.setDescription(generateTransactionDescription(dto));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    /**
     * UC-4: Génère l'intitulé de l'opération (par exemple "Virement en votre faveur de ...")
     */
    private String generateTransactionDescription(TransactionDto transaction) {
        if (transaction.getTransactionType().equals("CREDIT")) {
            return "Virement en votre faveur de " + transaction.getAmount() + " €";
        } else {
            return "Virement de votre part de " + transaction.getAmount() + " €";
        }
    }

    @Override
    public BankAccountDto getDefaultAccount(String username) {
        // UC-4: Par défaut, le compte le plus récemment mouvementé
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Client non trouvé"));

        List<BankAccountDto> accounts = customer.getBankAccounts().stream()
                .map(this::mapToBankAccountDto)
                .collect(Collectors.toList());

        if (accounts.isEmpty()) {
            throw new BusinessException("Aucun compte bancaire trouvé");
        }

        // Si un seul compte, le retourner directement
        if (accounts.size() == 1) {
            return accounts.get(0);
        }

        // Trouver le compte avec la transaction la plus récente
        BankAccountDto mostRecentAccount = null;
        java.util.Date mostRecentDate = null;

        for (BankAccountDto account : accounts) {
            var transactions = transactionRepository.findTop10ByBankAccount_RibOrderByCreatedAtDesc(account.getRib());
            if (!transactions.isEmpty()) {
                java.util.Date lastTransactionDate = transactions.get(0).getCreatedAt();
                if (mostRecentDate == null || lastTransactionDate.after(mostRecentDate)) {
                    mostRecentDate = lastTransactionDate;
                    mostRecentAccount = account;
                }
            }
        }

        // Si aucune transaction, retourner le premier compte
        return mostRecentAccount != null ? mostRecentAccount : accounts.get(0);
    }

    /**
     * Mapper manuellement BankAccount vers BankAccountDto
     */
    private BankAccountDto mapToBankAccountDto(BankAccount bankAccount) {
        if (bankAccount == null) return null;

        BankAccountDto dto = BankAccountDto.builder()
                .id(bankAccount.getId())
                .rib(bankAccount.getRib())
                .amount(bankAccount.getAmount())
                .createdAt(bankAccount.getCreatedAt() != null ? bankAccount.getCreatedAt().toString() : null)
                .accountStatus(bankAccount.getAccountStatus() != null ? bankAccount.getAccountStatus().name() : null)
                .build();

        if (bankAccount.getCustomer() != null) {
            Customer c = bankAccount.getCustomer();
            dto.setCustomer(CustomerDto.builder()
                    .id(c.getId())
                    .username(c.getUsername())
                    .identityRef(c.getIdentityRef())
                    .firstname(c.getFirstname())
                    .lastname(c.getLastname())
                    .birthDate(c.getBirthDate())
                    .address(c.getAddress())
                    .build());
        }

        return dto;
    }

    /**
     * Mapper manuellement BankAccountTransaction vers TransactionDto
     */
    private TransactionDto mapToTransactionDto(BankAccountTransaction transaction) {
        if (transaction == null) return null;

        TransactionDto dto = TransactionDto.builder()
                .id(transaction.getId())
                .createdAt(transaction.getCreatedAt() != null ? transaction.getCreatedAt().toString() : null)
                .transactionType(transaction.getTransactionType() != null ? transaction.getTransactionType().name() : null)
                .amount(transaction.getAmount())
                .build();

        if (transaction.getBankAccount() != null) {
            dto.setBankAccount(mapToBankAccountDto(transaction.getBankAccount()));
        }

        if (transaction.getUser() != null) {
            User u = transaction.getUser();
            dto.setUser(UserDto.builder()
                    .id(u.getId())
                    .username(u.getUsername())
                    .email(u.getEmail())
                    .enabled(u.isEnabled())
                    .build());
        }

        return dto;
    }

    @Override
    public Map<String, Object> getClientInfo(String username) {
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Client non trouvé: " + username));

        Map<String, Object> info = new java.util.HashMap<>();
        info.put("firstname", customer.getFirstname());
        info.put("lastname", customer.getLastname());
        info.put("email", customer.getEmail());
        info.put("address", customer.getAddress());
        info.put("birthDate", customer.getBirthDate());
        info.put("identityRef", customer.getIdentityRef());
        return info;
    }
}
