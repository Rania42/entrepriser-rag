package ma.formations.multiconnector.presentation.rest;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountRequest;
import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountResponse;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.dtos.customer.*;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;
import ma.formations.multiconnector.enums.AccountStatus;
import ma.formations.multiconnector.service.IBankAccountService;
import ma.formations.multiconnector.service.ICustomerService;
import ma.formations.multiconnector.service.ITransactionService;
import ma.formations.multiconnector.service.BankingAuditService;
import ma.formations.multiconnector.service.model.BankAccountTransaction;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rest/admin")
@AllArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'AGENT_GUICHET')")
public class AdminRestController {

    private final ICustomerService customerService;
    private final IBankAccountService bankAccountService;
    private final ITransactionService transactionService;
    private final BankingAuditService bankingAuditService;
    private final BankAccountTransactionRepository transactionRepository;

    // =========================
    // GESTION DES CLIENTS
    // =========================

    /**
     * Récupérer tous les clients (vue d'ensemble admin)
     */
    @GetMapping("/customers")
    @PreAuthorize("hasAuthority('GET_ALL_CUSTUMERS')")
    public ResponseEntity<List<CustomerDto>> getAllCustomers() {
        List<CustomerDto> customers = customerService.getAllCustomers();
        return ResponseEntity.ok(customers);
    }

    /**
     * Créer un nouveau client
     */
    @PostMapping("/customers")
    @PreAuthorize("hasAuthority('CREATE_CUSTOMER')")
    public ResponseEntity<AddCustomerResponse> createCustomer(@Valid @RequestBody AddCustomerRequest request) {
        AddCustomerResponse response = customerService.createCustomer(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Récupérer un client par son identité
     */
    @GetMapping("/customers/{identityRef}")
    @PreAuthorize("hasAuthority('GET_CUSTOMER_BY_IDENTITY')")
    public ResponseEntity<CustomerDto> getCustomerByIdentity(@PathVariable String identityRef) {
        CustomerDto customer = customerService.getCustomByIdentity(identityRef);
        return ResponseEntity.ok(customer);
    }

    /**
     * Modifier un client
     */
    @PutMapping("/customers/{identityRef}")
    @PreAuthorize("hasAuthority('UPDATE_CUSTOMER')")
    public ResponseEntity<UpdateCustomerResponse> updateCustomer(
            @PathVariable String identityRef,
            @Valid @RequestBody UpdateCustomerRequest request) {
        UpdateCustomerResponse response = customerService.updateCustomer(identityRef, request);
        return ResponseEntity.ok(response);
    }

    /**
     * Supprimer un client
     */
    @DeleteMapping("/customers/{identityRef}")
    @PreAuthorize("hasAuthority('DELETE_CUSTOMER')")
    public ResponseEntity<String> deleteCustomer(@PathVariable String identityRef) {
        String result = customerService.deleteCustomerByIdentityRef(identityRef);
        return ResponseEntity.ok(result);
    }

    /**
     * Régénérer le mot de passe d'un client et l'envoyer par email
     */
    @PostMapping("/customers/{identityRef}/regenerate-password")
    @PreAuthorize("hasAuthority('UPDATE_CUSTOMER')")
    public ResponseEntity<java.util.Map<String, Object>> regeneratePassword(@PathVariable String identityRef) {
        try {
            String result = customerService.regeneratePassword(identityRef);
            return ResponseEntity.ok(java.util.Map.of(
                    "success", true,
                    "message", result,
                    "identityRef", identityRef
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(java.util.Map.of(
                            "success", false,
                            "message", e.getMessage(),
                            "identityRef", identityRef
                    ));
        }
    }

    // =========================
    // GESTION DES COMPTES BANCAIRES
    // =========================

    /**
     * Récupérer tous les comptes bancaires
     */
    @GetMapping("/bank-accounts")
    @PreAuthorize("hasAuthority('GET_ALL_BANK_ACCOUNT')")
    public ResponseEntity<List<BankAccountDto>> getAllBankAccounts() {
        List<BankAccountDto> accounts = bankAccountService.getAllBankAccounts();
        return ResponseEntity.ok(accounts);
    }

    /**
     * Créer un nouveau compte bancaire
     */
    @PostMapping("/bank-accounts")
    @PreAuthorize("hasAuthority('CREATE_BANK_ACCOUNT')")
    public ResponseEntity<AddBankAccountResponse> createBankAccount(@Valid @RequestBody AddBankAccountRequest request) {
        AddBankAccountResponse response = bankAccountService.saveBankAccount(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Récupérer un compte par RIB
     */
    @GetMapping("/bank-accounts/{rib}")
    @PreAuthorize("hasAuthority('GET_BANK_ACCOUNT_BY_RIB')")
    public ResponseEntity<BankAccountDto> getBankAccountByRib(@PathVariable String rib) {
        BankAccountDto account = bankAccountService.getBankAccountByRib(rib);
        return ResponseEntity.ok(account);
    }

    /**
     * Récupérer les comptes d'un client spécifique
     */
    @GetMapping("/customers/{identityRef}/bank-accounts")
    @PreAuthorize("hasAuthority('GET_ALL_BANK_ACCOUNT')")
    public ResponseEntity<List<BankAccountDto>> getCustomerBankAccounts(@PathVariable String identityRef) {
        // Cette méthode devrait être ajoutée au service
        CustomerDto customer = customerService.getCustomByIdentity(identityRef);
        List<BankAccountDto> accounts = bankAccountService.getAllBankAccounts()
                .stream()
                .filter(account -> account.getCustomer() != null &&
                        identityRef.equals(account.getCustomer().getIdentityRef()))
                .toList();
        return ResponseEntity.ok(accounts);
    }

    /**
     * Changer le statut d'un compte bancaire
     * Statuts possibles : OPENED, BLOCKED, CLOSED
     *
     * Règles métier:
     * - OPENED: Le compte peut effectuer toutes les opérations
     * - BLOCKED: Le compte ne peut plus effectuer de virements (RG_11)
     * - CLOSED: Le compte est définitivement fermé (solde doit être à 0)
     */
    @PutMapping("/bank-accounts/{rib}/status")
    @PreAuthorize("hasAuthority('CREATE_BANK_ACCOUNT')")
    public ResponseEntity<BankAccountDto> changeAccountStatus(
            @PathVariable String rib,
            @RequestParam AccountStatus status) {
        BankAccountDto updatedAccount = bankAccountService.changeAccountStatus(rib, status);
        return ResponseEntity.ok(updatedAccount);
    }

    // =========================
    // SURVEILLANCE ET AUDIT
    // =========================

    /**
     * Rapport d'audit pour un compte
     */
    @GetMapping("/audit/account/{rib}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> getAccountAuditReport(
            @PathVariable String rib,
            @RequestParam(defaultValue = "30") int days) {

        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days);

        String report = bankingAuditService.generateAccountSummary(rib, startDate, endDate);
        return ResponseEntity.ok(report);
    }

    /**
     * Statistiques globales pour le dashboard admin/agent
     */
    @GetMapping("/dashboard/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_GUICHET')")
    public ResponseEntity<AdminDashboardStats> getDashboardStats() {
        List<CustomerDto> allCustomers = customerService.getAllCustomers();
        List<BankAccountDto> allAccounts = bankAccountService.getAllBankAccounts();

        // Calculs statistiques
        int totalCustomers = allCustomers.size();
        int totalAccounts = allAccounts.size();
        double totalBalance = allAccounts.stream()
                .mapToDouble(account -> account.getAmount() != null ? account.getAmount() : 0.0)
                .sum();

        long activeAccounts = allAccounts.stream()
                .filter(account -> "OPENED".equals(account.getAccountStatus()))
                .count();

        AdminDashboardStats stats = AdminDashboardStats.builder()
                .totalCustomers(totalCustomers)
                .totalAccounts(totalAccounts)
                .activeAccounts((int) activeAccounts)
                .totalBalance(totalBalance)
                .build();

        return ResponseEntity.ok(stats);
    }

    /**
     * Récupérer toutes les transactions (pour la page Transactions admin)
     */
    @GetMapping("/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_GUICHET')")
    public ResponseEntity<List<Map<String, Object>>> getAllTransactions() {
        try {
            List<BankAccountTransaction> transactions = transactionRepository
                .findAll(PageRequest.of(0, 100, org.springframework.data.domain.Sort.by("createdAt").descending()))
                .getContent();

            List<Map<String, Object>> result = transactions.stream().map(t -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", t.getId());
                map.put("amount", t.getAmount());
                map.put("type", t.getTransactionType().name());
                map.put("transactionType", t.getTransactionType().name());
                map.put("createdAt", t.getCreatedAt());
                map.put("description", "Transaction #" + t.getId());
                if (t.getBankAccount() != null) {
                    map.put("rib", t.getBankAccount().getRib());
                    if (t.getBankAccount().getCustomer() != null) {
                        map.put("customerName", t.getBankAccount().getCustomer().getFirstname() + " " +
                                              t.getBankAccount().getCustomer().getLastname());
                    }
                }
                return map;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    /**
     * Récupérer les activités récentes pour le dashboard
     */
    @GetMapping("/dashboard/recent-activities")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT_GUICHET')")
    public ResponseEntity<List<Map<String, Object>>> getRecentActivities() {
        try {
            // Récupérer les 10 dernières transactions
            List<BankAccountTransaction> recentTransactions = transactionRepository
                .findAll(PageRequest.of(0, 10, org.springframework.data.domain.Sort.by("createdAt").descending()))
                .getContent();

            List<Map<String, Object>> activities = recentTransactions.stream().map(t -> {
                Map<String, Object> activity = new HashMap<>();
                activity.put("id", t.getId());
                activity.put("type", t.getTransactionType().name());
                activity.put("amount", t.getAmount());
                activity.put("createdAt", t.getCreatedAt());

                String description = t.getTransactionType().name().equals("CREDIT")
                    ? "Crédit reçu" : "Virement effectué";
                if (t.getBankAccount() != null && t.getBankAccount().getCustomer() != null) {
                    description += " - " + t.getBankAccount().getCustomer().getFirstname() + " " +
                                  t.getBankAccount().getCustomer().getLastname();
                }
                activity.put("description", description);

                return activity;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(activities);
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }

    /**
     * DTO pour les statistiques du dashboard admin
     */
    public static class AdminDashboardStats {
        private int totalCustomers;
        private int totalAccounts;
        private int activeAccounts;
        private double totalBalance;

        // Constructeur et getters/setters
        public static AdminDashboardStatsBuilder builder() {
            return new AdminDashboardStatsBuilder();
        }

        public static class AdminDashboardStatsBuilder {
            private int totalCustomers;
            private int totalAccounts;
            private int activeAccounts;
            private double totalBalance;

            public AdminDashboardStatsBuilder totalCustomers(int totalCustomers) {
                this.totalCustomers = totalCustomers;
                return this;
            }

            public AdminDashboardStatsBuilder totalAccounts(int totalAccounts) {
                this.totalAccounts = totalAccounts;
                return this;
            }

            public AdminDashboardStatsBuilder activeAccounts(int activeAccounts) {
                this.activeAccounts = activeAccounts;
                return this;
            }

            public AdminDashboardStatsBuilder totalBalance(double totalBalance) {
                this.totalBalance = totalBalance;
                return this;
            }

            public AdminDashboardStats build() {
                AdminDashboardStats stats = new AdminDashboardStats();
                stats.totalCustomers = this.totalCustomers;
                stats.totalAccounts = this.totalAccounts;
                stats.activeAccounts = this.activeAccounts;
                stats.totalBalance = this.totalBalance;
                return stats;
            }
        }

        // Getters et setters
        public int getTotalCustomers() { return totalCustomers; }
        public void setTotalCustomers(int totalCustomers) { this.totalCustomers = totalCustomers; }

        public int getTotalAccounts() { return totalAccounts; }
        public void setTotalAccounts(int totalAccounts) { this.totalAccounts = totalAccounts; }

        public int getActiveAccounts() { return activeAccounts; }
        public void setActiveAccounts(int activeAccounts) { this.activeAccounts = activeAccounts; }

        public double getTotalBalance() { return totalBalance; }
        public void setTotalBalance(double totalBalance) { this.totalBalance = totalBalance; }
    }
}
