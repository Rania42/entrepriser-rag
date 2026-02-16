package ma.formations.multiconnector.service;

import lombok.AllArgsConstructor;

import ma.formations.multiconnector.dao.UserRepository;
import ma.formations.multiconnector.dao.RoleRepository;
import ma.formations.multiconnector.dao.PermissionRepository;
import ma.formations.multiconnector.dtos.user.PermissionVo;
import ma.formations.multiconnector.dtos.user.RoleVo;
import ma.formations.multiconnector.dtos.user.UserVo;
import ma.formations.multiconnector.service.exception.BusinessException;
import ma.formations.multiconnector.service.model.Permission;
import ma.formations.multiconnector.service.model.Role;
import ma.formations.multiconnector.service.model.User;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;



@Service
@Transactional
@AllArgsConstructor
public class UserServiceImpl implements IUserService, UserDetailsService {
    private UserRepository userRepository;
    private RoleRepository roleRepository;
    private PasswordEncoder passwordEncoder;
    private ModelMapper modelMapper;
    private PermissionRepository permissionRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        System.out.println("=== loadUserByUsername: " + username + " ===");

        // Utiliser la méthode avec FETCH JOIN pour charger les rôles et permissions
        User user = userRepository.findByUsernameWithRolesAndPermissions(username)
            .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé: " + username));

        System.out.println("User found: " + user.getUsername());
        System.out.println("User ID: " + user.getId());
        System.out.println("User authorities (roles) count: " + (user.getAuthorities() != null ? user.getAuthorities().size() : "null"));

        if (user.getAuthorities() != null && !user.getAuthorities().isEmpty()) {
            user.getAuthorities().forEach(role -> {
                System.out.println("  - Role: " + role.getAuthority() + " (ID: " + role.getId() + ")");
                if (role.getAuthorities() != null) {
                    role.getAuthorities().forEach(perm ->
                        System.out.println("      - Permission: " + perm.getAuthority()));
                }
            });
        } else {
            System.out.println("  ⚠️ ATTENTION: Aucun rôle trouvé pour cet utilisateur!");
        }

        // Construire manuellement le UserVo pour éviter les problèmes de mapping ModelMapper
        Set<RoleVo> roleVos = new HashSet<>();
        if (user.getAuthorities() != null) {
            for (Role role : user.getAuthorities()) {
                Set<PermissionVo> permissionVos = new HashSet<>();
                if (role.getAuthorities() != null) {
                    for (Permission perm : role.getAuthorities()) {
                        permissionVos.add(PermissionVo.builder()
                            .id(perm.getId() != null ? perm.getId().intValue() : 0)
                            .authority(perm.getAuthority())
                            .build());
                    }
                }
                roleVos.add(RoleVo.builder()
                    .id(role.getId() != null ? role.getId().intValue() : 0)
                    .authority(role.getAuthority())
                    .authorities(permissionVos)
                    .build());
            }
        }

        UserVo userVo = UserVo.builder()
            .id(user.getId())
            .username(user.getUsername())
            .password(user.getPassword())
            .email(user.getEmail())
            .enabled(user.isEnabled())
            .accountNonExpired(user.isAccountNonExpired())
            .accountNonLocked(user.isAccountNonLocked())
            .credentialsNonExpired(user.isCredentialsNonExpired())
            .authorities(roleVos)
            .build();

        System.out.println("UserVo authorities count: " + userVo.getAuthorities().size());
        userVo.getAuthorities().forEach(role -> {
            System.out.println("  - Role in VO: " + role.getAuthority());
        });

        // Collecter toutes les permissions des rôles comme des GrantedAuthority supplémentaires
        Set<RoleVo> permissions = new HashSet<>();
        userVo.getAuthorities().forEach(roleVo ->
            roleVo.getAuthorities().forEach(permission ->
                permissions.add(RoleVo.builder().authority(permission.getAuthority()).build())
            )
        );
        userVo.getAuthorities().addAll(permissions);

        System.out.println("Final authorities count: " + userVo.getAuthorities().size());
        userVo.getAuthorities().forEach(a -> System.out.println("  - Final: " + a.getAuthority()));

        return userVo;
    }

    @Override
    public void save(UserVo userVo) {
        // Vérifier si l'utilisateur existe déjà
        Optional<User> existingUserOpt = userRepository.findByUsername(userVo.getUsername());

        if (existingUserOpt.isPresent()) {
            // Utilisateur existant - vérifier s'il a des rôles
            User existingUser = existingUserOpt.get();
            if (existingUser.getAuthorities() == null || existingUser.getAuthorities().isEmpty()) {
                // Mettre à jour les rôles si l'utilisateur n'en a pas
                System.out.println("⚠️ Utilisateur " + userVo.getUsername() + " existe sans rôles, mise à jour...");
                Set<Role> roles = userVo.getAuthorities().stream()
                    .map(roleVo -> roleRepository.findByAuthority(roleVo.getAuthority())
                        .orElseGet(() -> roleRepository.save(Role.builder()
                            .authority(roleVo.getAuthority())
                            .build())))
                    .collect(Collectors.toSet());
                existingUser.setAuthorities(roles);
                userRepository.save(existingUser);
                System.out.println("✅ Rôles mis à jour pour " + userVo.getUsername() + ": " + roles.size() + " rôle(s)");
            }
            return; // Utilisateur déjà existant avec rôles, ne rien faire
        }

        // Nouvel utilisateur - créer avec les rôles
        User user = new User();
        user.setUsername(userVo.getUsername());
        user.setPassword(passwordEncoder.encode(userVo.getPassword()));
        user.setEmail(userVo.getEmail());
        user.setEnabled(userVo.isEnabled());
        user.setAccountNonExpired(userVo.isAccountNonExpired());
        user.setAccountNonLocked(userVo.isAccountNonLocked());
        user.setCredentialsNonExpired(userVo.isCredentialsNonExpired());

        // Mapper les rôles en récupérant les entités existantes de la base
        Set<Role> roles = userVo.getAuthorities().stream()
            .map(roleVo -> roleRepository.findByAuthority(roleVo.getAuthority())
                .orElseGet(() -> roleRepository.save(Role.builder()
                    .authority(roleVo.getAuthority())
                    .build())))
            .collect(Collectors.toSet());
        user.setAuthorities(roles);

        userRepository.save(user);
        System.out.println("✅ Utilisateur créé: " + user.getUsername() + " avec " + roles.size() + " rôle(s)");
    }

    @Override
    public void save(RoleVo roleVo) {
        System.out.println("=== save(RoleVo): " + roleVo.getAuthority() + " ===");

        // Récupérer les permissions depuis la base de données
        Set<Permission> permissions = roleVo.getAuthorities().stream()
            .map(permVo -> permissionRepository.findByAuthority(permVo.getAuthority())
                .orElseGet(() -> {
                    System.out.println("  Création permission: " + permVo.getAuthority());
                    return permissionRepository.save(Permission.builder()
                        .authority(permVo.getAuthority())
                        .build());
                }))
            .collect(Collectors.toSet());

        System.out.println("  Permissions pour ce rôle: " + permissions.size());

        // Vérifier si le rôle existe déjà
        Optional<Role> existingRoleOpt = roleRepository.findByAuthority(roleVo.getAuthority());

        if (existingRoleOpt.isPresent()) {
            // METTRE À JOUR les permissions du rôle existant
            Role existingRole = existingRoleOpt.get();
            System.out.println("  Rôle existant (ID: " + existingRole.getId() + "), mise à jour des permissions");
            existingRole.getAuthorities().clear();
            existingRole.getAuthorities().addAll(permissions);
            roleRepository.saveAndFlush(existingRole);
            System.out.println("✅ Permissions mises à jour pour " + roleVo.getAuthority());
        } else {
            // Créer nouveau rôle
            Role role = Role.builder()
                .authority(roleVo.getAuthority())
                .authorities(permissions)
                .build();
            roleRepository.saveAndFlush(role);
            System.out.println("✅ Rôle créé: " + roleVo.getAuthority() + " avec " + permissions.size() + " permission(s)");
        }
    }

    @Override
    public void save(PermissionVo vo) {
        // Vérification idempotente : ne pas insérer si la permission existe déjà
        if (permissionRepository.findByAuthority(vo.getAuthority()).isEmpty()) {
            permissionRepository.save(modelMapper.map(vo, Permission.class));
        }
    }

    @Override
    public RoleVo getRoleByName(String authority) {
        Role role = roleRepository.findByAuthority(authority)
            .orElseGet(() -> roleRepository.save(Role.builder()
                .authority(authority)
                .build()));
        return modelMapper.map(role, RoleVo.class);
    }

    @Override
    public PermissionVo getPermissionByName(String authority) {
        Permission permission = permissionRepository.findByAuthority(authority)
            .orElseGet(() -> permissionRepository.save(Permission.builder()
                .authority(authority)
                .build()));
        return modelMapper.map(permission, PermissionVo.class);
    }

    @Override
    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new BusinessException("Utilisateur non trouvé"));

        // Vérifier l'ancien mot de passe
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BusinessException("Ancien mot de passe incorrect");
        }

        // RG_1: Le mot de passe doit être crypté
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    public void saveOrUpdateUserWithRoles(UserVo userVo) {
        System.out.println("=== saveOrUpdateUserWithRoles: " + userVo.getUsername() + " ===");

        // Récupérer les rôles depuis la base de données AVEC les permissions
        Set<Role> roles = userVo.getAuthorities().stream()
            .map(roleVo -> {
                System.out.println("  Recherche du rôle avec permissions: " + roleVo.getAuthority());
                // Utiliser findByAuthorityWithPermissions pour charger les permissions
                return roleRepository.findByAuthorityWithPermissions(roleVo.getAuthority())
                    .orElseGet(() -> {
                        System.out.println("  Création du rôle: " + roleVo.getAuthority());
                        return roleRepository.save(Role.builder()
                            .authority(roleVo.getAuthority())
                            .build());
                    });
            })
            .collect(Collectors.toSet());

        System.out.println("  Rôles récupérés: " + roles.size());
        roles.forEach(r -> {
            System.out.println("    - " + r.getAuthority() + " (ID: " + r.getId() + ")");
            if (r.getAuthorities() != null) {
                System.out.println("      Permissions: " + r.getAuthorities().size());
                r.getAuthorities().forEach(p -> System.out.println("        * " + p.getAuthority()));
            }
        });

        // Vérifier si l'utilisateur existe déjà
        Optional<User> existingUserOpt = userRepository.findByUsername(userVo.getUsername());

        if (existingUserOpt.isPresent()) {
            User existingUser = existingUserOpt.get();
            System.out.println("  Utilisateur existant trouvé (ID: " + existingUser.getId() + ")");
            System.out.println("  Rôles actuels: " + (existingUser.getAuthorities() != null ? existingUser.getAuthorities().size() : 0));

            // TOUJOURS forcer la mise à jour des rôles (même si l'utilisateur a déjà des rôles)
            existingUser.getAuthorities().clear();
            existingUser.getAuthorities().addAll(roles);
            existingUser.setEnabled(true);
            existingUser.setAccountNonExpired(true);
            existingUser.setAccountNonLocked(true);
            existingUser.setCredentialsNonExpired(true);
            userRepository.saveAndFlush(existingUser);
            System.out.println("✅ Rôles FORCÉS pour " + userVo.getUsername() + ": " + roles.size() + " rôle(s)");
        } else {
            // Nouvel utilisateur
            User user = new User();
            user.setUsername(userVo.getUsername());
            user.setPassword(passwordEncoder.encode(userVo.getPassword()));
            user.setEmail(userVo.getEmail());
            user.setEnabled(true);
            user.setAccountNonExpired(true);
            user.setAccountNonLocked(true);
            user.setCredentialsNonExpired(true);
            user.setAuthorities(roles);

            userRepository.saveAndFlush(user);
            System.out.println("✅ Utilisateur créé: " + user.getUsername() + " avec " + roles.size() + " rôle(s)");
        }
    }

    @Override
    public void reinitializeUsersRoles() {
        System.out.println("=== REINITIALISATION DES ROLES ===");

        // 1. Créer toutes les permissions si elles n'existent pas
        String[] allPermissions = {
            "GET_ALL_CUSTUMERS", "GET_CUSTOMER_BY_IDENTITY", "CREATE_CUSTOMER",
            "UPDATE_CUSTOMER", "DELETE_CUSTOMER", "GET_ALL_BANK_ACCOUNT",
            "GET_BANK_ACCOUNT_BY_RIB", "CREATE_BANK_ACCOUNT", "ADD_WIRED_TRANSFER",
            "GET_TRANSACTIONS"
        };

        for (String perm : allPermissions) {
            if (permissionRepository.findByAuthority(perm).isEmpty()) {
                permissionRepository.save(Permission.builder().authority(perm).build());
                System.out.println("  Permission créée: " + perm);
            }
        }

        // 2. Créer/mettre à jour le rôle AGENT_GUICHET avec toutes les permissions d'admin
        Set<Permission> agentPermissions = new HashSet<>();
        for (String perm : new String[]{"GET_ALL_CUSTUMERS", "GET_CUSTOMER_BY_IDENTITY",
            "CREATE_CUSTOMER", "UPDATE_CUSTOMER", "DELETE_CUSTOMER",
            "GET_ALL_BANK_ACCOUNT", "GET_BANK_ACCOUNT_BY_RIB", "CREATE_BANK_ACCOUNT"}) {
            permissionRepository.findByAuthority(perm).ifPresent(agentPermissions::add);
        }

        Role roleAgent = roleRepository.findByAuthority("ROLE_AGENT_GUICHET")
            .orElse(Role.builder().authority("ROLE_AGENT_GUICHET").authorities(new HashSet<>()).build());
        roleAgent.getAuthorities().clear();
        roleAgent.getAuthorities().addAll(agentPermissions);
        roleRepository.saveAndFlush(roleAgent);
        System.out.println("✅ ROLE_AGENT_GUICHET configuré avec " + agentPermissions.size() + " permissions");

        // 3. Créer/mettre à jour le rôle CLIENT
        Set<Permission> clientPermissions = new HashSet<>();
        for (String perm : new String[]{"GET_CUSTOMER_BY_IDENTITY", "GET_BANK_ACCOUNT_BY_RIB",
            "ADD_WIRED_TRANSFER", "GET_TRANSACTIONS"}) {
            permissionRepository.findByAuthority(perm).ifPresent(clientPermissions::add);
        }

        Role roleClient = roleRepository.findByAuthority("ROLE_CLIENT")
            .orElse(Role.builder().authority("ROLE_CLIENT").authorities(new HashSet<>()).build());
        roleClient.getAuthorities().clear();
        roleClient.getAuthorities().addAll(clientPermissions);
        roleRepository.saveAndFlush(roleClient);
        System.out.println("✅ ROLE_CLIENT configuré avec " + clientPermissions.size() + " permissions");

        // 4. Assigner les rôles aux utilisateurs existants
        // Admin et Agent -> ROLE_AGENT_GUICHET
        for (String username : new String[]{"admin", "agent"}) {
            userRepository.findByUsername(username).ifPresent(user -> {
                user.getAuthorities().clear();
                user.getAuthorities().add(roleAgent);
                user.setEnabled(true);
                user.setAccountNonExpired(true);
                user.setAccountNonLocked(true);
                user.setCredentialsNonExpired(true);
                userRepository.saveAndFlush(user);
                System.out.println("✅ " + username + " -> ROLE_AGENT_GUICHET");
            });
        }

        // Client -> ROLE_CLIENT
        userRepository.findByUsername("client").ifPresent(user -> {
            user.getAuthorities().clear();
            user.getAuthorities().add(roleClient);
            user.setEnabled(true);
            user.setAccountNonExpired(true);
            user.setAccountNonLocked(true);
            user.setCredentialsNonExpired(true);
            userRepository.saveAndFlush(user);
            System.out.println("✅ client -> ROLE_CLIENT");
        });

        System.out.println("=== FIN REINITIALISATION ===");
    }
}