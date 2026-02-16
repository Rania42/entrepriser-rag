package ma.formations.multiconnector.dao;

import ma.formations.multiconnector.enums.AccountStatus;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {

    Optional<BankAccount> findByRib(String rib);

    List<BankAccount> findByCustomer(Customer customer);

    List<BankAccount> findByCustomerAndAccountStatus(Customer customer, AccountStatus accountStatus);

    @Query("SELECT ba FROM BankAccount ba WHERE ba.customer.username = :username")
    List<BankAccount> findByCustomerUsername(@Param("username") String username);

    @Query("SELECT ba FROM BankAccount ba WHERE ba.customer.username = :username AND ba.accountStatus = :status")
    List<BankAccount> findByCustomerUsernameAndAccountStatus(@Param("username") String username,
                                                           @Param("status") AccountStatus accountStatus);

    @Query("SELECT ba FROM BankAccount ba WHERE ba.rib = :rib AND ba.customer.username = :username")
    Optional<BankAccount> findByRibAndCustomerUsername(@Param("rib") String rib, @Param("username") String username);

    boolean existsByRib(String rib);
}
