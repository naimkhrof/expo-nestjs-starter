---
to: src/<%= files %>/<%= files %>.repository.ts
---
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { <%= name %> } from './<%= file %>.entity';

type <%= name %>Data = Omit<<%= name %>, 'id' | 'createdAt' | 'updatedAt'>;

@Injectable()
export class <%= plural %>Repository {
  constructor(
    @InjectRepository(<%= name %>) private readonly orm: Repository<<%= name %>>,
  ) {}

  findPage({ page, limit }: IPaginationOptions): Promise<<%= name %>[]> {
    return this.orm.find({
      order: { createdAt: 'DESC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  findOne(id: string): Promise<<%= name %> | null> {
    return this.orm.findOneBy({ id });
  }

  async insert(data: <%= name %>Data): Promise<string> {
    return (await this.orm.save(this.orm.create(data))).id;
  }

  /** `false` si la ligne n'existe pas. */
  async update(id: string, changes: Partial<<%= name %>Data>): Promise<boolean> {
    return ((await this.orm.update({ id }, changes)).affected ?? 0) > 0;
  }

  /** `false` si la ligne n'existe pas. */
  async delete(id: string): Promise<boolean> {
    return ((await this.orm.delete({ id })).affected ?? 0) > 0;
  }
}
