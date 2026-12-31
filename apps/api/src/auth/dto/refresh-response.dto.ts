import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RefreshResponseDto {
  /** Jetons absents en mode cookie (voir session-cookies.ts). */
  @ApiPropertyOptional()
  token?: string;

  @ApiPropertyOptional()
  refreshToken?: string;

  @ApiProperty()
  tokenExpires: number;
}
