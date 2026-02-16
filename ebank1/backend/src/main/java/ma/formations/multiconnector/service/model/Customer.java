package ma.formations.multiconnector.service.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrimaryKeyJoinColumn;
import lombok.*;

import java.util.List;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@PrimaryKeyJoinColumn(name = "id")
public class Customer extends User {
    @Column(unique = true)
    private String identityRef;
    @OneToMany(mappedBy = "customer")
    private List<BankAccount> bankAccounts;

    // Builder manuel pour éviter les problèmes d'héritage
    public static CustomerBuilder builder() {
        return new CustomerBuilder();
    }

    public static class CustomerBuilder {
        private String identityRef;
        private List<BankAccount> bankAccounts;
        private String username;
        private String firstname;
        private String lastname;
        private String password;
        private java.time.LocalDate birthDate;
        private String address;
        private String email;
        private boolean enabled;
        private boolean accountNonExpired;
        private boolean credentialsNonExpired;
        private boolean accountNonLocked;

        public CustomerBuilder identityRef(String identityRef) {
            this.identityRef = identityRef;
            return this;
        }

        public CustomerBuilder bankAccounts(List<BankAccount> bankAccounts) {
            this.bankAccounts = bankAccounts;
            return this;
        }

        public CustomerBuilder username(String username) {
            this.username = username;
            return this;
        }

        public CustomerBuilder firstname(String firstname) {
            this.firstname = firstname;
            return this;
        }

        public CustomerBuilder lastname(String lastname) {
            this.lastname = lastname;
            return this;
        }

        public CustomerBuilder password(String password) {
            this.password = password;
            return this;
        }

        public CustomerBuilder birthDate(java.time.LocalDate birthDate) {
            this.birthDate = birthDate;
            return this;
        }

        public CustomerBuilder address(String address) {
            this.address = address;
            return this;
        }

        public CustomerBuilder email(String email) {
            this.email = email;
            return this;
        }

        public CustomerBuilder enabled(boolean enabled) {
            this.enabled = enabled;
            return this;
        }

        public CustomerBuilder accountNonExpired(boolean accountNonExpired) {
            this.accountNonExpired = accountNonExpired;
            return this;
        }

        public CustomerBuilder credentialsNonExpired(boolean credentialsNonExpired) {
            this.credentialsNonExpired = credentialsNonExpired;
            return this;
        }

        public CustomerBuilder accountNonLocked(boolean accountNonLocked) {
            this.accountNonLocked = accountNonLocked;
            return this;
        }

        public Customer build() {
            Customer customer = new Customer();
            customer.setIdentityRef(this.identityRef);
            customer.setBankAccounts(this.bankAccounts);
            customer.setUsername(this.username);
            customer.setFirstname(this.firstname);
            customer.setLastname(this.lastname);
            customer.setPassword(this.password);
            customer.setBirthDate(this.birthDate);
            customer.setAddress(this.address);
            customer.setEmail(this.email);
            customer.setEnabled(this.enabled);
            customer.setAccountNonExpired(this.accountNonExpired);
            customer.setCredentialsNonExpired(this.credentialsNonExpired);
            customer.setAccountNonLocked(this.accountNonLocked);
            return customer;
        }
    }
}
