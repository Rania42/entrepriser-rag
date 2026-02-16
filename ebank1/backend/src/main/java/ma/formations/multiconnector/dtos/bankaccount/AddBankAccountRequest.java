package ma.formations.multiconnector.dtos.bankaccount;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class AddBankAccountRequest {
    // RG_9: Le RIB est obligatoire
    @NotBlank(message = "Le RIB est obligatoire")
    private String rib;

    // Le montant initial doit être positif ou nul
    @NotNull(message = "Le montant initial est obligatoire")
    @PositiveOrZero(message = "Le montant initial doit être positif ou nul")
    private Double amount;

    // RG_8: L'identité du client est obligatoire
    @NotBlank(message = "L'identité du client (CIN) est obligatoire")
    private String customerIdentityRef;
}
