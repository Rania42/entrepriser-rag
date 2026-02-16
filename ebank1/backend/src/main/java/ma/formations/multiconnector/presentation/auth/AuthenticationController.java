package ma.formations.multiconnector.presentation.auth;


import lombok.AllArgsConstructor;
import ma.formations.multiconnector.dtos.TokenVo;
import ma.formations.multiconnector.dtos.user.CreateUserRequest;
import ma.formations.multiconnector.dtos.user.RoleVo;
import ma.formations.multiconnector.dtos.user.UserRequest;
import ma.formations.multiconnector.dtos.user.UserVo;
import ma.formations.multiconnector.jwt.JwtUtils;
import ma.formations.multiconnector.service.IUserService;
import ma.formations.multiconnector.service.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/auth")
@AllArgsConstructor
public class AuthenticationController {
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private IUserService userService;

    @PostMapping("/signin")
    public ResponseEntity<TokenVo> authenticateUser(@RequestBody UserRequest userRequest) {
        try {
            System.out.println("=== TENTATIVE DE LOGIN ===");
            System.out.println("Username: " + userRequest.username());

            Authentication authentication = authenticationManager
                    .authenticate(new UsernamePasswordAuthenticationToken(userRequest.username(),
                            userRequest.password()));

            System.out.println("=== AUTHENTIFICATION REUSSIE ===");
            System.out.println("Authorities count: " + authentication.getAuthorities().size());

            List<String> rolesList = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList());
            System.out.println("Roles: " + rolesList);

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);
            TokenVo tokenVo = TokenVo.builder().
                    jwtToken(jwt).
                    username(userRequest.username()).
                    roles(rolesList).build();

            System.out.println("=== TOKEN VO ===");
            System.out.println("Username: " + tokenVo.getUsername());
            System.out.println("Roles in TokenVo: " + tokenVo.getRoles());

            return ResponseEntity.ok(tokenVo);
        } catch (Exception e) {
            // Log l'erreur réelle pour le débogage
            System.err.println("=== ERREUR D'AUTHENTIFICATION ===");
            System.err.println("Type: " + e.getClass().getName());
            System.err.println("Message: " + e.getMessage());
            e.printStackTrace();
            // RG_2: Message exact selon UC-1
            throw new BusinessException("Login ou mot de passe erronés");
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<String> createUser(@RequestBody CreateUserRequest createUserRequest) {
        userService.save(UserVo.builder().
                username(createUserRequest.username()).
                password(createUserRequest.password()).
                email(createUserRequest.email()).
                enabled(true).
                accountNonExpired(true).
                accountNonLocked(true).
                credentialsNonExpired(true).
                authorities(Set.of(RoleVo.builder().authority("ROLE_CLIENT").build())).
                build());

        return new ResponseEntity<>(String.format("User [%s] created with success",
                createUserRequest.username()), HttpStatus.CREATED);
    }

    /**
     * UC-1: Endpoint pour changer le mot de passe
     */
    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@RequestBody ChangePasswordRequest request) {
        try {
            userService.changePassword(request.getUsername(), request.getOldPassword(), request.getNewPassword());
            return ResponseEntity.ok("Mot de passe modifié avec succès");
        } catch (Exception e) {
            throw new BusinessException("Ancien mot de passe incorrect");
        }
    }

    /**
     * Endpoint pour réinitialiser les rôles des utilisateurs (utile en développement)
     * Accessible sans authentification pour pouvoir réparer un système cassé
     */
    @PostMapping("/reinit-roles")
    public ResponseEntity<String> reinitRoles() {
        try {
            userService.reinitializeUsersRoles();
            return ResponseEntity.ok("Rôles réinitialisés avec succès. Veuillez vous reconnecter.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Erreur lors de la réinitialisation: " + e.getMessage());
        }
    }

    /**
     * DTO pour le changement de mot de passe
     */
    public static class ChangePasswordRequest {
        private String username;
        private String oldPassword;
        private String newPassword;

        // Getters et setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getOldPassword() { return oldPassword; }
        public void setOldPassword(String oldPassword) { this.oldPassword = oldPassword; }

        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }
}