package ma.formations.multiconnector.dtos.customer;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@NoArgsConstructor
@AllArgsConstructor
@Builder
@Data
public class AddCustomerRequest {
    // RG_5 & RG_6: L'adresse mail est obligatoire et doit être valide
    @NotBlank(message = "L'adresse mail est obligatoire")
    @Email(message = "L'adresse mail doit être valide")
    private String username;

    // RG_4: Le numéro d'identité (CIN) est obligatoire
    @NotBlank(message = "Le numéro d'identité (CIN) est obligatoire")
    private String identityRef;

    // RG_5: Le prénom est obligatoire
    @NotBlank(message = "Le prénom est obligatoire")
    private String firstname;

    // RG_5: Le nom est obligatoire
    @NotBlank(message = "Le nom est obligatoire")
    private String lastname;

    // RG_5: La date de naissance est obligatoire
    @NotNull(message = "La date de naissance est obligatoire")
    private LocalDate birthDate;

    // RG_5: L'adresse postale est obligatoire
    @NotBlank(message = "L'adresse postale est obligatoire")
    private String address;
}
