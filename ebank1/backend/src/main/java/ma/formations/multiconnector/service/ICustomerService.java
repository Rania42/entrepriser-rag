package ma.formations.multiconnector.service;

import ma.formations.multiconnector.dtos.customer.*;

import java.util.List;

public interface ICustomerService {
    List<CustomerDto> getAllCustomers();
    AddCustomerResponse createCustomer(AddCustomerRequest addCustomerRequest);
    UpdateCustomerResponse updateCustomer(String identityRef, UpdateCustomerRequest updateCustomerRequest);
    CustomerDto getCustomByIdentity(String identity);
    String deleteCustomerByIdentityRef(String identityRef);

    /**
     * Régénère le mot de passe d'un client et l'envoie par email
     * @param identityRef L'identité du client
     * @return Message de confirmation
     */
    String regeneratePassword(String identityRef);
}
