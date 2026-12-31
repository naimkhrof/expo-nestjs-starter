---
inject: true
to: src/app.module.ts
before: \@Module
---
import { <%= plural %>Module } from './<%= files %>/<%= files %>.module';
