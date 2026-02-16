package ma.formations.multiconnector.service;

import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.service.model.Customer;

import java.util.List;

public interface ICustomerBankAccountService {

    /**
     * Récupère tous les comptes bancaires d'un client par son username
     * @param username Username du client connecté
     * @return Liste des comptes bancaires du client
     */
    List<BankAccountDto> getMyBankAccounts(String username);

    /**
     * Récupère un compte bancaire spécifique d'un client
     * @param username Username du client connecté
     * @param rib RIB du compte recherché
     * @return Compte bancaire si trouvé et appartient au client
     */
    BankAccountDto getMyBankAccountByRib(String username, String rib);

    /**
     * Vérifie si un compte appartient à un client
     * @param username Username du client
     * @param rib RIB du compte
     * @return true si le compte appartient au client
     */
    boolean isAccountOwnedByClient(String username, String rib);
}
