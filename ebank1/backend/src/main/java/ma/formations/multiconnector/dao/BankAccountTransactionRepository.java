package ma.formations.multiconnector.dao;

import ma.formations.multiconnector.enums.TransactionType;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.BankAccountTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Date;
import java.util.List;

public interface BankAccountTransactionRepository extends JpaRepository<BankAccountTransaction, Long> {

    // Recherche par RIB et période
    List<BankAccountTransaction> findByBankAccount_RibAndCreatedAtBetween(String rib, Date from, Date to);

    // Recherche par RIB avec pagination
    Page<BankAccountTransaction> findByBankAccount_RibOrderByCreatedAtDesc(String rib, Pageable pageable);

    // Recherche par compte
    List<BankAccountTransaction> findByBankAccountOrderByCreatedAtDesc(BankAccount bankAccount);

    // Recherche par type de transaction
    List<BankAccountTransaction> findByBankAccount_RibAndTransactionTypeOrderByCreatedAtDesc(
            String rib, TransactionType transactionType);

    // Les 10 dernières transactions d'un compte
    List<BankAccountTransaction> findTop10ByBankAccount_RibOrderByCreatedAtDesc(String rib);

    // Recherche par utilisateur qui a effectué la transaction
    List<BankAccountTransaction> findByUser_UsernameOrderByCreatedAtDesc(String username);

    // Transactions d'un client (tous ses comptes)
    @Query("SELECT t FROM BankAccountTransaction t " +
           "WHERE t.bankAccount.customer.username = :username " +
           "ORDER BY t.createdAt DESC")
    List<BankAccountTransaction> findByCustomerUsernameOrderByCreatedAtDesc(@Param("username") String username);

    // Transactions d'un client avec pagination
    @Query("SELECT t FROM BankAccountTransaction t " +
           "WHERE t.bankAccount.customer.username = :username " +
           "ORDER BY t.createdAt DESC")
    Page<BankAccountTransaction> findByCustomerUsernameOrderByCreatedAtDesc(
            @Param("username") String username, Pageable pageable);

    // Recherche par montant et période pour audit
    @Query("SELECT t FROM BankAccountTransaction t " +
           "WHERE t.amount >= :minAmount " +
           "AND t.createdAt BETWEEN :startDate AND :endDate " +
           "ORDER BY t.createdAt DESC")
    List<BankAccountTransaction> findLargeTransactionsBetweenDates(
            @Param("minAmount") Double minAmount,
            @Param("startDate") Date startDate,
            @Param("endDate") Date endDate);

    // Somme des transactions par type pour un compte
    @Query("SELECT SUM(t.amount) FROM BankAccountTransaction t " +
           "WHERE t.bankAccount.rib = :rib " +
           "AND t.transactionType = :type " +
           "AND t.createdAt BETWEEN :startDate AND :endDate")
    Double sumAmountByRibAndTypeAndDateRange(
            @Param("rib") String rib,
            @Param("type") TransactionType type,
            @Param("startDate") Date startDate,
            @Param("endDate") Date endDate);
}
