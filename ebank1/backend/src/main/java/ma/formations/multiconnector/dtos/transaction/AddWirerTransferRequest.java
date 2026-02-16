package ma.formations.multiconnector.dtos.transaction;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddWirerTransferRequest {
    // UC-5: RIB source obligatoire
    @NotBlank(message = "Le RIB source est obligatoire")
    private String ribFrom;

    // UC-5: RIB destinataire obligatoire
    @NotBlank(message = "Le RIB destinataire est obligatoire")
    private String ribTo;

    // RG_12: Le montant doit être positif
    @NotNull(message = "Le montant est obligatoire")
    @Positive(message = "Le montant doit être positif")
    private Double amount;

    // UC-5: Username de l'utilisateur effectuant le virement
    @NotBlank(message = "Le nom d'utilisateur est obligatoire")
    private String username;

    // UC-5: Motif du virement
    private String motif;
}
