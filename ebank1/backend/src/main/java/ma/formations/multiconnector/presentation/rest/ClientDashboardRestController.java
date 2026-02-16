package ma.formations.multiconnector.presentation.rest;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;
import ma.formations.multiconnector.service.IClientDashboardService;
import ma.formations.multiconnector.service.ICustomerBankAccountService;
import ma.formations.multiconnector.service.IPdfService;
import ma.formations.multiconnector.service.model.BankAccountTransaction;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rest/client")
@AllArgsConstructor
@PreAuthorize("hasRole('CLIENT')")
public class ClientDashboardRestController {

    private final IClientDashboardService clientDashboardService;
    private final ICustomerBankAccountService customerBankAccountService;
    private final BankAccountTransactionRepository transactionRepository;
    private final IPdfService pdfService;

    /**
     * UC-4: Récupérer tous les comptes bancaires du client connecté
     */
    @GetMapping("/my-accounts")
    @PreAuthorize("hasAuthority('GET_BANK_ACCOUNT_BY_RIB')")
    public ResponseEntity<List<BankAccountDto>> getMyBankAccounts(Authentication authentication) {
        String username = authentication.getName();
        List<BankAccountDto> accounts = clientDashboardService.getMyBankAccounts(username);
        return ResponseEntity.ok(accounts);
    }

    /**
     * Récupère un compte spécifique du client connecté par RIB
     */
    @GetMapping("/my-account/{rib}")
    @PreAuthorize("hasAuthority('GET_BANK_ACCOUNT_BY_RIB')")
    public ResponseEntity<BankAccountDto> getMyBankAccountByRib(
            @PathVariable String rib,
            Authentication authentication) {
        String username = authentication.getName();
        BankAccountDto account = customerBankAccountService.getMyBankAccountByRib(username, rib);
        return ResponseEntity.ok(account);
    }

    /**
     * UC-4: Récupérer le compte par défaut (le plus récemment mouvementé)
     */
    @GetMapping("/default-account")
    @PreAuthorize("hasAuthority('GET_BANK_ACCOUNT_BY_RIB')")
    public ResponseEntity<BankAccountDto> getDefaultAccount(Authentication authentication) {
        String username = authentication.getName();
        BankAccountDto account = clientDashboardService.getDefaultAccount(username);
        return ResponseEntity.ok(account);
    }

    /**
     * UC-4: Récupérer les 10 dernières transactions d'un compte
     */
    @GetMapping("/account/{rib}/transactions/recent")
    @PreAuthorize("hasAuthority('GET_TRANSACTIONS')")
    public ResponseEntity<List<TransactionDto>> getLast10Transactions(@PathVariable String rib) {
        List<TransactionDto> transactions = clientDashboardService.getLast10Transactions(rib);
        return ResponseEntity.ok(transactions);
    }

    /**
     * UC-4: Service de pagination pour consulter les autres opérations
     */
    @GetMapping("/account/{rib}/transactions")
    @PreAuthorize("hasAuthority('GET_TRANSACTIONS')")
    public ResponseEntity<List<TransactionDto>> getTransactionsPaginated(
            @PathVariable String rib,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        List<TransactionDto> transactions = clientDashboardService.getTransactionsPaginated(rib, page, size);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Profil client - Récupération des informations du client connecté
     */
    @GetMapping("/profile")
    @PreAuthorize("hasAuthority('GET_TRANSACTIONS')")
    public ResponseEntity<Map<String, Object>> getClientProfile(Authentication authentication) {
        String username = authentication.getName();
        try {
            // Récupérer les informations du client
            List<BankAccountDto> accounts = clientDashboardService.getMyBankAccounts(username);

            // Récupérer les informations personnelles du client
            Map<String, Object> clientInfo = clientDashboardService.getClientInfo(username);

            Map<String, Object> profile = new HashMap<>();
            profile.put("username", username);
            profile.put("firstname", clientInfo.get("firstname"));
            profile.put("lastname", clientInfo.get("lastname"));
            profile.put("email", clientInfo.get("email"));
            profile.put("address", clientInfo.get("address"));
            profile.put("birthDate", clientInfo.get("birthDate"));
            profile.put("identityRef", clientInfo.get("identityRef"));
            profile.put("accountsCount", accounts.size());
            profile.put("accounts", accounts);
            profile.put("lastLogin", java.time.LocalDateTime.now());

            return ResponseEntity.ok(profile);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Erreur lors de la récupération du profil: " + e.getMessage()));
        }
    }

    /**
     * Génération et téléchargement de reçu PDF pour une transaction
     */
    @PostMapping("/transaction/{transactionId}/download-receipt")
    @PreAuthorize("hasAuthority('GET_TRANSACTIONS')")
    public ResponseEntity<Map<String, Object>> generateTransactionReceipt(
            @PathVariable Long transactionId,
            Authentication authentication) {
        try {
            String username = authentication.getName();

            // Récupérer la transaction depuis la base de données
            BankAccountTransaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction non trouvée: " + transactionId));

            // Vérifier que la transaction appartient bien au client connecté
            String transactionOwner = transaction.getBankAccount().getCustomer().getUsername();
            if (!transactionOwner.equals(username)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Vous n'êtes pas autorisé à accéder à cette transaction"));
            }

            // Récupérer les informations pour le PDF
            String fromAccount = transaction.getBankAccount().getRib();
            String toAccount = transaction.getTransactionType().name().equals("DEBIT")
                ? "Destinataire externe" : fromAccount;
            Double amount = transaction.getAmount();
            String customerName = transaction.getBankAccount().getCustomer().getFirstname() + " " +
                                  transaction.getBankAccount().getCustomer().getLastname();
            String motif = "Virement bancaire - " + transaction.getTransactionType().name();

            // Générer le PDF
            File pdfFile = pdfService.generateTransactionPdf(
                transactionId.toString(),
                fromAccount,
                toAccount,
                amount,
                customerName,
                motif
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Reçu PDF généré avec succès");
            response.put("downloadUrl", "/api/rest/pdf/download/" + pdfFile.getName());
            response.put("filename", pdfFile.getName());
            response.put("transactionId", transactionId);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Erreur lors de la génération du reçu: " + e.getMessage()));
        }
    }

    /**
     * Génération d'un relevé de compte PDF
     */
    @PostMapping("/account/{rib}/statement")
    @PreAuthorize("hasAuthority('GET_TRANSACTIONS')")
    public ResponseEntity<Map<String, Object>> generateAccountStatement(
            @PathVariable String rib,
            Authentication authentication) {
        try {
            String username = authentication.getName();

            // Récupérer les comptes du client
            List<BankAccountDto> accounts = clientDashboardService.getMyBankAccounts(username);

            // Vérifier que le compte appartient bien au client
            BankAccountDto account = accounts.stream()
                .filter(a -> a.getRib().equals(rib))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Compte non trouvé ou non autorisé"));

            // Récupérer les transactions du compte
            List<TransactionDto> transactions = clientDashboardService.getLast10Transactions(rib);

            // Générer le PDF du relevé
            String customerName = account.getCustomer() != null ?
                account.getCustomer().getFirstname() + " " + account.getCustomer().getLastname() :
                username;

            File pdfFile = pdfService.generateTransactionPdf(
                "RELEVE_" + rib.substring(0, 8),
                rib,
                "Relevé de compte",
                account.getAmount(),
                customerName,
                "Relevé des 10 dernières opérations"
            );

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Relevé de compte généré avec succès");
            response.put("downloadUrl", "/api/rest/pdf/download/" + pdfFile.getName());
            response.put("filename", pdfFile.getName());
            response.put("rib", rib);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Erreur lors de la génération du relevé: " + e.getMessage()));
        }
    }
}
