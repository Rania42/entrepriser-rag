package ma.formations.multiconnector.dtos.user;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = {"authority"})
public class PermissionVo {
    private int id;
    //this field contains the authority, for example : GET_ALL_CUSTUMERS
    private String authority;
}