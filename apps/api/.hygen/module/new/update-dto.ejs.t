---
to: src/<%= files %>/dto/update-<%= file %>.dto.ts
---
import { PartialType } from '@nestjs/swagger';
import { Create<%= name %>Dto } from './create-<%= file %>.dto';

// Un champ absent reste inchangé ; `null` n'est accepté que là où la création l'accepte.
export class Update<%= name %>Dto extends PartialType(Create<%= name %>Dto, {
  skipNullProperties: false,
}) {}
