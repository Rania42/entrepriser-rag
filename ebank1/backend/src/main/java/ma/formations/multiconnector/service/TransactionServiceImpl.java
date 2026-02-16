package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dao.BankAccountRepository;
import ma.formations.multiconnector.dao.BankAccountTransactionRepository;
import ma.formations.multiconnector.dao.UserRepository;
import ma.formations.multiconnector.dtos.transaction.AddWirerTransferRequest;
import ma.formations.multiconnector.dtos.transaction.AddWirerTransferResponse;
import ma.formations.multiconnector.dtos.transaction.GetTransactionListRequest;
import ma.formations.multiconnector.dtos.transaction.TransactionDto;
import ma.formations.multiconnector.enums.TransactionType;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.BankAccount;
import ma.formations.multiconnector.service.model.BankAccountTransaction;
import ma.formations.multiconnector.service.model.GetTransactionListBo;
import ma.formations.multiconnector.service.model.User;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@AllArgsConstructor
public class TransactionServiceImpl implements ITransactionService {

    private final BankAccountRepository bankAccountRepository;
    private final BankAccountTransactionRepository bankAccountTransactionRepository;
    private final UserRepository userRepository;
    private final BankingRulesService bankingRulesService;
    private final ModelMapper modelMapper;
    private final IPdfService pdfService;
    private final IEmailService emailService;


    @Override
    public AddWirerTransferResponse wiredTransfer(AddWirerTransferRequest dto) {

        String username = dto.getUsername();
        String ribFrom = dto.getRibFrom();
        String ribTo = dto.getRibTo();
        Double amount = dto.getAmount();

        // RG_11, RG_12: Validation des règles métier bancaires
        bankingRulesService.validateWireTransfer(username, ribFrom, ribTo, amount);

        // Vérification des limites journalières
        bankingRulesService.validateDailyTransferLimits(username, amount);

        // Récupération des entités
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException(String.format("Utilisateur [%s] introuvable", username)));

        BankAccount bankAccountFrom = bankAccountRepository.findByRib(ribFrom)
                .orElseThrow(() -> new BusinessException(String.format("Compte source %s introuvable", ribFrom)));

        BankAccount bankAccountTo = bankAccountRepository.findByRib(ribTo)
                .orElseThrow(() -> new BusinessException(String.format("Compte destinataire %s introuvable", ribTo)));

        // RG_13-14: Opération de débit/crédit atomique
        Date transactionDate = new Date();

        // Débit du compte source
        bankAccountFrom.setAmount(bankAccountFrom.getAmount() - amount);

        // Crédit du compte destinataire
        bankAccountTo.setAmount(bankAccountTo.getAmount() + amount);

        // RG_15: Traçabilité - Création des transactions
        BankAccountTransaction transactionFrom = BankAccountTransaction.builder()
                .amount(amount)
                .transactionType(TransactionType.DEBIT)
                .createdAt(transactionDate)
                .bankAccount(bankAccountFrom)
                .user(user)
                .build();

        BankAccountTransaction transactionTo = BankAccountTransaction.builder()
                .amount(amount)
                .transactionType(TransactionType.CREDIT)
                .createdAt(transactionDate)
                .bankAccount(bankAccountTo)
                .user(user)
                .build();
        BankAccountTransaction savedTransactionFrom = bankAccountTransactionRepository.save(transactionFrom);
        BankAccountTransaction savedTransactionTo = bankAccountTransactionRepository.save(transactionTo);

        // Génération automatique du PDF de transaction
        try {
            String customerName = user.getUsername(); // Ou récupérer le nom complet depuis Customer
            String motif = (dto.getMotif() != null && !dto.getMotif().trim().isEmpty()) ? dto.getMotif() : "Virement bancaire";

            // Générer le PDF
            java.io.File pdfFile = pdfService.generateTransactionPdf(
                savedTransactionFrom.getId().toString(),
                ribFrom,
                ribTo,
                amount,
                customerName,
                motif
            );

            // Envoyer l'email avec le PDF si l'utilisateur a un email
            if (user.getEmail() != null && !user.getEmail().trim().isEmpty()) {
                String transactionDetails = String.format("""
                    📋 ID Transaction : %s
                    👤 Client : %s
                    📅 Date : %s
                    🏧 Compte Source : %s
                    🎯 Compte Destinataire : %s
                    📝 Motif : %s
                    💰 Montant : %.2f €
                    """,
                    savedTransactionFrom.getId(), customerName,
                    transactionDate, ribFrom, ribTo, motif, amount);

                emailService.sendTransactionConfirmationWithPdf(user.getEmail(), transactionDetails, pdfFile);
            }

        } catch (Exception e) {
            // Log l'erreur mais ne fait pas échouer la transaction
            System.err.println("Erreur lors de la génération du PDF : " + e.getMessage());
        }

        return AddWirerTransferResponse.builder().
                message(String.format("Virement de %.2f€ de %s vers %s effectué avec succès. Reçu PDF généré.",
                        dto.getAmount(), dto.getRibFrom(), dto.getRibTo())).
                transactionFrom(mapToTransactionDto(savedTransactionFrom)).
                transactionTo(mapToTransactionDto(savedTransactionTo)).
                build();
    }




    @Override
    public List<TransactionDto> getTransactions(GetTransactionListRequest requestDTO) {
        GetTransactionListBo data = modelMapper.map(requestDTO, GetTransactionListBo.class);
        return bankAccountTransactionRepository.findByBankAccount_RibAndCreatedAtBetween(
                        data.getRib(), data.getDateFrom(), data.getDateTo()).
                stream().map(this::mapToTransactionDto).collect(Collectors.toList());
    }

    /**
     * Mapper manuellement BankAccountTransaction vers TransactionDto
     * pour éviter les problèmes de références circulaires
     */
    private TransactionDto mapToTransactionDto(BankAccountTransaction transaction) {
        if (transaction == null) return null;

        TransactionDto dto = TransactionDto.builder()
                .id(transaction.getId())
                .createdAt(transaction.getCreatedAt() != null ? transaction.getCreatedAt().toString() : null)
                .transactionType(transaction.getTransactionType() != null ? transaction.getTransactionType().name() : null)
                .amount(transaction.getAmount())
                .build();

        // Mapper le bankAccount sans ses relations profondes
        if (transaction.getBankAccount() != null) {
            BankAccount ba = transaction.getBankAccount();
            ma.formations.multiconnector.dtos.bankaccount.BankAccountDto baDto =
                ma.formations.multiconnector.dtos.bankaccount.BankAccountDto.builder()
                    .id(ba.getId())
                    .rib(ba.getRib())
                    .amount(ba.getAmount())
                    .accountStatus(ba.getAccountStatus() != null ? ba.getAccountStatus().name() : null)
                    .createdAt(ba.getCreatedAt() != null ? ba.getCreatedAt().toString() : null)
                    .build();

            // Ajouter le customer sans ses relations
            if (ba.getCustomer() != null) {
                baDto.setCustomer(ma.formations.multiconnector.dtos.customer.CustomerDto.builder()
                        .id(ba.getCustomer().getId())
                        .username(ba.getCustomer().getUsername())
                        .identityRef(ba.getCustomer().getIdentityRef())
                        .firstname(ba.getCustomer().getFirstname())
                        .lastname(ba.getCustomer().getLastname())
                        .build());
            }
            dto.setBankAccount(baDto);
        }

        // Mapper le user sans ses relations
        if (transaction.getUser() != null) {
            User u = transaction.getUser();
            dto.setUser(ma.formations.multiconnector.dtos.user.UserDto.builder()
                    .id(u.getId())
                    .username(u.getUsername())
                    .email(u.getEmail())
                    .enabled(u.isEnabled())
                    .build());
        }

        return dto;
    }
}
