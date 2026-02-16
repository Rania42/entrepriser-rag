package ma.formations.multiconnector;


import ma.formations.multiconnector.dtos.bankaccount.AddBankAccountRequest;
import ma.formations.multiconnector.dtos.customer.AddCustomerRequest;
import ma.formations.multiconnector.dtos.transaction.AddWirerTransferRequest;
import ma.formations.multiconnector.dtos.user.PermissionVo;
import ma.formations.multiconnector.dtos.user.RoleVo;
import ma.formations.multiconnector.dtos.user.UserVo;
import ma.formations.multiconnector.enums.Permissions;
import ma.formations.multiconnector.enums.Roles;
import ma.formations.multiconnector.service.IBankAccountService;
import ma.formations.multiconnector.service.ICustomerService;
import ma.formations.multiconnector.service.ITransactionService;
import ma.formations.multiconnector.service.IUserService;
import net.devh.boot.grpc.server.security.authentication.BasicGrpcAuthenticationReader;
import net.devh.boot.grpc.server.security.authentication.GrpcAuthenticationReader;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Arrays;
import java.util.List;
import java.util.Set;

@SpringBootApplication
public class BankServiceApplication {

    public static void main(String[] args) {

        SpringApplication.run(BankServiceApplication.class, args);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public GrpcAuthenticationReader grpcAuthenticationReader() {
        return new BasicGrpcAuthenticationReader();
    }


    @Bean
    CommandLineRunner initDataBase(ICustomerService customerService,
                                   IBankAccountService bankAccountService,
                                   ITransactionService transactionService,
                                   IUserService userService) {

        return args -> {
            // =====================================================
            // ÉTAPE 1: Créer les PERMISSIONS
            // =====================================================
            Arrays.stream(Permissions.values()).toList().forEach(permission ->
                    userService.save(PermissionVo.builder().authority(permission.name()).build()));

            // =====================================================
            // ÉTAPE 2: Créer les RÔLES
            // =====================================================

            // Rôle AGENT_GUICHET (pour admin)
            RoleVo roleAgentGuichet = RoleVo.builder()
                    .authority(Roles.ROLE_AGENT_GUICHET.name())
                    .authorities(Set.of(
                            userService.getPermissionByName(Permissions.GET_ALL_CUSTUMERS.name()),
                            userService.getPermissionByName(Permissions.GET_CUSTOMER_BY_IDENTITY.name()),
                            userService.getPermissionByName(Permissions.CREATE_CUSTOMER.name()),
                            userService.getPermissionByName(Permissions.UPDATE_CUSTOMER.name()),
                            userService.getPermissionByName(Permissions.DELETE_CUSTOMER.name()),
                            userService.getPermissionByName(Permissions.GET_ALL_BANK_ACCOUNT.name()),
                            userService.getPermissionByName(Permissions.GET_BANK_ACCOUNT_BY_RIB.name()),
                            userService.getPermissionByName(Permissions.CREATE_BANK_ACCOUNT.name())))
                    .build();

            // Rôle CLIENT
            RoleVo roleClient = RoleVo.builder()
                    .authority(Roles.ROLE_CLIENT.name())
                    .authorities(Set.of(
                            userService.getPermissionByName(Permissions.GET_CUSTOMER_BY_IDENTITY.name()),
                            userService.getPermissionByName(Permissions.GET_BANK_ACCOUNT_BY_RIB.name()),
                            userService.getPermissionByName(Permissions.ADD_WIRED_TRANSFER.name()),
                            userService.getPermissionByName(Permissions.GET_TRANSACTIONS.name())))
                    .build();

            userService.save(roleAgentGuichet);
            userService.save(roleClient);

            // =====================================================
            // ÉTAPE 3: Créer ADMIN, AGENT GUICHET et CLIENT
            // =====================================================

            UserVo admin = UserVo.builder()
                    .username("admin")
                    .password("admin")
                    .authorities(Set.of(roleAgentGuichet))
                    .accountNonExpired(true)
                    .accountNonLocked(true)
                    .credentialsNonExpired(true)
                    .enabled(true)
                    .build();

            UserVo agentGuichet = UserVo.builder()
                    .username("agent")
                    .password("agent")
                    .authorities(Set.of(roleAgentGuichet))
                    .accountNonExpired(true)
                    .accountNonLocked(true)
                    .credentialsNonExpired(true)
                    .enabled(true)
                    .build();

            UserVo client = UserVo.builder()
                    .username("client")
                    .password("client")
                    .authorities(Set.of(roleClient))
                    .accountNonExpired(true)
                    .accountNonLocked(true)
                    .credentialsNonExpired(true)
                    .enabled(true)
                    .build();

            // Sauvegarder les utilisateurs avec forcage des rôles
            userService.saveOrUpdateUserWithRoles(admin);
            userService.saveOrUpdateUserWithRoles(agentGuichet);
            userService.saveOrUpdateUserWithRoles(client);

            System.out.println("✅ Base de données initialisée !");
            System.out.println("📊 Utilisateurs disponibles:");
            System.out.println("   - admin / admin (ROLE_AGENT_GUICHET)");
            System.out.println("   - agent / agent (ROLE_AGENT_GUICHET)");
            System.out.println("   - client / client (ROLE_CLIENT)");
        };
    }
}