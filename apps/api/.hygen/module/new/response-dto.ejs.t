---
to: src/<%= files %>/dto/<%= file %>-response.dto.ts
---
import { ApiProperty } from '@nestjs/swagger';
import { <%= name %> } from '../<%= file %>.entity';

/** Seuls les champs écrits ici sortent de l'API. */
export class <%= name %>Response {
  @ApiProperty({ format: 'uuid' })
  id: string;

<% fields.forEach((field) => { -%>
  @ApiProperty({ type: <%= field.api %><%= field.nullable ? ', nullable: true' : '' %> })
  <%= field.name %>: <%= field.ts %><%= field.nullable ? ' | null' : '' %>;

<% }) -%>
  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  static from(this: void, <%= one %>: <%= name %>): <%= name %>Response {
    return {
      id: <%= one %>.id,
<% fields.forEach((field) => { -%>
      <%= field.name %>: <%= one %>.<%= field.name %>,
<% }) -%>
      createdAt: <%= one %>.createdAt,
      updatedAt: <%= one %>.updatedAt,
    };
  }
}
