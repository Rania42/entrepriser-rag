package ma.formations.multiconnector.service;

import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;

import java.util.List;
import java.util.Map;

public interface IClientDashboardService {

    /**
     * UC-4: Récupère tous les comptes bancaires d'un client par son username
     */
    List<BankAccountDto> getMyBankAccounts(String username);

    /**
     * UC-4: Récupère les 10 dernières transactions d'un compte
     */
    List<TransactionDto> getLast10Transactions(String rib);

    /**
     * UC-4: Récupère les transactions paginées d'un compte
     */
    List<TransactionDto> getTransactionsPaginated(String rib, int page, int size);

    /**
     * UC-4: Récupère le compte par défaut (le plus récemment mouvementé)
     */
    BankAccountDto getDefaultAccount(String username);

    /**
     * Récupère les informations personnelles du client
     */
    Map<String, Object> getClientInfo(String username);
}
