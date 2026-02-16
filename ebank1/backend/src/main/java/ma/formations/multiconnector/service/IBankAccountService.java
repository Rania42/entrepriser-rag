package ma.formations.multiconnector.service;

import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountRequest;
import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountResponse;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.enums.AccountStatus;

import java.util.List;

public interface IBankAccountService {
    AddBankAccountResponse saveBankAccount(AddBankAccountRequest dto);
    List<BankAccountDto> getAllBankAccounts();
    BankAccountDto getBankAccountByRib(String rib);

    /**
     * Changer le statut d'un compte bancaire
     * @param rib Le RIB du compte
     * @param newStatus Le nouveau statut (OPENED, CLOSED, BLOCKED)
     * @return Le compte mis à jour
     */
    BankAccountDto changeAccountStatus(String rib, AccountStatus newStatus);
}
