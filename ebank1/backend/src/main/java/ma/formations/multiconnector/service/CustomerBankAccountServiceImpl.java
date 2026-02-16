package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.dao.CustomerRepository;
import ma.formations.multiconnector.dtos.bankaccount.BankAccountDto;
import ma.formations.multiconnector.dtos.customer.CustomerDto;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.Customer;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
public class CustomerBankAccountServiceImpl implements ICustomerBankAccountService {

    private final CustomerRepository customerRepository;
    private final BankAccountRepository bankAccountRepository;
    private final ModelMapper modelMapper;

    @Override
    public List<BankAccountDto> getMyBankAccounts(String username) {
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Client non trouvé"));

        return customer.getBankAccounts().stream()
                .map(this::mapToBankAccountDto)
                .collect(Collectors.toList());
    }

    @Override
    public BankAccountDto getMyBankAccountByRib(String username, String rib) {
        // Vérifier que le client existe
        Customer customer = customerRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Client non trouvé"));

        // Récupérer le compte par RIB
        BankAccount account = bankAccountRepository.findByRib(rib)
                .orElseThrow(() -> new BusinessException("Compte non trouvé"));

        // Vérifier que le compte appartient au client
        if (!account.getCustomer().getId().equals(customer.getId())) {
            throw new BusinessException("Ce compte ne vous appartient pas");
        }

        return mapToBankAccountDto(account);
    }

    @Override
    public boolean isAccountOwnedByClient(String username, String rib) {
        try {
            Customer customer = customerRepository.findByUsername(username)
                    .orElse(null);

            if (customer == null) {
                return false;
            }

            BankAccount account = bankAccountRepository.findByRib(rib)
                    .orElse(null);

            if (account == null) {
                return false;
            }

            return account.getCustomer().getId().equals(customer.getId());
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Mapper manuellement BankAccount vers BankAccountDto
     */
    private BankAccountDto mapToBankAccountDto(BankAccount bankAccount) {
        if (bankAccount == null) return null;

        BankAccountDto dto = BankAccountDto.builder()
                .id(bankAccount.getId())
                .rib(bankAccount.getRib())
                .amount(bankAccount.getAmount())
                .createdAt(bankAccount.getCreatedAt() != null ? bankAccount.getCreatedAt().toString() : null)
                .accountStatus(bankAccount.getAccountStatus() != null ? bankAccount.getAccountStatus().name() : null)
                .build();

        if (bankAccount.getCustomer() != null) {
            Customer c = bankAccount.getCustomer();
            dto.setCustomer(CustomerDto.builder()
                    .id(c.getId())
                    .username(c.getUsername())
                    .identityRef(c.getIdentityRef())
                    .firstname(c.getFirstname())
                    .lastname(c.getLastname())
                    .birthDate(c.getBirthDate())
                    .address(c.getAddress())
                    .build());
        }

        return dto;
    }
}
