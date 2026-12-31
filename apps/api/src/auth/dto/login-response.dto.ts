import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/domain/user';

export class LoginResponseDto {
  /** Jetons absents en mode cookie (voir session-cookies.ts). */
  @ApiPropertyOptional()
  token?: string;

  @ApiPropertyOptional()
  refreshToken?: string;

  @ApiProperty()
  tokenExpires: number;

  @ApiProperty({
    type: () => User,
  })
  user: User;
}
