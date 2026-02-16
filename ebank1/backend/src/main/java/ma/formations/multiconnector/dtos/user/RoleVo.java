package ma.formations.multiconnector.dtos.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;

import java.util.HashSet;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = {"authority"})
public class RoleVo implements GrantedAuthority {
    private int id;
    //this field contains the role user, for example : ROLE_ADMIN
    private String authority;
    @Builder.Default
    private Set<PermissionVo> authorities = new HashSet<>();
}