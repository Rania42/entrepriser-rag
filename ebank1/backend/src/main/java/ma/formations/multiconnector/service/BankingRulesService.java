package ma.formations.multiconnector.service;

import lombok.RequiredArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.enums.AccountStatus;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BankingRulesService {

    private final BankAccountRepository bankAccountRepository;
    private final ICustomerBankAccountService customerBankAccountService;
    private final BankingAuditService bankingAuditService;

    /**
     * Limite journalière de virement (configurable via application.properties)
     * Valeur par défaut : 50000€
     */
    @Value("${bank.rules.daily-transfer-limit:50000.0}")
    private Double dailyTransferLimit;

    /**
     * Valide qu'un virement peut être effectué
     * @param username Utilisateur qui effectue le virement
     * @param ribFrom RIB source
     * @param ribTo RIB destination
     * @param amount Montant
     */
    public void validateWireTransfer(String username, String ribFrom, String ribTo, Double amount) {
        // RG_11: Vérifier que le compte source n'est pas bloqué/clôturé
        validateAccountStatus(ribFrom);

        // RG_12: Vérifier que le solde est suffisant
        validateSufficientBalance(ribFrom, amount);

        // Vérifier que le client est propriétaire du compte source
        if (!customerBankAccountService.isAccountOwnedByClient(username, ribFrom)) {
            throw new BusinessException("Vous n'êtes pas autorisé à utiliser ce compte");
        }

        // Vérifier que les comptes source et destination sont différents
        if (ribFrom.equals(ribTo)) {
            throw new BusinessException("Le compte source et destination doivent être différents");
        }

        // Vérifier que le compte destination existe
        if (!bankAccountRepository.findByRib(ribTo).isPresent()) {
            throw new BusinessException("Compte destinataire introuvable");
        }

        // Vérifier que le montant est positif
        if (amount <= 0) {
            throw new BusinessException("Le montant doit être positif");
        }
    }

    /**
     * RG_11: Vérifie que le compte n'est pas bloqué ou clôturé
     */
    private void validateAccountStatus(String rib) {
        BankAccount account = bankAccountRepository.findByRib(rib)
                .orElseThrow(() -> new BusinessException("Compte introuvable"));

        // RG_11: Le compte bancaire ne doit pas être bloqué ou clôturé
        if (account.getAccountStatus() == AccountStatus.BLOCKED) {
            throw new BusinessException("Le compte bancaire ne doit pas être bloqué ou clôturé");
        }

        if (account.getAccountStatus() == AccountStatus.CLOSED) {
            throw new BusinessException("Le compte bancaire ne doit pas être bloqué ou clôturé");
        }
    }

    /**
     * RG_12: Vérifie que le solde est suffisant
     */
    private void validateSufficientBalance(String rib, Double amount) {
        BankAccount account = bankAccountRepository.findByRib(rib)
                .orElseThrow(() -> new BusinessException("Compte introuvable"));

        // RG_12: Le solde de compte doit être supérieur au montant du virement
        if (account.getAmount() < amount) {
            throw new BusinessException("Le solde de compte doit être supérieur au montant du virement");
        }
    }

    /**
     * Détermine le découvert autorisé selon le type de compte
     * (À implémenter selon les règles bancaires spécifiques)
     */
    public Double getAuthorizedOverdraft(String rib) {
        // Par défaut, pas de découvert autorisé
        // Peut être étendu avec des règles spécifiques par type de compte
        return 0.0;
    }

    /**
     * Vérifie les limites de virement journalières avec l'usage actuel
     * Limite configurable via application.properties: bank.rules.daily-transfer-limit
     */
    public void validateDailyTransferLimits(String username, Double amount) {
        // Limite par défaut: 50000€ (configurable)
        final Double DAILY_LIMIT = dailyTransferLimit;

        // Vérification du montant unique
        if (amount > DAILY_LIMIT) {
            throw new BusinessException("Montant supérieur à la limite journalière autorisée (" + DAILY_LIMIT + "€)");
        }

        // Vérification du cumul journalier
        if (bankingAuditService.hasExceededDailyLimit(username, amount)) {
            throw new BusinessException("Limite journalière de virements dépassée. Maximum: " + DAILY_LIMIT + "€/jour");
        }

        // Surveillance des gros montants
        if (bankingAuditService.isLargeTransaction(amount)) {
            // Log pour surveillance (ne bloque pas la transaction)
            System.out.println("SURVEILLANCE: Transaction importante de " + amount + "€ par " + username);
        }
    }
}

