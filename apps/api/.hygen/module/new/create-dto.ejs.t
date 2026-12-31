---
to: src/<%= files %>/dto/create-<%= file %>.dto.ts
---
import { ApiProperty } from '@nestjs/swagger';
<% if (hasDate) { -%>
import { Type } from 'class-transformer';
<% } -%>
import { <%= validators.join(', ') %> } from 'class-validator';

export class Create<%= name %>Dto {
<% fields.forEach((field, index) => { -%>
<%= index ? '\n' : '' %>  @ApiProperty({ type: <%= field.api %><%= field.nullable ? ', required: false, nullable: true' : '' %> })
<% field.checks.forEach((check) => { -%>
  @<%- check %>
<% }) -%>
  <%= field.name %><%= field.nullable ? '?' : '' %>: <%= field.ts %><%= field.nullable ? ' | null' : '' %>;
<% }) -%>
}
