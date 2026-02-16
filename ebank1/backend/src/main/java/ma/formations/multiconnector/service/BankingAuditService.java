package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.enums.TransactionType;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

@Service
@AllArgsConstructor
public class BankingAuditService {

    private final BankAccountTransactionRepository transactionRepository;

    /**
     * Calcule le total des débits d'un compte sur une période
     */
    public Double getTotalDebitsForPeriod(String rib, LocalDate startDate, LocalDate endDate) {
        Date start = Date.from(startDate.atStartOfDay(ZoneId.systemDefault()).toInstant());
        Date end = Date.from(endDate.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant());

        Double total = transactionRepository.sumAmountByRibAndTypeAndDateRange(
                rib, TransactionType.DEBIT, start, end);

        return total != null ? total : 0.0;
    }

    /**
     * Calcule le total des crédits d'un compte sur une période
     */
    public Double getTotalCreditsForPeriod(String rib, LocalDate startDate, LocalDate endDate) {
        Date start = Date.from(startDate.atStartOfDay(ZoneId.systemDefault()).toInstant());
        Date end = Date.from(endDate.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant());

        Double total = transactionRepository.sumAmountByRibAndTypeAndDateRange(
                rib, TransactionType.CREDIT, start, end);

        return total != null ? total : 0.0;
    }

    /**
     * Calcule le solde net d'un compte sur une période (crédits - débits)
     */
    public Double getNetBalanceForPeriod(String rib, LocalDate startDate, LocalDate endDate) {
        Double credits = getTotalCreditsForPeriod(rib, startDate, endDate);
        Double debits = getTotalDebitsForPeriod(rib, startDate, endDate);
        return credits - debits;
    }

    /**
     * Vérifie si un montant dépasse les limites pour surveillance
     */
    public boolean isLargeTransaction(Double amount) {
        final Double SURVEILLANCE_THRESHOLD = 10000.0; // 10,000€
        return amount >= SURVEILLANCE_THRESHOLD;
    }

    /**
     * Calcule les limites de virement journalières utilisées par un client
     */
    public Double getDailyTransferUsage(String username, LocalDate date) {
        Date startOfDay = Date.from(date.atStartOfDay(ZoneId.systemDefault()).toInstant());
        Date endOfDay = Date.from(date.plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant());

        // Calcule la somme des débits du jour (virements sortants)
        return transactionRepository.findByUser_UsernameOrderByCreatedAtDesc(username)
                .stream()
                .filter(t -> t.getTransactionType() == TransactionType.DEBIT)
                .filter(t -> t.getCreatedAt().after(startOfDay) && t.getCreatedAt().before(endOfDay))
                .mapToDouble(t -> t.getAmount())
                .sum();
    }

    /**
     * Vérifie les limites de virement quotidiennes
     */
    public boolean hasExceededDailyLimit(String username, Double newTransactionAmount) {
        LocalDate today = LocalDate.now();
        Double currentUsage = getDailyTransferUsage(username, today);
        final Double DAILY_LIMIT = 3000.0; // 3,000€ par jour

        return (currentUsage + newTransactionAmount) > DAILY_LIMIT;
    }

    /**
     * Génère un rapport de synthèse pour un compte
     */
    public String generateAccountSummary(String rib, LocalDate startDate, LocalDate endDate) {
        Double totalCredits = getTotalCreditsForPeriod(rib, startDate, endDate);
        Double totalDebits = getTotalDebitsForPeriod(rib, startDate, endDate);
        Double netBalance = getNetBalanceForPeriod(rib, startDate, endDate);

        return String.format(
            "Résumé du compte %s du %s au %s:\n" +
            "- Total crédits: %.2f€\n" +
            "- Total débits: %.2f€\n" +
            "- Solde net de la période: %.2f€",
            rib, startDate, endDate, totalCredits, totalDebits, netBalance
        );
    }
}
