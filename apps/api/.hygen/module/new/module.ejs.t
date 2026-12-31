---
to: src/<%= files %>/<%= files %>.module.ts
---
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { <%= name %> } from './<%= file %>.entity';
import { <%= plural %>Controller } from './<%= files %>.controller';
import { <%= plural %>Repository } from './<%= files %>.repository';
import { <%= plural %>Service } from './<%= files %>.service';

@Module({
  imports: [TypeOrmModule.forFeature([<%= name %>])],
  controllers: [<%= plural %>Controller],
  providers: [<%= plural %>Service, <%= plural %>Repository],
})
export class <%= plural %>Module {}
