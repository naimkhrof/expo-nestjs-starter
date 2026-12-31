---
to: src/<%= files %>/<%= file %>.entity.ts
---
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: '<%= table %>' })
export class <%= name %> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

<% fields.forEach((field) => { -%>
  @Column({ type: <%- field.column %><%= field.nullable ? ', nullable: true' : '' %> })
  <%= field.name %>: <%= field.ts %><%= field.nullable ? ' | null' : '' %>;

<% }) -%>
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
