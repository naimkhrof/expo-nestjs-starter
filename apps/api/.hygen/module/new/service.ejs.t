---
to: src/<%= files %>/<%= files %>.service.ts
---
import { Injectable, NotFoundException } from '@nestjs/common';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { Create<%= name %>Dto } from './dto/create-<%= file %>.dto';
import { Update<%= name %>Dto } from './dto/update-<%= file %>.dto';
import { <%= name %> } from './<%= file %>.entity';
import { <%= plural %>Repository } from './<%= files %>.repository';

@Injectable()
export class <%= plural %>Service {
  constructor(private readonly repository: <%= plural %>Repository) {}

  async create(dto: Create<%= name %>Dto): Promise<<%= name %>> {
    const id = await this.repository.insert({
<% fields.forEach((field) => { -%>
      <%= field.name %>: dto.<%= field.name %><%= field.nullable ? ' ?? null' : '' %>,
<% }) -%>
    });
    return this.findOne(id);
  }

  findPage(pagination: IPaginationOptions): Promise<<%= name %>[]> {
    return this.repository.findPage(pagination);
  }

  async findOne(id: string): Promise<<%= name %>> {
    const <%= one %> = await this.repository.findOne(id);
    if (!<%= one %>) throw new NotFoundException();
    return <%= one %>;
  }

  async update(id: string, dto: Update<%= name %>Dto): Promise<<%= name %>> {
    if (!(await this.repository.update(id, dto))) {
      throw new NotFoundException();
    }
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    if (!(await this.repository.delete(id))) {
      throw new NotFoundException();
    }
  }
}
